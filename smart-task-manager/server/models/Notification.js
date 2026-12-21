const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: 'Task', default: null },
  message: { type: String, required: true, trim: true, maxlength: 240 },
  type: { type: String, enum: ['upcoming', 'today', 'overdue', 'completed'], required: true },
  isRead: { type: Boolean, default: false },
}, { timestamps: { createdAt: true, updatedAt: false } });

notificationSchema.index({ userId: 1, taskId: 1, type: 1 }, { unique: true, sparse: true });

module.exports = mongoose.model('Notification', notificationSchema);