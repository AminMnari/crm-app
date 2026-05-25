import { useEffect, useState, useContext } from 'react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export default function TaskHistoryPage() {
  const { t } = useTranslation();
  const { user } = useContext(AuthContext);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!user) return;
    API.get('/tasks/history')
      .then(res => setTasks(res.data))
      .catch(err => setError(err.response?.data?.message || 'Error'))
      .finally(() => setLoading(false));
  }, [user]);

  const handleExportCSV = () => {
    const headers = ['Title', 'Due Date', 'Client', 'Owner', 'Status', 'Deleted'];
    const rows = tasks.map(task => [
      task.title,
      task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '',
      typeof task.client === 'object' && task.client !== null ? task.client.name : task.client,
      typeof task.owner === 'object' && task.owner !== null ? (task.owner.name || task.owner.email) : task.owner,
      t(task.status),
      task.deleted ? t('Deleted') : t('Active')
    ]);
    let csvContent = '';
    csvContent += headers.join(',') + '\n';
    rows.forEach(row => {
      csvContent += row.map(cell => '"' + String(cell).replace(/"/g, '""') + '"').join(',') + '\n';
    });
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'task_history.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const headers = [[t('Title'), t('Due Date'), t('Client'), t('Owner'), t('Status'), t('Deleted')]];
    const rows = tasks.map(task => [
      task.title,
      task.dueDate ? new Date(task.dueDate).toLocaleDateString() : '',
      typeof task.client === 'object' && task.client !== null ? task.client.name : task.client,
      typeof task.owner === 'object' && task.owner !== null ? (task.owner.name || task.owner.email) : task.owner,
      t(task.status),
      task.deleted ? t('Deleted') : t('Active')
    ]);
    doc.text(t('Task History'), 14, 16);
    autoTable(doc, { head: headers, body: rows, startY: 22 });
    doc.save('task_history.pdf');
  };

  if (!user) return <div className="container py-4"><h2>{t('Forbidden')}</h2></div>;

  return (
    <div className="container py-4 fade-in">
      <h2 className="fw-bold mb-4">{t('Task History')}</h2>
      <div className="mb-3 d-flex gap-2">
        <button className="btn btn-outline-primary" onClick={handleExportCSV}>{t('Export as CSV')}</button>
        <button className="btn btn-outline-danger" onClick={handleExportPDF}>{t('Export as PDF')}</button>
      </div>
      {loading && <p>{t('Loading tasks...')}</p>}
      {error && <p className="text-danger">{error}</p>}
      {!loading && !error && (
        <div className="table-responsive">
          <table className="table table-bordered table-hover mt-3">
            <thead className="table-light">
              <tr>
                <th>{t('Title')}</th>
                <th>{t('Due Date')}</th>
                <th>{t('Client')}</th>
                <th>{t('Owner')}</th>
                <th>{t('Status')}</th>
                <th>{t('Deleted')}</th>
              </tr>
            </thead>
            <tbody>
              {tasks.map(task => (
                <tr key={task._id} className="fade-in-row">
                  <td>{task.title}</td>
                  <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : ''}</td>
                  <td>{typeof task.client === 'object' && task.client !== null ? task.client.name : task.client}</td>
                  <td>{typeof task.owner === 'object' && task.owner !== null ? task.owner.name || task.owner.email : task.owner}</td>
                  <td>
                    {task.status === 'Pending' && <span className="badge bg-warning text-dark">{t('Pending')}</span>}
                    {task.status === 'PendingVerification' && <span className="badge bg-info text-dark">{t('Pending Verification')}</span>}
                    {task.status === 'Completed' && <span className="badge bg-success">{t('Completed')}</span>}
                    {task.status === 'DeletedByAdmin' && <span className="badge bg-danger"><i className="bi bi-shield-lock-fill me-1"></i>{t('Deleted by Admin')}</span>}
                  </td>
                  <td>
                    {task.deleted ? <span className="badge bg-danger">{t('Deleted')}</span> : <span className="badge bg-success">{t('Active')}</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
} 