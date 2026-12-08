// pages/auth/InviteAdminPage.js — Módulo 1: Invitar nueva cuenta (HU-03/HU-05, solo super_admin)
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import authService from '../../services/authService';

export default function InviteAdminPage() {
  const { user } = useAuth();
  const [correo, setCorreo] = useState('');
  const [rol, setRol] = useState('admin');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess(false);
    setLoading(true);
    try {
      await authService.createInvitation(correo, rol);
      setSuccess(true);
      setCorreo('');
    } catch (err) {
      setError(err.message || 'No se pudo enviar la invitación');
    } finally {
      setLoading(false);
    }
  };

  if (user?.rol !== 'super_admin') {
    return (
      <div style={{ padding: 32 }}>
        <p>No tienes permisos para realizar esta acción.</p>
        <Link to="/profile">← Volver</Link>
      </div>
    );
  }

  return (
    <div style={{ padding: 32, maxWidth: 480, margin: '0 auto' }}>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Invitar administrador</h1>
          <p>Envía un enlace de activación de cuenta (válido 48 h)</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card">
        {error && <div className="error-msg" data-testid="error-message">{error}</div>}
        {success && <div className="success-msg" data-testid="success-message">Invitación enviada correctamente.</div>}

        <div className="form-group">
          <label>Correo electrónico</label>
          <input
            type="email"
            data-testid="invite-email"
            value={correo}
            onChange={e => setCorreo(e.target.value)}
            placeholder="nuevo.admin@edificio.pe"
            required
          />
        </div>
        <div className="form-group">
          <label>Rol</label>
          <select value={rol} onChange={e => setRol(e.target.value)}>
            <option value="admin">admin</option>
            <option value="super_admin">super_admin</option>
          </select>
        </div>
        <button type="submit" data-testid="invite-submit" className="btn btn-primary btn-lg" disabled={loading}>
          {loading ? 'Enviando...' : 'Enviar invitación'}
        </button>
      </form>
    </div>
  );
}
