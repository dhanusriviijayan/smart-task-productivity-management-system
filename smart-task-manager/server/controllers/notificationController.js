const Task = require('../models/Task');
const Notification = require('../models/Notification');
const asyncHandler = require('../utils/asyncHandler');

const list = asyncHandler(async (req, res) => {
  const now = new Date();
  const today = new Date(now); today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today); tomorrow.setDate(tomorrow.getDate() + 1);
  const soon = new Date(now.getTime() + 86400000);
  const dueTasks = await Task.find({
    userId: req.user.id,
    status: { $ne: 'Completed' },
    $or: [{ dueDate: { $lt: today } }, { dueDate: { $gte: today, $lt: tomorrow } }, { dueDate: { $gte: tomorrow, $lte: soon } }],
  }).select('title dueDate status');
  await Promise.all(dueTasks.map((task) => {
    const date = new Date(task.dueDate);
    const type = date < today ? 'overdue' : date < tomorrow ? 'today' : 'upcoming';
    const message = type === 'overdue' ? `Task "${task.title}" is overdue.` : type === 'today' ? `Task "${task.title}" is due today.` : `Task "${task.title}" is due tomorrow.`;
    return Notification.updateOne(
      { userId: req.user.id, taskId: task.id, type },
      { $setOnInsert: { message, isRead: false } },
      { upsert: true },
    );
  }));
  const notifications = await Notification.find({ userId: req.user.id }).sort({ createdAt: -1 }).limit(50).populate('taskId', 'title dueDate status');
  res.json({ success: true, data: { notifications, unreadCount: notifications.filter((item) => !item.isRead).length } });
});

const markRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findOneAndUpdate({ _id: req.params.id, userId: req.user.id }, { isRead: true }, { new: true });
  if (!notification) return res.status(404).json({ success: false, message: 'Notification not found.' });
  res.json({ success: true, data: { notification } });
});

module.exports = { list, markRead };