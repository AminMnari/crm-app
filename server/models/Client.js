import mongoose from 'mongoose';

const clientSchema = new mongoose.Schema({
  name: String,
  company: String,
  email: String,
  phone: String,
  status: { type: String, enum: ['Lead', 'Active', 'Inactive', 'Lost'], default: 'Lead' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tags: [{ type: String }],
  address: {
    street: { type: String },
    city: { type: String },
    country: { type: String }
  },
  notes: { type: String },
  photo: { type: String }, // Store image as base16 hex string
  photoType: { type: String }, // Store MIME type
}, { timestamps: true });

export default mongoose.model('Client', clientSchema);
