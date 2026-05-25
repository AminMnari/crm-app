import { useEffect, useState } from 'react';
import API from '../services/api';
import ClientForm from '../components/ClientForm';
import { useTranslation } from 'react-i18next';
import ClientImage from '../components/ClientImage';

const STATUS_OPTIONS = ['All', 'Lead', 'Active', 'Inactive', 'Lost'];

export default function ClientsPage() {
  const { t } = useTranslation();
  const [clients, setClients] = useState([]);
  const [editingClient, setEditingClient] = useState(null);
  const [statusFilter, setStatusFilter] = useState('All');
  const [tagsFilter, setTagsFilter] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  const fetchClients = async () => {
    try {
      const params = {};
      if (statusFilter !== 'All') params.status = statusFilter;
      if (tagsFilter.trim()) params.tags = tagsFilter.split(',').map(t => t.trim()).filter(Boolean).join(',');
      const res = await API.get('/clients', { params });
      setClients(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchClients();
    // eslint-disable-next-line
  }, [statusFilter, tagsFilter]);

  const handleEdit = (client) => {
    setEditingClient(client);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(t('Are you sure?'))) return;
    try {
      await API.delete(`/clients/${id}`);
      fetchClients();
    } catch (err) {
      console.error(err);
    }
  };

  // Filter clients on the frontend by search term (name, company, or status)
  const filteredClients = clients.filter(client => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    return (
      (client.name && client.name.toLowerCase().includes(term)) ||
      (client.company && client.company.toLowerCase().includes(term)) ||
      (client.status && client.status.toLowerCase().includes(term))
    );
  });

  return (
    <div className="container py-4 fade-in">
      <h2 className="mb-4 fw-bold">{t('Your Clients')}</h2>
      <div className="mb-3 d-flex flex-wrap gap-2 align-items-center">
        <label className="form-label mb-0 me-2">{t('Filter:')}</label>
        <select
          className="form-select w-auto"
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          {STATUS_OPTIONS.map(opt => (
            <option key={opt} value={opt}>{opt === 'All' ? t('All') : t(opt)}</option>
          ))}
        </select>
        <input
          className="form-control w-auto"
          style={{ minWidth: 180 }}
          placeholder={t('Tags (comma separated)')}
          value={tagsFilter}
          onChange={e => setTagsFilter(e.target.value)}
        />
        <input
          className="form-control w-auto"
          style={{ minWidth: 180 }}
          placeholder={t('Search by name, company, or status')}
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
      </div>
      <ClientForm
        existingClient={editingClient}
        onSuccess={() => {
          setEditingClient(null);
          fetchClients();
        }}
      />
      <div className="card shadow-sm">
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th></th>
                  <th>{t('Name')}</th>
                  <th>{t('Company')}</th>
                  <th>{t('Email')}</th>
                  <th>{t('Phone')}</th>
                  <th>{t('Status')}</th>
                  <th>{t('Tags')}</th>
                  <th style={{ minWidth: 120 }}>{t('Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredClients.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-4 text-muted">{t('No clients found.')}</td>
                  </tr>
                ) : (
                  filteredClients.map(client => {
                    return (
                      <tr key={client._id} className="fade-in-row">
                        <td>
                          <ClientImage clientId={client._id} alt={client.name} />
                        </td>
                        <td>{client.name}</td>
                        <td>{client.company}</td>
                        <td>{client.email}</td>
                        <td>{client.phone}</td>
                        <td>
                          <span className={`badge rounded-pill ${client.status === 'Active' ? 'bg-success' : client.status === 'Lead' ? 'bg-primary' : client.status === 'Inactive' ? 'bg-secondary' : 'bg-danger'}`}>{t(client.status)}</span>
                        </td>
                        <td>
                          {Array.isArray(client.tags) && client.tags.length > 0 ? (
                            client.tags.map((tag, idx) => (
                              <span key={idx} className="badge bg-info text-dark me-1">{tag}</span>
                            ))
                          ) : (
                            <span className="text-muted">—</span>
                          )}
                        </td>
                        <td>
                          <button className="btn btn-sm btn-outline-primary me-2" onClick={() => handleEdit(client)} title={t('Edit Client')}>
                            <i className="bi bi-pencil-square"></i>
                          </button>
                          <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(client._id)} title={t('Delete')}>
                            <i className="bi bi-trash"></i>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
