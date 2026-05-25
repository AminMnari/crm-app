import { useEffect, useState } from 'react';
import API from '../services/api';

export default function TaskList({ clientId }) {
  const [tasks, setTasks] = useState([]);

  const fetchTasks = async () => {
    try {
      const res = await API.get(`/tasks/client/${clientId}`);
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const toggleStatus = async (task) => {
    try {
      await API.patch(`/tasks/${task._id}`, {
        status: task.status === 'Pending' ? 'Completed' : 'Pending'
      });
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    await API.delete(`/tasks/${id}`);
    fetchTasks();
  };

  useEffect(() => {
    fetchTasks();
  }, [clientId]);

  return (
    <div>
      <h4>Tasks</h4>
      <ul>
        {tasks.map(task => (
          <li key={task._id}>
            {task.title} — {task.status}
            <button onClick={() => toggleStatus(task)}>
              {task.status === 'Pending' ? 'Mark Done' : 'Undo'}
            </button>
            <button onClick={() => handleDelete(task._id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
