import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const initials = user
    ? ((user.nombre?.[0] || '') + (user.apellido?.[0] || '')).toUpperCase() || 'U'
    : 'U';

  return (
    <div style={{ maxWidth: 560, margin: '0 auto' }}>
        <div className="page-header">
          <div className="page-header-left">
            <h1>Mi perfil</h1>
            <p>Datos de tu cuenta de administrador</p>
          </div>
        </div>

        {user && (
          <div className="card" data-testid="profile-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
              <div style={{
                width: 56, height: 56,
                background: 'var(--green-800)', color: 'var(--white)',
                borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 22, fontWeight: 700,
              }}>
                {initials}
              </div>
              <div>
                <div style={{ fontWeight: 600, fontSize: 16 }}>
                  {user.nombre} {user.apellido}
                </div>
                <div style={{ color: 'var(--gray-500)', fontSize: 13 }}>{user.rol}</div>
              </div>
            </div>

            <hr className="divider" />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--gray-400)', marginBottom: 2 }}>Nombre completo</div>
                <div style={{ fontWeight: 500 }}>{user.nombre} {user.apellido}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--gray-400)', marginBottom: 2 }}>Correo electrónico</div>
                <div style={{ fontWeight: 500 }}>{user.correo}</div>
              </div>
              <div>
                <div style={{ fontSize: 12, color: 'var(--gray-400)', marginBottom: 2 }}>Rol</div>
                <div><span className="badge badge-green">{user.rol}</span></div>
              </div>
            </div>

            <hr className="divider" />

            <button
              data-testid="logout-button"
              className="btn btn-danger btn-sm"
              onClick={handleLogout}
              style={{ marginTop: 4 }}
            >
              Cerrar sesión
            </button>
          </div>
        )}
    </div>
  );
}
