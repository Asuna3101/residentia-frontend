import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import authService from '../../services/authService';

// Sin registro público (restricción del módulo de Autenticación): el alta de
// cuenta solo ocurre vía invitación del super_admin — ver InvitationPage.
export default function LoginPage() {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { user } = await authService.login(correo, password);
      login(user);
      navigate('/user/profile');
    } catch (err) {
      setError(err.message || 'Credenciales incorrectas');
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
          <h2>Bienvenido</h2>
          <p className="auth-subtitle">Ingresa a tu cuenta para continuar</p>

          {error && <div className="error-msg" data-testid="error-message">{error}</div>}

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label>Correo electrónico</label>
              <input
                type="email"
                data-testid="login-email"
                value={correo}
                onChange={e => setCorreo(e.target.value)}
                placeholder="andrea@edificio.pe"
                required
              />
            </div>
            <div className="form-group">
              <label>Contraseña</label>
              <input
                type="password"
                data-testid="login-password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <Link to="/forgot-password" className="forgot-link">
              ¿Olvidaste tu contraseña?
            </Link>
            <button
              type="submit"
              data-testid="login-submit"
              className="btn btn-primary btn-lg"
              disabled={loading}
            >
              {loading ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
            <p className="auth-hint">Ingresa con el rol que te asignó tu administrador</p>
          </form>
        </div>
      </div>
    </div>
  );
}
