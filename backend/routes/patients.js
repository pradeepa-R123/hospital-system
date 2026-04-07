import express from 'express';
import Patient from '../models/Patient.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

// GET /api/patients/stats — dashboard counts
router.get('/stats', authMiddleware, async (req, res) => {
  try {
    const [total, sent, critical] = await Promise.all([
      Patient.countDocuments(),
      Patient.countDocuments({ bloodRequestSent: true }),
      Patient.countDocuments({ status: 'Critical' }),
    ]);
    res.json({ total, sent, pending: total - sent, critical });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/patients — list with optional filters
router.get('/', authMiddleware, async (req, res) => {
  try {
    const { search, bloodGroup, status } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name:    { $regex: search, $options: 'i' } },
        { disease: { $regex: search, $options: 'i' } },
        { location:{ $regex: search, $options: 'i' } },
      ];
    }
    if (bloodGroup) filter.bloodGroup = bloodGroup;
    if (status)     filter.status     = status;

    const patients = await Patient.find(filter).sort({ createdAt: -1 });
    res.json(patients);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/patients/:id
router.get('/:id', authMiddleware, async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/patients — create
router.post('/', authMiddleware, async (req, res) => {
  try {
    const patient = await Patient.create(req.body);
    res.status(201).json(patient);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PATCH /api/patients/:id — update
router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json(patient);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE /api/patients/:id
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const patient = await Patient.findByIdAndDelete(req.params.id);
    if (!patient) return res.status(404).json({ error: 'Patient not found' });
    res.json({ message: 'Patient deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
