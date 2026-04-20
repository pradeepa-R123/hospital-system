import mongoose from 'mongoose';

const patientSchema = new mongoose.Schema(
  {
    name:               { type: String, required: true, trim: true },
    age:                { type: Number, required: true, min: 1, max: 120 },
    bloodGroup:         { type: String, required: true, enum: ['A+','A-','B+','B-','AB+','AB-','O+','O-'] },
    disease:            { type: String, required: true, trim: true },
    requiredUnits:      { type: Number, required: true, min: 1 },
    location:           { type: String, required: true, trim: true },
    status:             { type: String, default: 'Active', enum: ['Active', 'Critical', 'Discharged'] },
    bloodRequestSent:   { type: Boolean, default: false },
    bloodRequestStatus: { type: String, default: null, enum: [null, 'Pending', 'Processing', 'Fulfilled', 'Rejected'] },
  },
  { timestamps: true }
);

export default mongoose.model('Patient', patientSchema);