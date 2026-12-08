import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import authService from '../../services/authService';

export default function ForgotPasswordPage() {
  const [correo, setCorreo] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.requestPasswordReset(correo);
    } finally {
      // Respuesta siempre genérica (no revela si el correo existe) — HU-06
      setSent(true);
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
          <h2>Recuperar contraseña</h2>
          <p className="auth-subtitle">Ingresa tu correo y te enviamos un enlace</p>

          {sent ? (
            <div className="success-msg">
              Revisa tu correo para restablecer tu contraseña.
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Correo electrónico</label>
                <input
                  type="email"
                  value={correo}
                  onChange={e => setCorreo(e.target.value)}
                  placeholder="andrea@edificio.pe"
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? 'Enviando...' : 'Enviar enlace'}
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
