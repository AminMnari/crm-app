import { useEffect, useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useTranslation } from 'react-i18next';
import { Pie, Bar } from 'react-chartjs-2';
import { Chart, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement } from 'chart.js';
Chart.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

export default function DashboardPage() {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [tasksLoading, setTasksLoading] = useState(true);
  const [tasksError, setTasksError] = useState(null);
  const { logout, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await API.get('/dashboard');
        setData(res.data);
      } catch (err) {
        console.error(err);
      }
    };
    fetchDashboard();
  }, []);

  useEffect(() => {
    const fetchTasks = async () => {
      setTasksLoading(true);
      setTasksError(null);
      try {
        const res = await API.get('/tasks');
        setTasks(res.data);
      } catch (err) {
        setTasksError(t('Failed to fetch tasks'));
      } finally {
        setTasksLoading(false);
      }
    };
    fetchTasks();
  }, [t]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAdminPanel = () => {
    navigate('/admin');
  };

  const handleMarkComplete = async (taskId) => {
    try {
      await API.patch(`/tasks/${taskId}/complete`);
      setTasks(tasks => tasks.map(tk => tk._id === taskId ? { ...tk, status: 'PendingVerification' } : tk));
    } catch (err) {
      alert(t('Failed to mark as complete'));
    }
  };

  if (!data) return <p>{t('Loading dashboard...')}</p>;

  // Chart data for clients by status
  const clientStatusLabels = data.statusCounts.map(status => status._id);
  const clientStatusCounts = data.statusCounts.map(status => status.count);
  const clientStatusColors = ['#36A2EB', '#4BC0C0', '#FFCE56', '#FF6384', '#9966FF', '#FF9F40'];
  const clientStatusPieData = {
    labels: clientStatusLabels,
    datasets: [
      {
        data: clientStatusCounts,
        backgroundColor: clientStatusColors.slice(0, clientStatusLabels.length),
      },
    ],
  };
  // Debug logs
  console.log('clientStatusPieData', clientStatusPieData);
  console.log('clientStatusLabels', clientStatusLabels);
  console.log('clientStatusCounts', clientStatusCounts);

  // Chart data for tasks by status
  const taskStatusLabels = data.taskStatusCounts.map(status => status._id);
  const taskStatusCounts = data.taskStatusCounts.map(status => status.count);
  const taskStatusColors = ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF', '#FF9F40'];
  const taskStatusBarData = {
    labels: taskStatusLabels,
    datasets: [
      {
        label: t('Tasks by Status'),
        data: taskStatusCounts,
        backgroundColor: taskStatusColors.slice(0, taskStatusLabels.length),
      },
    ],
  };
  // Debug logs
  console.log('taskStatusBarData', taskStatusBarData);
  console.log('taskStatusLabels', taskStatusLabels);
  console.log('taskStatusCounts', taskStatusCounts);

  return (
    <div className="container py-4 fade-in">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2 className="fw-bold">{t('Dashboard')}</h2>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-12 col-md-3">
          <div className="card text-center shadow-sm fade-in-row">
            <div className="card-body">
              <h5 className="card-title">{t('Total Clients')}</h5>
              <p className="display-6 mb-0">{data.totalClients}</p>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card text-center shadow-sm fade-in-row">
            <div className="card-body">
              <h5 className="card-title">{t('Clients by Status')}</h5>
              <ul className="list-unstyled mb-0">
                {data.statusCounts.map(status => (
                  <li key={status._id}>{t(status._id)}: {status.count}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card text-center shadow-sm fade-in-row">
            <div className="card-body">
              <h5 className="card-title">{t('Total Tasks')}</h5>
              <p className="display-6 mb-0">{data.totalTasks}</p>
            </div>
          </div>
        </div>
        <div className="col-12 col-md-3">
          <div className="card text-center shadow-sm fade-in-row">
            <div className="card-body">
              <h5 className="card-title">{t('Tasks by Status')}</h5>
              <ul className="list-unstyled mb-0">
                {data.taskStatusCounts.map(status => (
                  <li key={status._id}>{t(status._id)}: {status.count}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      <h3 className="fw-bold mt-5">{user && user.role === 'admin' ? t('Pending Tasks') : t('Your Assigned Tasks')}</h3>
      {tasksLoading && <p>{t('Loading tasks...')}</p>}
      {tasksError && <p className="text-danger">{tasksError}</p>}
      {!tasksLoading && !tasksError && tasks.length === 0 && <p>{t('No tasks assigned to you.')}</p>}
      {!tasksLoading && !tasksError && tasks.length > 0 && (
        <div className="table-responsive">
          <table className="table table-bordered table-hover mt-3">
            <thead className="table-light">
              <tr>
                <th>{t('Title')}</th>
                <th>{t('Due Date')}</th>
                <th>{t('Client')}</th>
                <th>{t('Status')}</th>
                {user && user.role !== 'admin' && <th>{t('Action')}</th>}
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => (
                <tr key={task._id} className="fade-in-row">
                  <td>{task.title}</td>
                  <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : ''}</td>
                  <td>{typeof task.client === 'object' && task.client !== null ? task.client.name : task.client}</td>
                  <td>
                    {task.status === 'Pending' && <span className="badge bg-warning text-dark">{t('Pending')}</span>}
                    {task.status === 'PendingVerification' && <span className="badge bg-info text-dark">{t('Pending Verification')}</span>}
                    {task.status === 'Completed' && <span className="badge bg-success">{t('Completed')}</span>}
                  </td>
                  {user && user.role !== 'admin' && (
                    <td>
                      {task.status === 'Pending' && (
                        <button className="btn btn-sm btn-outline-success" onClick={() => handleMarkComplete(task._id)}>
                          {t('Mark as Complete')}
                        </button>
                      )}
                      {task.status === 'PendingVerification' && (
                        <span className="text-muted small">{t('Awaiting admin verification')}</span>
                      )}
                      {task.status === 'Completed' && (
                        <span className="text-success small">{t('Done')}</span>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {/* Charts Section */}
      <div className="row mt-5">
        <div className="col-12 col-md-6 mb-4">
          <div className="card shadow-sm p-3">
            <h5 className="card-title mb-3">{t('Clients by Status')}</h5>
            {clientStatusPieData && Array.isArray(clientStatusPieData.labels) && clientStatusPieData.labels.length > 0 ? (
              <Pie data={clientStatusPieData} />
            ) : (
              <div className="text-muted">{t('No data for chart')}</div>
            )}
          </div>
        </div>
        <div className="col-12 col-md-6 mb-4">
          <div className="card shadow-sm p-3">
            <h5 className="card-title mb-3">{t('Tasks by Status')}</h5>
            {taskStatusBarData && Array.isArray(taskStatusBarData.labels) && taskStatusBarData.labels.length > 0 ? (
              <Bar data={taskStatusBarData} options={{ responsive: true, plugins: { legend: { display: false } } }} />
            ) : (
              <div className="text-muted">{t('No data for chart')}</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
