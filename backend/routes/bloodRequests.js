import express from 'express';
import BloodRequest from '../models/BloodRequest.js';
import Patient from '../models/Patient.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

const BLOODBANK_API = process.env.BLOODBANK_API || 'http://localhost:4002';
const HOSPITAL_LAT  = parseFloat(process.env.HOSPITAL_LAT || '12.9815');
const HOSPITAL_LON  = parseFloat(process.env.HOSPITAL_LON || '80.2180');

// GET /api/blood-requests/stats
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const [total, pending, processing, fulfilled] = await Promise.all([
      BloodRequest.countDocuments(),
      BloodRequest.countDocuments({ status: 'Pending' }),
      BloodRequest.countDocuments({ status: 'Processing' }),
      BloodRequest.countDocuments({ status: 'Fulfilled' }),
    ]);
    res.json({ total, pending, processing, fulfilled });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/blood-requests
router.get('/', authMiddleware, async (req, res) => {
  try {
    const requests = await BloodRequest.find().sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/blood-requests — send request to blood bank
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { patientId, patientName, bloodGroup, requiredUnits, location } = req.body;

    if (!patientName || !bloodGroup || !requiredUnits || !location) {
      return res.status(400).json({
        error: 'patientName, bloodGroup, requiredUnits, and location are required',
      });
    }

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

    if (patientId) {
      await Patient.findByIdAndUpdate(patientId, { bloodRequestSent: true });
    }

    let bbResponse = { success: false, message: 'Blood bank API unreachable' };
    try {
      const resp = await fetch(`${BLOODBANK_API}/api/requests/hospital-request`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({
          hospitalRequestId: localReq._id.toString(),
          patientName,
          bloodGroup,
          requiredUnits: Number(requiredUnits),
          location,
          hospitalLat:   HOSPITAL_LAT,
          hospitalLon:   HOSPITAL_LON,
        }),
        signal: AbortSignal.timeout(10000),
      });
      bbResponse = await resp.json();

      if (bbResponse.requestId) {
        await BloodRequest.findByIdAndUpdate(localReq._id, {
          status:      'Processing',
          bbRequestId: bbResponse.requestId,
        });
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

// PATCH /api/blood-requests/:id/status  ← no authMiddleware (called by Blood Bank internally)
router.patch('/:id/status', async (req, res) => {
  try {
    const request = await BloodRequest.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );
    if (!request) return res.status(404).json({ error: 'Request not found' });
    res.json(request);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

export default router;