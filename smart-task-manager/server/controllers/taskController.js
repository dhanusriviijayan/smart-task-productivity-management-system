const { body, query, param } = require('express-validator');
const Task = require('../models/Task');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');

const taskValidation = [
  body('title').optional().trim().isLength({ min: 1, max: 120 }).withMessage('Task title is required and must be under 120 characters.'),
  body('description').optional().isString().isLength({ max: 2000 }).withMessage('Description must be under 2,000 characters.'),
  body('category').optional().isIn(['Education', 'Personal', 'Work', 'Projects', 'Health', 'Other']).withMessage('Choose a valid category.'),
  body('priority').optional().isIn(['High', 'Medium', 'Low']).withMessage('Choose a valid priority.'),
  body('status').optional().isIn(['Pending', 'In Progress', 'Completed']).withMessage('Choose a valid status.'),
  body('dueDate').optional().isISO8601().withMessage('Enter a valid due date.'),
  body('startDate').optional({ values: 'falsy' }).isISO8601().withMessage('Enter a valid start date.'),
  body().custom((value) => {
    if (value.startDate && value.dueDate && new Date(value.startDate) > new Date(value.dueDate)) throw new Error('Start date must be on or before the due date.');
    return true;
  }),
  (req, res, next) => {
    if (req.method === 'POST' && (!req.body.title || !req.body.dueDate)) {
      return res.status(400).json({ success: false, message: 'Title and due date are required.' });
    }
    next();
  },
];

const list = asyncHandler(async (req, res) => {
  const filter = { userId: req.user.id };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;
  if (req.query.category) filter.category = req.query.category;
  if (req.query.search) filter.title = { $regex: req.query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' };
  if (req.query.dueDate === 'overdue') {
    filter.dueDate = { $lt: new Date() };
    filter.status = { $ne: 'Completed' };
  }
  if (req.query.dueDate === 'today') {
    const start = new Date(); start.setHours(0, 0, 0, 0);
    const end = new Date(start); end.setDate(end.getDate() + 1);
    filter.dueDate = { $gte: start, $lt: end };
  }
  const sorts = { newest: { createdAt: -1 }, oldest: { createdAt: 1 }, deadline: { dueDate: 1 } };
  const tasks = await Task.find(filter).sort(sorts[req.query.sort] || sorts.newest).limit(200);
  res.json({ success: true, data: { tasks } });
});

const getById = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, userId: req.user.id });
  if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
  res.json({ success: true, data: { task } });
});

const create = asyncHandler(async (req, res) => {
  const task = await Task.create({ ...req.body, userId: req.user.id });
  res.status(201).json({ success: true, data: { task } });
});

const update = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, req.body, { new: true, runValidators: true });
  if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
  if (task.status === 'Completed') {
    await Notification.findOneAndUpdate(
      { userId: req.user.id, taskId: task.id, type: 'completed' },
      { $setOnInsert: { message: `You completed “${task.title}”.`, isRead: false } },
      { upsert: true, new: true },
    );
  }
  res.json({ success: true, data: { task } });
});

const remove = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!task) return res.status(404).json({ success: false, message: 'Task not found.' });
  await Notification.deleteMany({ userId: req.user.id, taskId: task.id });
  res.json({ success: true, data: { id: task.id } });
});

module.exports = {
  list,
  getById,
  create,
  update,
  remove,
  taskValidation,
  validateId: [param('id').isMongoId().withMessage('Invalid task ID.')],
  listValidation: [query('status').optional().isIn(['Pending', 'In Progress', 'Completed']), query('priority').optional().isIn(['High', 'Medium', 'Low']), query('category').optional().isIn(['Education', 'Personal', 'Work', 'Projects', 'Health', 'Other'])],
};