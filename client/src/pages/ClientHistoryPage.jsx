import { useEffect, useState } from 'react';
import API from '../services/api';
import { useTranslation } from 'react-i18next';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import ClientImage from '../components/ClientImage';

export default function ClientHistoryPage() {
  const { t } = useTranslation();
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    API.get('/clients')
      .then(res => setClients(res.data))
      .catch(err => setError(err.response?.data?.message || 'Error'))
      .finally(() => setLoading(false));
  }, []);

  const filteredClients = clients.filter(client => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return true;
    return (
      (client.name && client.name.toLowerCase().includes(term)) ||
      (client.company && client.company.toLowerCase().includes(term)) ||
      (client.status && client.status.toLowerCase().includes(term))
    );
  });

  const handleExportCSV = () => {
    const headers = ['Name', 'Company', 'Email', 'Phone', 'Status', 'Tags'];
    const rows = clients.map(client => [
      client.name,
      client.company,
      client.email,
      client.phone,
      client.status,
      Array.isArray(client.tags) ? client.tags.join(', ') : ''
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
    link.setAttribute('download', 'client_history.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    const headers = [[t('Name'), t('Company'), t('Email'), t('Phone'), t('Status'), t('Tags')]];
    const rows = clients.map(client => [
      client.name,
      client.company,
      client.email,
      client.phone,
      client.status,
      Array.isArray(client.tags) ? client.tags.join(', ') : ''
    ]);
    doc.text(t('Client History'), 14, 16);
    autoTable(doc, { head: headers, body: rows, startY: 22 });
    doc.save('client_history.pdf');
  };

  return (
    <div className="container py-4 fade-in">
      <h2 className="mb-4 fw-bold">{t('Client History')}</h2>
      <div className="mb-3 d-flex flex-wrap gap-2 align-items-center">
        <input
          className="form-control w-auto"
          style={{ minWidth: 180 }}
          placeholder={t('Search by name, company, or status')}
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
        />
        <button className="btn btn-outline-primary" onClick={handleExportCSV}>{t('Export as CSV')}</button>
        <button className="btn btn-outline-danger" onClick={handleExportPDF}>{t('Export as PDF')}</button>
      </div>
      {loading && <p>{t('Loading clients...')}</p>}
      {error && <p className="text-danger">{error}</p>}
      {!loading && !error && (
        <div className="card shadow-sm">
          <div className="card-body p-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th></th> {/* Avatar column */}
                    <th>{t('Name')}</th>
                    <th>{t('Company')}</th>
                    <th>{t('Email')}</th>
                    <th>{t('Phone')}</th>
                    <th>{t('Status')}</th>
                    <th>{t('Tags')}</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredClients.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="text-center py-4 text-muted">{t('No clients found.')}</td>
                    </tr>
                  ) : (
                    filteredClients.map(client => (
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
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 