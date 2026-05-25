import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function WelcomePage() {
  const { t } = useTranslation();
  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 bg-light fade-in">
      <div className="card shadow-lg p-5 text-center" style={{ maxWidth: 420, width: '100%' }}>
        <h1 className="fw-bold mb-3">{t('Welcome to CRM App')}</h1>
        <p className="mb-4 text-muted">{t('Manage your clients and tasks efficiently.')}<br/>{t('Please login or register to continue.')}</p>
        <div className="d-flex flex-column gap-3">
          <Link to="/login" className="btn btn-primary btn-lg w-100">{t('Login')}</Link>
          <Link to="/register" className="btn btn-outline-primary btn-lg w-100">{t('Register')}</Link>
        </div>
      </div>
    </div>
  );
} 