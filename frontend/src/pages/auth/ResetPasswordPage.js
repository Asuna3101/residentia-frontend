// pages/auth/ResetPasswordPage.js — Módulo 1: Recuperación de contraseña (HU-06)
import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import authService from '../../services/authService';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== passwordConfirm) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    try {
      await authService.resetPassword(token, password);
      navigate('/login');
    } catch (err) {
      setError(err.message || 'Este enlace ha expirado. Solicita uno nuevo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-shell">
      <header className="auth-topbar">
        <div className="logo-group">
          <span className="logo-icon">R</span>
          <span className="logo-text">ResidentIA</span>
        </div>
      </header>
      <div className="auth-body">
        <div className="auth-card">
          <h2>Elegir nueva contraseña</h2>

          {!token ? (
            <p className="error-msg">Este enlace no es válido. Solicita uno nuevo.</p>
          ) : (
            <form onSubmit={handleSubmit}>
              {error && <div className="error-msg" data-testid="error-message">{error}</div>}
              <div className="form-group">
                <label>Nueva contraseña</label>
                <input type="password" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Confirmar contraseña</label>
                <input type="password" value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)} required />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? 'Guardando...' : 'Actualizar contraseña'}
              </button>
            </form>
          )}
          <p className="auth-hint" style={{ marginTop: 16 }}>
            <Link to="/login" style={{ color: 'var(--green-700)' }}>← Volver al inicio de sesión</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
