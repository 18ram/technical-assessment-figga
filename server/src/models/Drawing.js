import mongoose from 'mongoose';

export const STATUSES = ['To do', 'In progress', 'In review', 'Issued'];
export const PRIORITIES = ['Low', 'Medium', 'High'];
export const TYPES = ['Shop drawing', 'Erection drawing', 'Modeling', 'Other'];

const drawingSchema = new mongoose.Schema({
  number: { type: String, required: true, trim: true, uppercase: true, maxlength: 30, unique: true },
  title: { type: String, required: true, trim: true, maxlength: 100 },
  project: { type: String, required: true, trim: true, maxlength: 80 },
  type: { type: String, enum: TYPES, default: 'Shop drawing' },
  status: { type: String, enum: STATUSES, default: 'To do' },
  priority: { type: String, enum: PRIORITIES, default: 'Medium' },
  assignee: { type: String, trim: true, maxlength: 60, default: '' },
  dueDate: { type: String, default: '' },
  notes: { type: String, trim: true, maxlength: 500, default: '' }
}, { timestamps: true, versionKey: false });

drawingSchema.index({ status: 1, dueDate: 1 });
export default mongoose.model('Drawing', drawingSchema);
