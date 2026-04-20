import express from 'express';
import BloodRequest from '../models/BloodRequest.js';
import Patient from '../models/Patient.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

const HOSPITAL_LAT = parseFloat(process.env.HOSPITAL_LAT || '12.9815');
const HOSPITAL_LON = parseFloat(process.env.HOSPITAL_LON || '80.2180');

// ── Dual URL fallback — works on localhost AND mobile (192.168.0.107) ──────
const BB_URLS = [
  process.env.BLOODBANK_API || 'http://localhost:4002',
  'http://192.168.0.107:4002',
];

// POST helper — tries each Blood Bank URL until one works
const fetchBloodBank = async (path, body) => {
  for (const baseUrl of BB_URLS) {
    try {
      const resp = await fetch(`${baseUrl}${path}`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
        signal:  AbortSignal.timeout(5000),
      });
      if (resp.ok) {
        console.log(`✅ Blood Bank reached at ${baseUrl}`);
        return resp;
      }
    } catch (err) {
      console.warn(`❌ Failed on ${baseUrl} — trying next...`);
    }
  }
  throw new Error('Blood Bank unreachable on all URLs');
};

// PATCH helper — tries each Blood Bank URL until one works
const patchBloodBank = async (path, body) => {
  for (const baseUrl of BB_URLS) {
    try {
      await fetch(`${baseUrl}${path}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify(body),
        signal:  AbortSignal.timeout(5000),
      });
      console.log(`✅ Blood Bank PATCH reached at ${baseUrl}`);
      break; // success — stop trying
    } catch (err) {
      console.warn(`❌ PATCH failed on ${baseUrl} — trying next...`);
    }
  }
};

// ── GET /api/blood-requests/stats ─────────────────────────────────────────
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const [total, pending, processing, fulfilled, rejected] = await Promise.all([
      BloodRequest.countDocuments(),
      BloodRequest.countDocuments({ status: 'Pending' }),
      BloodRequest.countDocuments({ status: 'Processing' }),
      BloodRequest.countDocuments({ status: 'Fulfilled' }),
      BloodRequest.countDocuments({ status: 'Rejected' }),
    ]);
    res.json({ total, pending, processing, fulfilled, rejected });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── GET /api/blood-requests ───────────────────────────────────────────────
router.get('/', authMiddleware, async (req, res) => {
  try {
    const requests = await BloodRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/blood-requests — send request to blood bank ─────────────────
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { patientId, patientName, bloodGroup, requiredUnits, location } = req.body;

    if (!patientName || !bloodGroup || !requiredUnits || !location) {
      return res.status(400).json({
        error: 'patientName, bloodGroup, requiredUnits, and location are required',
      });
    }

    // Save request locally first
    const localReq = await BloodRequest.create({
      patientId:     patientId || null,
      patientName,
      bloodGroup,
      requiredUnits: Number(requiredUnits),
      location,
      hospitalLat:   HOSPITAL_LAT,
      hospitalLon:   HOSPITAL_LON,
      status:        'Pending',
    });

    // Sync status to patient
    if (patientId) {
      await Patient.findByIdAndUpdate(patientId, {
        bloodRequestSent:   true,
        bloodRequestStatus: 'Pending',
      });
    }

    let bbResponse = { success: false, message: 'Blood bank API unreachable' };

    try {
      // ✅ Uses dual URL fallback — works on laptop AND mobile
      const resp = await fetchBloodBank('/api/requests/hospital-request', {
        hospitalRequestId: localReq._id.toString(),
        patientName,
        bloodGroup,
        requiredUnits: Number(requiredUnits),
        location,
        hospitalLat:   HOSPITAL_LAT,
        hospitalLon:   HOSPITAL_LON,
      });

      bbResponse = await resp.json();

      if (bbResponse.requestId) {
        await BloodRequest.findByIdAndUpdate(localReq._id, {
          status:      'Processing',
          bbRequestId: bbResponse.requestId,
        });

        // Sync Processing status to patient
        if (patientId) {
          await Patient.findByIdAndUpdate(patientId, {
            bloodRequestStatus: 'Processing',
          });
        }
      }
    } catch (bbErr) {
      console.warn('Blood bank API error:', bbErr.message);
    }

    const updated = await BloodRequest.findById(localReq._id);
    res.status(201).json({ localRequest: updated, bloodBankResponse: bbResponse });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── PATCH /api/blood-requests/:id/status — called by Blood Bank ───────────
router.patch('/:id/status', async (req, res) => {
  try {
    const request = await BloodRequest.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!request) return res.status(404).json({ error: 'Request not found' });

    // Sync status back to Patient
    if (request.patientId) {
      await Patient.findByIdAndUpdate(request.patientId, {
        bloodRequestStatus: req.body.status,
      });
    }

    res.json(request);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// ── POST /api/blood-requests/:id/cancel ───────────────────────────────────
router.post('/:id/cancel', authMiddleware, async (req, res) => {
  try {
    const localReq = await BloodRequest.findById(req.params.id);
    if (!localReq) return res.status(404).json({ error: 'Request not found' });

    // Guard: cannot cancel if already Fulfilled or Rejected
    if (['Fulfilled', 'Rejected'].includes(localReq.status)) {
      return res.status(400).json({ error: `Cannot cancel a ${localReq.status} request` });
    }

    // Update hospital DB to Rejected
    localReq.status = 'Rejected';
    await localReq.save();

    // Reset patient
    if (localReq.patientId) {
      await Patient.findByIdAndUpdate(localReq.patientId, {
        bloodRequestSent:   false,
        bloodRequestStatus: 'Rejected',
      });
    }

    // ✅ Notify blood bank using dual URL fallback
    if (localReq.bbRequestId) {
      await patchBloodBank(`/api/requests/${localReq.bbRequestId}/status`, {
        status: 'Rejected',
      });
    }

    res.json({ success: true, status: 'Rejected' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;