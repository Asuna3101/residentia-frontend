// pages/auth/InvitationPage.js — Módulo 1: Registro por invitación (HU-03)
import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import authService from '../../services/authService';

export default function InvitationPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const navigate = useNavigate();

  const [checking, setChecking] = useState(true);
  const [invitationError, setInvitationError] = useState('');
  const [nombre, setNombre] = useState('');
  const [apellido, setApellido] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      setInvitationError('Necesitas una invitación válida para crear una cuenta');
      setChecking(false);
      return;
    }
    authService.validateInvitation(token)
      .catch(err => setInvitationError(err.message || 'Necesitas una invitación válida para crear una cuenta'))
      .finally(() => setChecking(false));
  }, [token]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== passwordConfirm) {
      setError('Las contraseñas no coinciden');
      return;
    }

    setLoading(true);
    try {
      await authService.acceptInvitation({ token, nombre, apellido, password });
      navigate('/login');
    } catch (err) {
      setError(err.message || 'No se pudo activar la cuenta');
    } finally {
      setLoading(false);
    }
  };

  if (checking) return null;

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
          <h2>Activar cuenta</h2>

          {invitationError ? (
            <p className="error-msg">{invitationError}</p>
          ) : (
            <form onSubmit={handleRegister}>
              {error && <div className="error-msg" data-testid="error-message">{error}</div>}
              <div className="form-row">
                <div className="form-group">
                  <label>Nombre</label>
                  <input type="text" data-testid="invitation-nombre" value={nombre} onChange={e => setNombre(e.target.value)} required />
                </div>
                <div className="form-group">
                  <label>Apellido</label>
                  <input type="text" data-testid="invitation-apellido" value={apellido} onChange={e => setApellido(e.target.value)} required />
                </div>
              </div>
              <div className="form-group">
                <label>Contraseña</label>
                <input type="password" data-testid="invitation-password" value={password} onChange={e => setPassword(e.target.value)} required />
              </div>
              <div className="form-group">
                <label>Confirmar contraseña</label>
                <input type="password" data-testid="invitation-password-confirm" value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)} required />
              </div>
              <button type="submit" data-testid="invitation-submit" className="btn btn-primary btn-lg" disabled={loading}>
                {loading ? 'Creando cuenta...' : 'Crear cuenta'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
