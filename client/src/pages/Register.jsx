import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';
import { useTranslation } from 'react-i18next';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [showLang, setShowLang] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post('/auth/register', { name, email, password });
      alert('Registration successful! Please log in.');
      navigate('/login');
    } catch (err) {
      alert(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light fade-in" style={{ position: 'relative' }}>
      {/* Language Switcher Icon */}
      <div style={{ position: 'absolute', top: 24, right: 32, zIndex: 10 }}>
        <button
          className="btn btn-link p-0"
          style={{ fontSize: 24, color: '#1976d2' }}
          onClick={() => setShowLang(v => !v)}
          title={t('Language')}
        >
          <i className="bi bi-globe"></i>
        </button>
        {showLang && (
          <div style={{ position: 'absolute', right: 0, top: '120%', zIndex: 1050, minWidth: 120, animation: 'fadeInLang 0.25s' }}>
            <style>{`
              @keyframes fadeInLang {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
              }
              .lang-select-popover select:focus {
                border-color: #1976d2;
                box-shadow: 0 0 0 2px #90caf9;
              }
            `}</style>
            <select
              className="form-select form-select-sm shadow lang-select-popover"
              style={{ borderRadius: 10, border: '2px solid #1976d2', fontWeight: 500, background: '#fff' }}
              value={i18n.language}
              onChange={e => {
                i18n.changeLanguage(e.target.value);
                localStorage.setItem('appLanguage', e.target.value);
                setShowLang(false);
              }}
              onBlur={() => setShowLang(false)}
              autoFocus
            >
              <option value="en">{t('English')}</option>
              <option value="fr">{t('French')}</option>
            </select>
          </div>
        )}
      </div>
      <div className="card shadow p-4" style={{ maxWidth: 400, width: '100%' }}>
        <h2 className="fw-bold mb-4 text-center">{t('Register')}</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <input
              className="form-control"
              placeholder={t('Name')}
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <input
              className="form-control"
              placeholder={t('Email')}
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="mb-3">
            <input
              className="form-control"
              placeholder={t('Password')}
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-success w-100" disabled={loading}>{loading ? t('Registering...') : t('Register')}</button>
          <div className="mt-3 text-center">
            <span className="text-muted small">{t('Already have an account? Login instead').split('Login instead')[0]}</span>
            <a href="/login" className="text-primary text-decoration-none ms-1">{t('Already have an account? Login instead').split('? ')[1]}</a>
          </div>
          <div className="mt-3 text-center">
            <button className="btn btn-outline-secondary w-100" onClick={() => navigate('/')} style={{ borderRadius: 8, marginTop: 8 }}>{t('Back to Welcome')}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
