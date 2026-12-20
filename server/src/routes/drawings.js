import express from 'express';
import mongoose from 'mongoose';
import Drawing from '../models/Drawing.js';
import { validateDrawing } from '../middleware/validate.js';
import { HttpError } from '../middleware/errors.js';

const router = express.Router();
const wrap = fn => (req, res, next) => Promise.resolve(fn(req, res)).catch(next);

router.param('id', (req, res, next, id) => {
  if (!mongoose.isObjectIdOrHexString(id)) return next(new HttpError(400, 'Invalid drawing ID.'));
  next();
});

router.get('/', wrap(async (req, res) => {
  const drawings = await Drawing.find().sort({ createdAt: -1, _id: -1 }).lean();
  res.json(drawings);
}));
router.post('/', wrap(async (req, res) => {
  const drawing = await Drawing.create(validateDrawing(req.body));
  res.status(201).json(drawing);
}));
router.get('/:id', wrap(async (req, res) => {
  const drawing = await Drawing.findById(req.params.id).lean();
  if (!drawing) throw new HttpError(404, 'Drawing not found.');
  res.json(drawing);
}));
router.patch('/:id', wrap(async (req, res) => {
  const data = validateDrawing(req.body, true);
  const drawing = await Drawing.findByIdAndUpdate(req.params.id, { $set: data }, { new: true, runValidators: true });
  if (!drawing) throw new HttpError(404, 'Drawing not found.');
  res.json(drawing);
}));
router.delete('/:id', wrap(async (req, res) => {
  const drawing = await Drawing.findByIdAndDelete(req.params.id);
  if (!drawing) throw new HttpError(404, 'Drawing not found.');
  res.status(204).end();
}));
export default router;
