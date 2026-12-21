const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

const stats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const [counts, priorities, recentTasks, upcomingTasks, completedByDay, overdue] = await Promise.all([
    Task.aggregate([{ $match: { userId } }, { $group: { _id: '$status', count: { $sum: 1 } } }]),
    Task.aggregate([{ $match: { userId } }, { $group: { _id: '$priority', count: { $sum: 1 } } }]),
    Task.find({ userId }).sort({ updatedAt: -1 }).limit(5),
    Task.find({ userId, status: { $ne: 'Completed' }, dueDate: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) } }).sort({ dueDate: 1 }).limit(5),
    Task.aggregate([
      { $match: { userId, status: 'Completed', updatedAt: { $gte: new Date(Date.now() - 6 * 86400000) } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' } }, count: { $sum: 1 } } },
    ]),
    Task.countDocuments({ userId, status: { $ne: 'Completed' }, dueDate: { $lt: now } }),
  ]);
  const total = counts.reduce((sum, item) => sum + item.count, 0);
  const byStatus = Object.fromEntries(counts.map((item) => [item._id, item.count]));
  const dayMap = Object.fromEntries(completedByDay.map((item) => [item._id, item.count]));
  const weekly = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(); date.setHours(0, 0, 0, 0); date.setDate(date.getDate() - (6 - index));
    const key = date.toISOString().slice(0, 10);
    return { day: date.toLocaleDateString('en', { weekday: 'short' }), completed: dayMap[key] || 0 };
  });
  res.json({
    success: true,
    data: {
      stats: {
        total,
        pending: byStatus.Pending || 0,
        inProgress: byStatus['In Progress'] || 0,
        completed: byStatus.Completed || 0,
        overdue,
        completionRate: total ? Math.round(((byStatus.Completed || 0) / total) * 100) : 0,
      },
      priorities: ['High', 'Medium', 'Low'].map((priority) => ({ name: priority, value: priorities.find((item) => item._id === priority)?.count || 0 })),
      weekly,
      recentTasks,
      upcomingTasks,
    },
  });
});

module.exports = { stats };