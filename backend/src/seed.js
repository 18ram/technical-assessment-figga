import mongoose from 'mongoose';
import Drawing from './models/Drawing.js';

if (!process.env.MONGODB_URI) {
  console.error('MONGODB_URI is required. Copy .env.example to .env and configure MongoDB.');
  process.exit(1);
}

const examples = [
  {
    drawingNumber: 'ARC-2041',
    title: 'Ground floor plan',
    project: 'Harbor Point Tower',
    type: 'Architectural',
    revision: 'C',
    assignee: 'Maya Chen',
    priority: 'High',
    status: 'In Review',
    dueDate: '2027-01-18',
    notes: 'Coordinate lobby finishes with the interiors package.'
  },
  {
    drawingNumber: 'STR-1186',
    title: 'Transfer beam details',
    project: 'Harbor Point Tower',
    type: 'Structural',
    revision: 'B',
    assignee: 'Oliver James',
    priority: 'Urgent',
    status: 'In Progress',
    dueDate: '2027-01-06',
    notes: 'Awaiting final loading confirmation.'
  },
  {
    drawingNumber: 'MEP-0332',
    title: 'Level 04 HVAC layout',
    project: 'Northstar Campus',
    type: 'Mechanical',
    revision: 'A',
    assignee: 'Priya Kapoor',
    priority: 'Medium',
    status: 'Draft',
    dueDate: '2027-01-24',
    notes: ''
  },
  {
    drawingNumber: 'ELE-0874',
    title: 'Main distribution board',
    project: 'Cedar Medical Centre',
    type: 'Electrical',
    revision: 'D',
    assignee: 'Noah Williams',
    priority: 'Low',
    status: 'Approved',
    dueDate: '2026-12-10',
    notes: 'Approved for construction.'
  },
  {
    drawingNumber: 'CIV-0519',
    title: 'Site grading plan',
    project: 'Northstar Campus',
    type: 'Civil',
    revision: 'A',
    assignee: 'Amara Okafor',
    priority: 'High',
    status: 'In Progress',
    dueDate: '2026-12-17',
    notes: 'Confirm tie-in elevations with the survey team.'
  },
  {
    drawingNumber: 'ARC-2098',
    title: 'East facade elevations',
    project: 'Cedar Medical Centre',
    type: 'Architectural',
    revision: 'B',
    assignee: 'Ethan Park',
    priority: 'Medium',
    status: 'Draft',
    dueDate: '2027-02-02',
    notes: ''
  }
];

try {
  await mongoose.connect(process.env.MONGODB_URI);
  await Drawing.bulkWrite(examples.map((drawing) => ({
    updateOne: { filter: { drawingNumber: drawing.drawingNumber }, update: { $setOnInsert: drawing }, upsert: true }
  })));
  console.log(`Seeded ${examples.length} sample drawings (existing records preserved).`);
} catch (error) {
  console.error('Unable to seed drawings:', error.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
