import React, { useEffect, useState, useCallback } from 'react';
import API from '../services/api';
import { useTranslation } from 'react-i18next';
import { useRef } from 'react';
import ClientForm from '../components/ClientForm';
import ClientImage from '../components/ClientImage';

function Toast({ message, type, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 2500);
    return () => clearTimeout(timer);
  }, [onClose]);
  return (
    <div className={`toast toast-${type} fade-in`}>
      <i className={`bi ${type === 'success' ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'}`}></i>
      {message}
    </div>
  );
}

export default function AdminDashboardPage() {
  const { t } = useTranslation();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '', company: '', email: '', phone: '', status: '', owner: ''
  });
  const [editError, setEditError] = useState(null);
  const [editLoading, setEditLoading] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(null);
  const [deleteError, setDeleteError] = useState(null);

  const [tasks, setTasks] = useState([]);
  const [taskLoading, setTaskLoading] = useState(true);
  const [taskError, setTaskError] = useState(null);

  const [showAddTaskForm, setShowAddTaskForm] = useState(false);
  const [addTaskForm, setAddTaskForm] = useState({
    title: '', dueDate: '', clientId: '', owner: ''
  });
  const [addTaskError, setAddTaskError] = useState(null);
  const [addTaskLoading, setAddTaskLoading] = useState(false);

  const [editTaskId, setEditTaskId] = useState(null);
  const [editTaskForm, setEditTaskForm] = useState({
    title: '', dueDate: '', clientId: '', owner: ''
  });
  const [editTaskError, setEditTaskError] = useState(null);
  const [editTaskLoading, setEditTaskLoading] = useState(false);

  const [deleteTaskLoading, setDeleteTaskLoading] = useState(null);
  const [deleteTaskError, setDeleteTaskError] = useState(null);

  const [users, setUsers] = useState([]);
  const [userError, setUserError] = useState(null);

  const [verifyModalTaskId, setVerifyModalTaskId] = useState(null);
  const [cancelModalTaskId, setCancelModalTaskId] = useState(null);

  const STATUS_OPTIONS = ['Lead', 'Active', 'Inactive', 'Lost'];
  const isValidObjectId = (id) => /^[a-fA-F0-9]{24}$/.test(id);

  const [toast, setToast] = useState(null);

  const fetchClients = async () => {
    try {
      const res = await API.get('/clients');
      setClients(res.data);
    } catch (err) {
      setError('Failed to fetch clients');
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = useCallback(async () => {
    setTaskLoading(true);
    setTaskError(null);
    try {
      const res = await API.get('/tasks');
      setTasks(res.data);
    } catch (err) {
      setTaskError('Failed to fetch tasks');
    } finally {
      setTaskLoading(false);
    }
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await API.get('/auth/users');
      setUsers(res.data);
    } catch (err) {
      setUserError('Failed to fetch users');
    }
  };

  useEffect(() => {
    fetchClients();
    fetchTasks();
    fetchUsers();
  }, []); // Only run once on mount

  const handleEditClick = client => {
    setEditId(client._id);
    setEditForm({
      name: client.name || '',
      company: client.company || '',
      email: client.email || '',
      phone: client.phone || '',
      status: client.status || '',
      owner: client.owner || ''
    });
    setEditError(null);
  };

  const handleEditChange = e => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async e => {
    e.preventDefault();
    setEditLoading(true);
    setEditError(null);
    if (editForm.owner && !isValidObjectId(editForm.owner)) {
      setEditError('Owner must be a valid 24-character hex string');
      setEditLoading(false);
      return;
    }
    try {
      const res = await API.patch(`/clients/${editId}`, editForm);
      setClients(prev => prev.map(c => c._id === editId ? res.data : c));
      setEditId(null);
      showToast('Client updated!', 'success');
    } catch (err) {
      setEditError('Failed to update client');
      showToast('Failed to update client', 'error');
    } finally {
      setEditLoading(false);
    }
  };

  const handleEditCancel = () => {
    setEditId(null);
    setEditError(null);
  };

  const handleDelete = async (clientId) => {
    if (!window.confirm('Are you sure you want to delete this client?')) return;
    setDeleteLoading(clientId);
    setDeleteError(null);
    try {
      await API.delete(`/clients/${clientId}`);
      setClients(prev => prev.filter(c => c._id !== clientId));
      showToast('Client deleted!', 'success');
    } catch (err) {
      setDeleteError('Failed to delete client');
      showToast('Failed to delete client', 'error');
    } finally {
      setDeleteLoading(null);
    }
  };

  const handleAddTaskChange = e => {
    setAddTaskForm({ ...addTaskForm, [e.target.name]: e.target.value });
  };

  const handleAddTaskSubmit = async e => {
    e.preventDefault();
    setAddTaskLoading(true);
    setAddTaskError(null);
    try {
      const res = await API.post('/tasks', addTaskForm);
      setTasks(prev => [...prev, res.data]);
      setShowAddTaskForm(false);
      setAddTaskForm({ title: '', dueDate: '', clientId: '', owner: '' });
      showToast('Task added!', 'success');
    } catch (err) {
      setAddTaskError('Failed to add task');
      showToast('Failed to add task', 'error');
    } finally {
      setAddTaskLoading(false);
    }
  };

  const handleEditTaskClick = task => {
    setEditTaskId(task._id);
    setEditTaskForm({
      title: task.title || '',
      dueDate: task.dueDate ? task.dueDate.slice(0, 10) : '',
      clientId: task.client?._id || task.client || '',
      owner: task.owner || ''
    });
    setEditTaskError(null);
  };

  const handleEditTaskChange = e => {
    setEditTaskForm({ ...editTaskForm, [e.target.name]: e.target.value });
  };

  const handleEditTaskSubmit = async e => {
    e.preventDefault();
    setEditTaskLoading(true);
    setEditTaskError(null);
    try {
      const res = await API.patch(`/tasks/${editTaskId}`, editTaskForm);
      setTasks(prev => prev.map(t => t._id === editTaskId ? res.data : t));
      setEditTaskId(null);
      showToast('Task updated!', 'success');
    } catch (err) {
      setEditTaskError('Failed to update task');
      showToast('Failed to update task', 'error');
    } finally {
      setEditTaskLoading(false);
    }
  };

  const handleEditTaskCancel = () => {
    setEditTaskId(null);
    setEditTaskError(null);
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    setDeleteTaskLoading(taskId);
    setDeleteTaskError(null);
    try {
      await API.delete(`/tasks/${taskId}`);
      setTasks(prev => prev.filter(t => t._id !== taskId));
      showToast('Task deleted!', 'success');
    } catch (err) {
      setDeleteTaskError('Failed to delete task');
      showToast('Failed to delete task', 'error');
    } finally {
      setDeleteTaskLoading(null);
    }
  };

  const handleVerifyAndDeleteTask = async (taskId) => {
    setVerifyModalTaskId(taskId);
  };

  const confirmVerifyAndDeleteTask = async () => {
    const taskId = verifyModalTaskId;
    setDeleteTaskLoading(taskId);
    setDeleteTaskError(null);
    try {
      await API.delete(`/tasks/${taskId}/verify`);
      setTasks(prev => prev.filter(t => t._id !== taskId));
      showToast('Task verified and deleted!', 'success');
    } catch (err) {
      setDeleteTaskError('Failed to verify/delete task');
      showToast('Failed to verify/delete task', 'error');
    } finally {
      setDeleteTaskLoading(null);
      setVerifyModalTaskId(null);
    }
  };

  const handleCancelVerification = (taskId) => {
    setCancelModalTaskId(taskId);
  };

  const confirmCancelVerification = async () => {
    const taskId = cancelModalTaskId;
    try {
      await API.patch(`/tasks/${taskId}/cancel-verification`);
      setTasks(prev => prev.map(t => t._id === taskId ? { ...t, status: 'Pending' } : t));
      showToast(t('Verification cancelled!'), 'success');
    } catch (err) {
      showToast(t('Failed to cancel verification'), 'error');
    } finally {
      setCancelModalTaskId(null);
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <div className="container py-4 fade-in">
      <h2 className="mb-4 fw-bold">{t('Admin Dashboard')}</h2>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      <div className="row g-4 mb-4">
        <div className="col-12">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="fw-bold mb-0">{t('Clients')}</h4>
                {/* Removed Add Client button */}
              </div>
              {showAddForm && null}
              {editId && (
                <ClientForm
                  existingClient={clients.find(c => c._id === editId)}
                  onSuccess={() => {
                    setEditId(null);
                    fetchClients();
                  }}
                  users={users}
                  showOwnerSelect={true}
                />
              )}
              <div className="table-responsive">
                <table className="table table-striped table-hover align-middle shadow-sm">
                  <thead className="table-primary">
                    <tr>
                      <th></th> {/* Avatar column */}
                      <th>{t('Name')}</th>
                      <th>{t('Company')}</th>
                      <th>{t('Email')}</th>
                      <th>{t('Phone')}</th>
                      <th>{t('Status')}</th>
                      <th>{t('Owner')}</th>
                      <th>{t('Actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {clients.map(client => (
                      <tr key={client._id} className="table-row-animate">
                        {editId === client._id ? null : (
                          <>
                            <td>
                              <ClientImage clientId={client._id} alt={client.name} />
                            </td>
                            <td>{client && client.name}</td>
                            <td>{client && client.company}</td>
                            <td>{client && client.email}</td>
                            <td>{client && client.phone}</td>
                            <td>{client && client.status}</td>
                            <td>{`${t('employee name')}: ${users.find(u => u._id === client.owner)?.name || client.owner} /${t('employee id')}: ${client.owner}`}</td>
                            <td className="d-flex gap-2">
                              <button onClick={() => setEditId(client._id)} className="icon-btn btn btn-primary">
                                <i className="bi bi-pencil-square"></i>{t('Edit')}
                              </button>
                              <button onClick={() => handleDelete(client._id)} className="icon-btn btn btn-danger" disabled={deleteLoading === client._id}>
                                <i className="bi bi-trash"></i>{deleteLoading === client._id ? t('Deleting...') : t('Delete')}
                              </button>
                              {deleteError && <span className="text-danger ms-2">{deleteError}</span>}
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* TASKS SECTION */}
      <div className="row g-4 mb-4">
        <div className="col-12">
          <div className="card shadow-sm h-100">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="fw-bold mb-0">{t('Tasks')}</h4>
                <button className="add-btn" onClick={() => setShowAddTaskForm(true)}>
                  <i className="bi bi-plus-circle me-2"></i>{t('Add Task')}
                </button>
              </div>
              {showAddTaskForm && (
                <form onSubmit={handleAddTaskSubmit} className="row g-2 mb-3 align-items-end">
                  <div className="col-md-4">
                    <input name="title" className="form-control" placeholder={t('Title')} value={addTaskForm.title} onChange={handleAddTaskChange} required />
                  </div>
                  <div className="col-md-4">
                    <input name="dueDate" className="form-control" type="date" value={addTaskForm.dueDate} onChange={handleAddTaskChange} required />
                  </div>
                  <div className="col-md-4">
                    <select name="clientId" className="form-select" value={addTaskForm.clientId} onChange={handleAddTaskChange} required>
                      <option value="">{t('Select Client')}</option>
                      {clients.map(client => (
                        <option key={client._id} value={client._id}>{`${t('client name')}: ${client.name} /${t('client id')}: ${client._id}`}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-md-4">
                    <select name="owner" className="form-select" value={addTaskForm.owner} onChange={handleAddTaskChange} required>
                      <option value="">{t('Assign to User')}</option>
                      {users.filter(user => user.role !== 'admin').map(user => (
                        <option key={user._id} value={user._id}>{`${t('employee name')}: ${user.name} /${t('employee id')}: ${user._id}`}</option>
                      ))}
                    </select>
                  </div>
                  <div className="col-12 d-flex gap-2">
                    <button type="submit" className="btn btn-success add-btn" disabled={addTaskLoading}>
                      <i className="bi bi-plus-circle me-2"></i>{addTaskLoading ? t('Adding...') : t('Add Task')}
                    </button>
                    <button type="button" className="btn btn-secondary add-btn" onClick={() => setShowAddTaskForm(false)}>{t('Cancel')}</button>
                    {addTaskError && <span className="text-danger ms-2">{addTaskError}</span>}
                  </div>
                </form>
              )}
              <div className="table-responsive">
                <table className="table table-striped table-hover align-middle shadow-sm">
                  <thead className="table-success">
                    <tr>
                      <th>{t('Title')}</th>
                      <th>{t('Due Date')}</th>
                      <th>{t('Client')}</th>
                      <th>{t('Owner')}</th>
                      <th>{t('Actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tasks.map(task => (
                      <tr key={task._id} className="table-row-animate">
                        {editTaskId === task._id ? (
                          <>
                            <td><input name="title" className="form-control" value={editTaskForm.title} onChange={handleEditTaskChange} required /></td>
                            <td><input name="dueDate" className="form-control" type="date" value={editTaskForm.dueDate} onChange={handleEditTaskChange} required /></td>
                            <td>
                              <select name="clientId" className="form-select" value={editTaskForm.clientId} onChange={handleEditTaskChange} required>
                                <option value="">{t('Select Client')}</option>
                                {clients.map(client => (
                                  <option key={client._id} value={client._id}>{`${t('client name')}: ${client.name} /${t('client id')}: ${client._id}`}</option>
                                ))}
                              </select>
                            </td>
                            <td>
                              <select name="owner" className="form-select" value={editTaskForm.owner} onChange={handleEditTaskChange} required>
                                <option value="">{t('Assign to User')}</option>
                                {users.filter(user => user.role !== 'admin').map(user => (
                                  <option key={user._id} value={user._id}>{`${t('employee name')}: ${user.name} /${t('employee id')}: ${user._id}`}</option>
                                ))}
                              </select>
                            </td>
                            <td className="d-flex gap-2">
                              <button onClick={handleEditTaskSubmit} className="icon-btn btn btn-primary" disabled={editTaskLoading}>
                                <i className="bi bi-check-circle"></i>{t('Save')}
                              </button>
                              <button onClick={handleEditTaskCancel} className="icon-btn btn btn-secondary">{t('Cancel')}</button>
                              {editTaskError && <span className="text-danger ms-2">{editTaskError}</span>}
                            </td>
                          </>
                        ) : (
                          <>
                            <td>{task.title}</td>
                            <td>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : ''}</td>
                            <td>{typeof task.client === 'object' && task.client !== null
                              ? `${t('client name')}: ${task.client.name} /${t('client id')}: ${task.client._id}`
                              : clients.find(c => c._id === task.client)
                                ? `${t('client name')}: ${clients.find(c => c._id === task.client)?.name} /${t('client id')}: ${task.client}`
                                : task.client}
                            </td>
                            <td>{users.find(u => u._id === task.owner)
                              ? `${t('employee name')}: ${users.find(u => u._id === task.owner)?.name} /${t('employee id')}: ${task.owner}`
                              : task.owner}
                            </td>
                            <td className="d-flex gap-2">
                              <button onClick={() => handleEditTaskClick(task)} className="icon-btn btn btn-primary">
                                <i className="bi bi-pencil-square"></i>{t('Edit')}
                              </button>
                              <button onClick={() => handleDeleteTask(task._id)} className="icon-btn btn btn-danger" disabled={deleteTaskLoading === task._id}>
                                <i className="bi bi-trash"></i>{deleteTaskLoading === task._id ? t('Deleting...') : t('Delete')}
                              </button>
                              {task.status === 'PendingVerification' && (
                                <>
                                  <button onClick={() => handleVerifyAndDeleteTask(task._id)} className="icon-btn btn btn-success" disabled={deleteTaskLoading === task._id}>
                                    <i className="bi bi-check-circle"></i>{t('Verify & Delete')}
                                  </button>
                                  <button onClick={() => handleCancelVerification(task._id)} className="icon-btn btn btn-warning" style={{ color: '#fff' }}>
                                    <i className="bi bi-x-circle"></i>{t('Cancel Verification')}
                                  </button>
                                </>
                              )}
                              <span>
                                {task.status === 'Pending' && <span className="badge bg-warning text-dark ms-2">{t('Pending')}</span>}
                                {task.status === 'PendingVerification' && <span className="badge bg-info text-dark ms-2">{t('Pending Verification')}</span>}
                                {task.status === 'Completed' && <span className="badge bg-success ms-2">{t('Completed')}</span>}
                              </span>
                              {deleteTaskError && <span className="text-danger ms-2">{deleteTaskError}</span>}
                            </td>
                          </>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
      {loading && <div className="d-flex justify-content-center my-5"><span className="spinner"></span></div>}
      {taskLoading && <div className="d-flex justify-content-center my-5"><span className="spinner"></span></div>}

      {/* Verify & Delete Modal */}
      <div className={`modal fade ${verifyModalTaskId ? 'show d-block' : ''}`} tabIndex="-1" style={{ background: verifyModalTaskId ? 'rgba(0,0,0,0.3)' : 'transparent' }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{t('Verify & Delete Task')}</h5>
              <button type="button" className="btn-close" onClick={() => setVerifyModalTaskId(null)}></button>
            </div>
            <div className="modal-body">
              <p>{t('Are you sure you want to verify and delete this task?')}</p>
              {deleteTaskError && <div className="alert alert-danger">{deleteTaskError}</div>}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setVerifyModalTaskId(null)}>{t('Cancel')}</button>
              <button type="button" className="btn btn-danger" onClick={confirmVerifyAndDeleteTask} disabled={deleteTaskLoading === verifyModalTaskId}>
                {deleteTaskLoading === verifyModalTaskId ? t('Verifying...') : t('Verify & Delete')}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Cancel Verification Modal */}
      <div className={`modal fade ${cancelModalTaskId ? 'show d-block' : ''}`} tabIndex="-1" style={{ background: cancelModalTaskId ? 'rgba(0,0,0,0.3)' : 'transparent' }}>
        <div className="modal-dialog modal-dialog-centered">
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title">{t('Cancel Verification')}</h5>
              <button type="button" className="btn-close" onClick={() => setCancelModalTaskId(null)}></button>
            </div>
            <div className="modal-body">
              <p>{t('Are you sure you want to cancel verification for this task?')}</p>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setCancelModalTaskId(null)}>{t('No')}</button>
              <button type="button" className="btn btn-warning" onClick={confirmCancelVerification}>
                {t('Yes, Cancel Verification')}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 