import mongoose from 'mongoose';

export const DRAWING_TYPES = ['Architectural', 'Structural', 'Mechanical', 'Electrical', 'Civil', 'Other'];
export const DRAWING_STATUSES = ['Draft', 'In Progress', 'In Review', 'Approved'];
export const DRAWING_PRIORITIES = ['Low', 'Medium', 'High', 'Urgent'];

const drawingSchema = new mongoose.Schema(
  {
    drawingNumber: { type: String, required: true, trim: true, unique: true, maxlength: 64 },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    project: { type: String, required: true, trim: true, maxlength: 100 },
    type: { type: String, required: true, enum: DRAWING_TYPES },
    revision: { type: String, required: true, trim: true, maxlength: 16 },
    assignee: { type: String, required: true, trim: true, maxlength: 100 },
    priority: { type: String, required: true, enum: DRAWING_PRIORITIES },
    status: { type: String, required: true, enum: DRAWING_STATUSES },
    dueDate: { type: Date, required: true },
    notes: { type: String, trim: true, maxlength: 2000, default: '' }
  },
  { timestamps: true }
);

export default mongoose.model('Drawing', drawingSchema);
