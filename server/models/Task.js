import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  dueDate: Date,
  status: { type: String, enum: ['Pending', 'Completed', 'PendingVerification', 'DeletedByAdmin'], default: 'Pending' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'Client', required: true },
  deleted: { type: Boolean, default: false },
}, { timestamps: true });

export default mongoose.model('Task', taskSchema);
