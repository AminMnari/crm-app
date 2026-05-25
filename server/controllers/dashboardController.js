import Client from '../models/Client.js';
import Task from '../models/Task.js';

export const getDashboardData = async (req, res) => {
  try {
    const ownerId = req.user.id;

    let totalClients, statusCounts;
    if (req.user.role === 'admin') {
      totalClients = await Client.countDocuments();
      statusCounts = await Client.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);
    } else {
      // Find client IDs from tasks assigned to the user
      const taskClients = await Task.find({ owner: req.user.id, deleted: false }).distinct('client');
      // Find clients where user is owner or has a task
      const clients = await Client.find({
        $or: [
          { owner: req.user.id },
          { _id: { $in: taskClients } }
        ]
      });
      totalClients = clients.length;
      // Count by status
      const statusMap = {};
      clients.forEach(c => {
        statusMap[c.status] = (statusMap[c.status] || 0) + 1;
      });
      statusCounts = Object.entries(statusMap).map(([status, count]) => ({ _id: status, count }));
    }

    let totalTasks, taskStatusCounts;
    if (req.user.role === 'admin') {
      // Admin: count all pending tasks (not just owned)
      totalTasks = await Task.countDocuments({ status: 'Pending', deleted: false });
      taskStatusCounts = await Task.aggregate([
        { $match: { deleted: false } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);
    } else {
      // Non-admin: count all their own tasks
      totalTasks = await Task.countDocuments({ owner: ownerId, deleted: false });
      taskStatusCounts = await Task.aggregate([
        { $match: { owner: req.user._id, deleted: false } },
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]);
    }

    res.json({
      totalClients,
      statusCounts,
      totalTasks,
      taskStatusCounts
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
