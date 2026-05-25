import { useState, useEffect, useRef } from 'react';
import API from '../services/api';
import { useTranslation } from 'react-i18next';

export default function ClientForm({ existingClient, onSuccess, users = [], showOwnerSelect = false }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: '',
    company: '',
    email: '',
    phone: '',
    status: 'Lead',
    tags: '',
    street: '',
    city: '',
    country: '',
    notes: '',
    photo: null,
    owner: '', // add owner field
  });
  const [errors, setErrors] = useState({});
  const [photoPreview, setPhotoPreview] = useState(null);
  const fileInputRef = useRef();

  useEffect(() => {
    if (existingClient) {
      setFormData({
        name: existingClient.name || '',
        company: existingClient.company || '',
        email: existingClient.email || '',
        phone: existingClient.phone || '',
        status: existingClient.status || 'Lead',
        tags: existingClient.tags ? existingClient.tags.join(', ') : '',
        street: existingClient.address?.street || '',
        city: existingClient.address?.city || '',
        country: existingClient.address?.country || '',
        notes: existingClient.notes || '',
        photo: null,
        owner: existingClient.owner || '',
      });
      setPhotoPreview(existingClient.photo || null);
    }
  }, [existingClient]);

  const validate = (data) => {
    const errs = {};
    if (!data.name) errs.name = t('Name is required');
    if (data.email && !/^\S+@\S+\.\S+$/.test(data.email)) errs.email = t('Invalid email format');
    if (data.phone && !/^\+?\d{7,15}$/.test(data.phone.replace(/\D/g, ''))) errs.phone = t('Invalid phone number');
    if (showOwnerSelect && !data.owner) errs.owner = t('Owner is required');
    return errs;
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === 'photo') {
      const file = files[0];
      setFormData(prev => ({ ...prev, photo: file }));
      setPhotoPreview(file ? URL.createObjectURL(file) : null);
      return;
    }
    let val = value;
    // Auto-format phone
    if (name === 'phone') {
      val = val.replace(/[^\d+]/g, '');
      if (val.length > 3 && val[0] !== '+') val = val.replace(/(\d{3})(\d{0,3})(\d{0,4})/, (m, a, b, c) => b ? c ? `(${a}) ${b}-${c}` : `(${a}) ${b}` : a);
    }
    setFormData(prev => ({ ...prev, [name]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate(formData);
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;
    try {
      const submitData = new FormData();
      Object.entries(formData).forEach(([key, val]) => {
        if (val !== null && val !== undefined && val !== '') submitData.append(key, val);
      });
      if (existingClient) {
        await API.patch(`/clients/${existingClient._id}`, submitData, { headers: { 'Content-Type': 'multipart/form-data' } });
      } else {
        await API.post('/clients', submitData, { headers: { 'Content-Type': 'multipart/form-data' } });
      }
      onSuccess();
      setFormData({ name: '', company: '', email: '', phone: '', status: 'Lead', tags: '', street: '', city: '', country: '', notes: '', photo: null, owner: '' });
      setPhotoPreview(null);
      setErrors({});
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      console.error(err);
      alert(t('Something went wrong.'));
    }
  };

  return (
    <div className="card shadow-sm mb-4 fade-in">
      <div className="card-body">
        <h4 className="fw-bold mb-3">{existingClient ? t('Edit Client') : t('Add New Client')}</h4>
        <form onSubmit={handleSubmit} className="row g-3 align-items-end" encType="multipart/form-data">
          <div className="col-md-4">
            <input
              name="name"
              className={`form-control${errors.name ? ' is-invalid' : ''}`}
              placeholder={t('Name (required)')}
              value={formData.name}
              onChange={handleChange}
              required />
            {errors.name && <div className="invalid-feedback">{errors.name}</div>}
          </div>
          <div className="col-md-4">
            <input
              name="company"
              className="form-control"
              placeholder={t('Company (optional)')}
              value={formData.company}
              onChange={handleChange} />
          </div>
          <div className="col-md-4">
            <input
              name="email"
              className={`form-control${errors.email ? ' is-invalid' : ''}`}
              placeholder={t('Email (required, e.g. user@email.com)')}
              value={formData.email}
              onChange={handleChange} />
            {errors.email && <div className="invalid-feedback">{errors.email}</div>}
          </div>
          <div className="col-md-4">
            <input
              name="phone"
              className={`form-control${errors.phone ? ' is-invalid' : ''}`}
              placeholder={t('Phone (auto-formatted, e.g. +123456789)')}
              value={formData.phone}
              onChange={handleChange} />
            {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
          </div>
          <div className="col-md-4">
            <input
              name="tags"
              className="form-control"
              placeholder={t('Tags (comma separated)')}
              value={formData.tags}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-4">
            <select name="status" className="form-select" value={formData.status} onChange={handleChange}>
              <option value="Lead">{t('Lead')}</option>
              <option value="Active">{t('Active')}</option>
              <option value="Inactive">{t('Inactive')}</option>
              <option value="Lost">{t('Lost')}</option>
            </select>
          </div>
          {/* Address fields */}
          <div className="col-md-4">
            <input
              name="street"
              className="form-control"
              placeholder={t('Street (for invoices)')}
              value={formData.street}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-4">
            <input
              name="city"
              className="form-control"
              placeholder={t('City (for invoices)')}
              value={formData.city}
              onChange={handleChange}
            />
          </div>
          <div className="col-md-4">
            <input
              name="country"
              className="form-control"
              placeholder={t('Country (for invoices)')}
              value={formData.country}
              onChange={handleChange}
            />
          </div>
          {/* Notes */}
          <div className="col-12">
            <textarea
              name="notes"
              className="form-control"
              placeholder={t('Notes (any custom info)')}
              value={formData.notes}
              onChange={handleChange}
              rows={2}
            />
          </div>
          {/* Owner select for admin */}
          {showOwnerSelect && (
            <div className="col-md-6">
              <label className="form-label">{t('Assign to User')}</label>
              <select
                name="owner"
                className={`form-select${errors.owner ? ' is-invalid' : ''}`}
                value={formData.owner}
                onChange={handleChange}
                required
              >
                <option value="">{t('Assign to User')}</option>
                {users.map(user => (
                  <option key={user._id} value={user._id}>{user.name} ({user.email})</option>
                ))}
              </select>
              {errors.owner && <div className="invalid-feedback">{errors.owner}</div>}
            </div>
          )}
          {/* Photo/logo upload */}
          <div className="col-md-6">
            <label className="form-label">{t('Photo or Company Logo')}</label>
            <input
              name="photo"
              type="file"
              accept="image/*"
              className="form-control"
              ref={fileInputRef}
              onChange={handleChange}
            />
            {photoPreview && (
              <div className="mt-2">
                <img src={photoPreview} alt="Preview" style={{ maxWidth: 120, maxHeight: 120, borderRadius: 8, border: '1px solid #ccc' }} />
              </div>
            )}
          </div>
          <div className="col-md-6 d-flex align-items-end">
            <button type="submit" className={`btn ${existingClient ? 'btn-primary' : 'btn-success'} add-btn w-100`}>
              {existingClient ? t('Update') : t('Add')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
