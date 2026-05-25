import Task from '../models/Task.js';
import Notification from '../models/Notification.js';
import User from '../models/User.js';

export const getTasks = async (req, res) => {
  try {
    let tasks;
    if (req.user.role === 'admin') {
      tasks = await Task.find({ deleted: false }).populate('client');
    } else {
      tasks = await Task.find({ owner: req.user.id, deleted: false }).populate('client');
    }
    res.json(tasks);
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getClientTasks = async (req, res) => {
  try {
    let tasks;
    if (req.user.role === 'admin') {
      tasks = await Task.find({ client: req.params.clientId, deleted: false });
    } else {
      tasks = await Task.find({ owner: req.user.id, client: req.params.clientId, deleted: false });
    }
    res.json(tasks);
  } catch (error) {
    console.error('Get client tasks error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const createTask = async (req, res) => {
  try {
    const { title, dueDate, clientId, owner } = req.body;
    const assignedOwner = req.user.role === 'admin' && owner ? owner : req.user.id;
    const task = await Task.create({
      title,
      dueDate,
      client: clientId,
      owner: assignedOwner
    });
    // Notify the assigned user if not the admin
    if (String(assignedOwner) !== String(req.user.id)) {
      await Notification.create({
        user: assignedOwner,
        message: `A new task '${title}' has been assigned to you.`,
        link: `/tasks` // or a direct link to the task if available
      });
    }
    res.status(201).json(task);
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateTask = async (req, res) => {
  try {
    let task;
    if (req.user.role === 'admin') {
      task = await Task.findById(req.params.id);
    } else {
      task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
    }
    if (!task) return res.status(404).json({ message: 'Task not found' });
    Object.assign(task, req.body);
    await task.save();
    res.json(task);
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const deleteTask = async (req, res) => {
  try {
    let task;
    if (req.user.role === 'admin') {
      task = await Task.findById(req.params.id);
    } else {
      task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
    }
    if (!task) return res.status(404).json({ message: 'Task not found' });
    task.deleted = true;
    if (req.user.role === 'admin') {
      task.status = 'DeletedByAdmin';
    }
    await task.save();
    res.json({ message: 'Task deleted' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const markTaskComplete = async (req, res) => {
  try {
    // Only the owner can mark as complete
    const task = await Task.findOne({ _id: req.params.id, owner: req.user.id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.status !== 'Pending') return res.status(400).json({ message: 'Task cannot be marked as complete' });
    task.status = 'PendingVerification';
    await task.save();
    // Notify all admins
    const admins = await User.find({ role: 'admin' });
    await Promise.all(admins.map(admin => Notification.create({
      user: admin._id,
      message: `Task '${task.title}' was marked as complete and is pending verification.`,
      link: `/task-history`
    })));
    res.json(task);
  } catch (error) {
    console.error('Mark task complete error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const verifyAndDeleteTask = async (req, res) => {
  try {
    // Only admin can verify and delete
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.status !== 'PendingVerification') return res.status(400).json({ message: 'Task is not pending verification' });
    task.deleted = true;
    task.status = 'Completed';
    await task.save();
    // Notify the owner
    await Notification.create({
      user: task.owner,
      message: `Your task '${task.title}' has been verified and marked as completed by the admin.`,
      link: `/task-history`
    });
    res.json({ message: 'Task verified and deleted' });
  } catch (error) {
    console.error('Verify and delete task error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const cancelTaskVerification = async (req, res) => {
  try {
    // Only admin can cancel verification
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    if (task.status !== 'PendingVerification') return res.status(400).json({ message: 'Task is not pending verification' });
    task.status = 'Pending';
    await task.save();
    // Notify the owner
    await Notification.create({
      user: task.owner,
      message: `Your task '${task.title}' was not verified and is now pending again.`,
      link: `/task-history`
    });
    res.json(task);
  } catch (error) {
    console.error('Cancel task verification error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Get all tasks including deleted (for task history)
export const getAllTasksWithDeleted = async (req, res) => {
  try {
    let tasks;
    if (req.user.role === 'admin') {
      tasks = await Task.find().populate('client').populate('owner');
    } else {
      tasks = await Task.find({ owner: req.user.id }).populate('client').populate('owner');
    }
    res.json(tasks);
  } catch (error) {
    console.error('Get all tasks with deleted error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ user: req.user.id }).sort({ timestamp: -1 });
    res.json(notifications);
  } catch (error) {
    console.error('Get notifications error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const markNotificationRead = async (req, res) => {
  try {
    const notification = await Notification.findOne({ _id: req.params.id, user: req.user.id });
    if (!notification) return res.status(404).json({ message: 'Notification not found' });
    notification.read = true;
    await notification.save();
    res.json(notification);
  } catch (error) {
    console.error('Mark notification read error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};
