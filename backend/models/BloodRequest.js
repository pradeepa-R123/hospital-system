import mongoose from 'mongoose';

const bloodRequestSchema = new mongoose.Schema(
  {
    patientId:     { type: mongoose.Schema.Types.ObjectId, ref: 'Patient', default: null },
    patientName:   { type: String, required: true },
    bloodGroup:    { type: String, required: true },
    requiredUnits: { type: Number, required: true },
    location:      { type: String, required: true },
    hospitalLat:   { type: Number, required: true },
    hospitalLon:   { type: Number, required: true },
    status: {
      type: String,
      default: 'Pending',
      enum: ['Pending', 'Processing', 'Notified', 'Fulfilled', 'Rejected'],
    },
    bbRequestId: { type: String, default: null },
  },
  { timestamps: true }
);

export default mongoose.model('HospitalBloodRequest', bloodRequestSchema);
