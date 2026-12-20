import mongoose from 'mongoose';
import { Router } from 'express';
import { DRAWING_PRIORITIES, DRAWING_STATUSES, DRAWING_TYPES } from '../models/Drawing.js';
import { escapeRegex, validateDrawingPayload } from '../utils/drawingValidation.js';

const enumFilters = {
  status: DRAWING_STATUSES,
  type: DRAWING_TYPES,
  priority: DRAWING_PRIORITIES
};

export default function createDrawingRouter(Drawing) {
  const router = Router();

  router.get('/stats', async (req, res, next) => {
    try {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const [total, inProgress, inReview, approved, overdue, projects] = await Promise.all([
        Drawing.countDocuments({}),
        Drawing.countDocuments({ status: 'In Progress' }),
        Drawing.countDocuments({ status: 'In Review' }),
        Drawing.countDocuments({ status: 'Approved' }),
        Drawing.countDocuments({ dueDate: { $lt: today }, status: { $ne: 'Approved' } }),
        Drawing.distinct('project', { status: { $ne: 'Approved' } }).then((values) => values.length)
      ]);
      const stats = { total, inProgress, inReview, approved, overdue, projects };
      return res.json(stats);
    } catch (error) {
      return next(error);
    }
  });

  router.get('/', async (req, res, next) => {
    try {
      const filter = {};
      for (const [key, allowed] of Object.entries(enumFilters)) {
        if (req.query[key]) {
          if (!allowed.includes(req.query[key])) {
            return res.status(400).json({ error: `Invalid ${key} filter` });
          }
          filter[key] = req.query[key];
        }
      }
      if (req.query.project !== undefined) {
        if (typeof req.query.project !== 'string' || req.query.project.trim().length === 0 || req.query.project.length > 100) {
          return res.status(400).json({ error: 'Project filter must be a non-empty string of at most 100 characters' });
        }
        filter.project = req.query.project.trim();
      }
      if (req.query.overdue === 'true') {
        filter.dueDate = mongoose.trusted({ $lt: new Date(new Date().setHours(0, 0, 0, 0)) });
        if (filter.status === 'Approved') return res.json([]);
        if (!filter.status) filter.status = mongoose.trusted({ $ne: 'Approved' });
      } else if (req.query.overdue && req.query.overdue !== 'false') {
        return res.status(400).json({ error: 'Overdue filter must be true or false' });
      }
      if (req.query.search) {
        const expression = new RegExp(escapeRegex(String(req.query.search).slice(0, 100)), 'i');
        filter.$or = ['drawingNumber', 'title', 'project', 'assignee'].map((field) => ({ [field]: expression }));
      }

      const drawings = await Drawing.find(mongoose.sanitizeFilter(filter)).sort({ updatedAt: -1 }).lean();
      return res.json(drawings);
    } catch (error) {
      return next(error);
    }
  });

  router.get('/:id', async (req, res, next) => {
    try {
      const drawing = await Drawing.findById(req.params.id).lean();
      if (!drawing) return res.status(404).json({ error: 'Drawing not found' });
      return res.json(drawing);
    } catch (error) {
      return next(error);
    }
  });

  router.post('/', async (req, res, next) => {
    const { errors, value } = validateDrawingPayload(req.body);
    if (errors.length) return res.status(400).json({ error: errors.join('. ') });

    try {
      const drawing = await Drawing.create(value);
      return res.status(201).json(drawing);
    } catch (error) {
      return next(error);
    }
  });

  router.patch('/:id', async (req, res, next) => {
    const { errors, value } = validateDrawingPayload(req.body, { partial: true });
    if (errors.length) return res.status(400).json({ error: errors.join('. ') });
    if (!Object.keys(value).length) return res.status(400).json({ error: 'Provide at least one drawing field to update' });

    try {
      const drawing = await Drawing.findByIdAndUpdate(req.params.id, value, { new: true, runValidators: true, lean: true });
      if (!drawing) return res.status(404).json({ error: 'Drawing not found' });
      return res.json(drawing);
    } catch (error) {
      return next(error);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      const drawing = await Drawing.findByIdAndDelete(req.params.id);
      if (!drawing) return res.status(404).json({ error: 'Drawing not found' });
      return res.status(204).end();
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
