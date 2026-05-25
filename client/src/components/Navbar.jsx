import React, { useContext, useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import API from '../services/api';
import MessengerDrawer from './MessengerDrawer.jsx';

export default function Navbar() {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const { t, i18n } = useTranslation();
  const [showLang, setShowLang] = useState(false);
  const [showLangSelect, setShowLangSelect] = useState(false);
  const settingsRef = useRef();
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;
  const notificationRef = useRef();
  const [showMessenger, setShowMessenger] = useState(false);

  useEffect(() => {
    if (!showLang) return;
    function handleClickOutside(e) {
      if (settingsRef.current && !settingsRef.current.contains(e.target)) {
        setShowLang(false);
        setShowLangSelect(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showLang]);

  useEffect(() => {
    setShowLang(false);
    setShowLangSelect(false);
  }, [user]);

  useEffect(() => {
    if (!user) return;
    API.get('/auth/notifications')
      .then(res => setNotifications(res.data))
      .catch(() => {});
  }, [user]);

  useEffect(() => {
    if (!showNotifications) return;
    function handleClickOutside(e) {
      if (notificationRef.current && !notificationRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [showNotifications]);

  const handleMarkRead = async (id) => {
    await API.patch(`/auth/notifications/${id}/read`);
    setNotifications(notifications => notifications.map(n => n._id === id ? { ...n, read: true } : n));
  };

  if (!user) return null;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleLangChange = (e) => {
    const lang = e.target.value;
    i18n.changeLanguage(lang);
    localStorage.setItem('appLanguage', lang);
  };

  return (
    <nav
      className="navbar navbar-expand-lg mb-4 sticky-navbar shadow-sm"
      style={{
        background: 'linear-gradient(90deg, #e3f0ff 0%, #f8fafc 100%)',
        borderRadius: 16,
        margin: '18px auto 24px auto',
        maxWidth: 1200,
        boxShadow: '0 4px 24px rgba(80,120,200,0.08)',
        padding: '0.5rem 2rem',
        minHeight: 64,
      }}
    >
      <div className="container-fluid p-0">
        <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav" aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className="collapse navbar-collapse" id="navbarNav">
          <ul className="navbar-nav me-auto mb-2 mb-lg-0">
            <li className="nav-item">
              <Link className="nav-link" to="/dashboard" style={{ fontWeight: 500, fontSize: 18, color: '#222', marginRight: 8, borderRadius: 8, transition: 'background 0.2s, color 0.2s' }} activeclassname="active">
                {t('Dashboard')}
              </Link>
            </li>
            <li className="nav-item">
              <Link className="nav-link" to="/clients" style={{ fontWeight: 500, fontSize: 18, color: '#222', marginRight: 8, borderRadius: 8, transition: 'background 0.2s, color 0.2s' }} activeclassname="active">
                {t('Clients')}
              </Link>
            </li>
            {user.role !== 'admin' && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/client-history" style={{ fontWeight: 500, fontSize: 18, color: '#222', marginRight: 8, borderRadius: 8, transition: 'background 0.2s, color 0.2s' }} activeclassname="active">
                    {t('Client History')}
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/task-history" style={{ fontWeight: 500, fontSize: 18, color: '#222', marginRight: 8, borderRadius: 8, transition: 'background 0.2s, color 0.2s' }} activeclassname="active">
                    {t('Task History')}
                  </Link>
                </li>
              </>
            )}
            {user.role === 'admin' && (
              <>
                <li className="nav-item">
                  <Link className="nav-link" to="/admin" style={{ fontWeight: 500, fontSize: 18, color: '#222', marginRight: 8, borderRadius: 8, transition: 'background 0.2s, color 0.2s' }} activeclassname="active">
                    {t('Admin Dashboard')}
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/task-history" style={{ fontWeight: 500, fontSize: 18, color: '#222', marginRight: 8, borderRadius: 8, transition: 'background 0.2s, color 0.2s' }} activeclassname="active">
                    {t('Task History')}
                  </Link>
                </li>
                <li className="nav-item">
                  <Link className="nav-link" to="/client-history" style={{ fontWeight: 500, fontSize: 18, color: '#222', marginRight: 8, borderRadius: 8, transition: 'background 0.2s, color 0.2s' }} activeclassname="active">
                    {t('Client History')}
                  </Link>
                </li>
              </>
            )}
          </ul>
          <div className="d-flex align-items-center position-relative" ref={settingsRef}>
            {/* Notification Bell */}
            <div className="me-4 position-relative" ref={notificationRef}>
              <button className="btn btn-link p-0" style={{ fontSize: 22, color: '#1976d2' }} onClick={() => setShowNotifications(v => !v)}>
                <i className="bi bi-bell"></i>
                {unreadCount > 0 && <span className="badge bg-danger position-absolute top-0 start-100 translate-middle" style={{ fontSize: 12 }}>{unreadCount}</span>}
              </button>
              {showNotifications && (
                <div style={{ position: 'absolute', right: 0, top: '120%', zIndex: 2000, minWidth: 320, background: '#fff', borderRadius: 12, boxShadow: '0 4px 24px rgba(80,120,200,0.12)', border: '1.5px solid #1976d2', padding: 0 }}>
                  <div className="p-3 border-bottom fw-bold" style={{ fontSize: 16 }}>{t('Notifications')}</div>
                  <div style={{ maxHeight: 320, overflowY: 'auto' }}>
                    {notifications.length === 0 && <div className="p-3 text-muted text-center">{t('No notifications')}</div>}
                    {notifications.map(n => (
                      <div
                        key={n._id}
                        className={`px-3 py-2 border-bottom d-flex align-items-start ${!n.read ? 'bg-light' : ''}`}
                        style={{ cursor: 'pointer' }}
                        onMouseEnter={() => { if (!n.read) handleMarkRead(n._id); }}
                      >
                        <div style={{ flex: 1 }}>
                          <div style={{ fontWeight: n.read ? 400 : 600 }}>{n.message}</div>
                          <div className="text-muted small">{new Date(n.timestamp).toLocaleString()}</div>
                        </div>
                        {!n.read && <span className="badge bg-primary ms-2">{t('New')}</span>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <button
              className="btn btn-link p-0 me-4"
              style={{ fontSize: 22, color: '#1976d2', transition: 'color 0.2s, transform 0.2s', marginLeft: 0, marginRight: 8 }}
              onMouseEnter={e => (e.currentTarget.style.color = '#0d47a1')}
              onMouseLeave={e => (e.currentTarget.style.color = '#1976d2')}
              onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.92)')}
              onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
              onClick={() => setShowMessenger(true)}
              title={t('Messenger')}
            >
              <i className="bi bi-chat-dots"></i>
            </button>
            <MessengerDrawer open={showMessenger} onClose={() => setShowMessenger(false)} />
            <button
              className="btn btn-link p-0 me-4"
              style={{ fontSize: 22, color: '#1976d2', transition: 'color 0.2s, transform 0.2s', marginLeft: 0, marginRight: 40 }}
              onMouseEnter={e => (e.currentTarget.style.color = '#0d47a1')}
              onMouseLeave={e => (e.currentTarget.style.color = '#1976d2')}
              onMouseDown={e => (e.currentTarget.style.transform = 'scale(0.92)')}
              onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
              onClick={() => { setShowLang(v => !v); setShowLangSelect(false); }}
              title={t('Settings')}
            >
              <i className="bi bi-gear"></i>
            </button>
            {showLang && (
              <div style={{ position: 'absolute', left: '50%', top: '90%', transform: 'translate(-50%, 8px)', zIndex: 1050, minWidth: 200, animation: 'fadeInLang 0.25s' }}>
                <style>{`
                  @keyframes fadeInLang {
                    from { opacity: 0; transform: translateY(-10px); }
                    to { opacity: 1; transform: translateY(0); }
                  }
                  .settings-popover input[type=radio]:focus + label {
                    border-color: #1976d2;
                    box-shadow: 0 0 0 2px #90caf9;
                  }
                  .settings-popover label:hover {
                    background: #e3f2fd !important;
                  }
                `}</style>
                <div className="settings-popover" style={{ position: 'relative', background: '#fff', borderRadius: 16, boxShadow: '0 8px 32px rgba(25, 118, 210, 0.12)', border: '2px solid #1976d2', padding: '18px 20px 12px 20px', minWidth: 200 }}>
                  <div style={{
                    position: 'absolute',
                    top: -8,
                    left: '50%',
                    transform: 'translateX(-50%)',
                    width: 0,
                    height: 0,
                    borderLeft: '8px solid transparent',
                    borderRight: '8px solid transparent',
                    borderBottom: '10px solid #fff',
                    filter: 'drop-shadow(0 1px 2px rgba(25,118,210,0.10))',
                  }} />
                  {!showLangSelect ? (
                    <>
                      <button className="btn btn-light w-100 mb-2" style={{ borderRadius: 8, fontWeight: 500, fontSize: 15, border: '1.5px solid #1976d2', color: '#1976d2' }} onClick={() => setShowLangSelect(true)}>{t('Language')}</button>
                      <button onClick={handleLogout} className="btn btn-danger w-100" style={{ borderRadius: 8, fontWeight: 500, padding: '6px 0', fontSize: 16, boxShadow: '0 2px 8px rgba(220,0,0,0.06)' }}>{t('Logout')}</button>
                    </>
                  ) : (
                    <>
                      <button className="btn btn-link p-0 mb-2" style={{ color: '#1976d2', fontWeight: 500, fontSize: 15 }} onClick={() => setShowLangSelect(false)}>&larr; {t('Back')}</button>
                      <div className="fw-bold mb-2" style={{ fontSize: 15 }}>{t('Language')}</div>
                      <div className="d-flex flex-column gap-2 mb-2">
                        <div>
                          <input type="radio" id="lang-en" name="lang" value="en" checked={i18n.language === 'en'} onChange={handleLangChange} style={{ marginRight: 8 }} />
                          <label htmlFor="lang-en" style={{ cursor: 'pointer', borderRadius: 8, padding: '2px 8px', fontWeight: 500 }}>{t('English')}</label>
                        </div>
                        <div>
                          <input type="radio" id="lang-fr" name="lang" value="fr" checked={i18n.language === 'fr'} onChange={handleLangChange} style={{ marginRight: 8 }} />
                          <label htmlFor="lang-fr" style={{ cursor: 'pointer', borderRadius: 8, padding: '2px 8px', fontWeight: 500 }}>{t('French')}</label>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
} 