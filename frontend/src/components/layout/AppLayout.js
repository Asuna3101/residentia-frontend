import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useBuilding } from '../../hooks/useBuilding';

export default function AppLayout({ children }) {
  const { user, logout } = useAuth();
  const { activeBuilding } = useBuilding();
  const navigate = useNavigate();

  const handleLogout = async () => {
    if (!window.confirm('¿Cerrar sesión?')) return;
    await logout();
    navigate('/login');
  };

  const initials = user
    ? ((user.nombre?.[0] || '') + (user.apellido?.[0] || '')).toUpperCase() || 'U'
    : 'U';

  return (
    <div className="app-layout">
      <nav className="sidebar">
        <div className="sidebar-logo">
          <span className="logo-icon">R</span>
          <span className="logo-text">ResidentIA</span>
        </div>
        <div className="sidebar-nav">
          <div className="nav-section">
            <span className="nav-section-label">General</span>
            <NavLink to="/dashboard" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              📊 Dashboard
            </NavLink>
            <NavLink to="/buildings" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              🏢 Mis Edificios
            </NavLink>
            <NavLink to="/profile" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              👤 Mi Perfil
            </NavLink>
            {user?.rol === 'super_admin' && (
              <NavLink to="/invite" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
                ✉️ Invitar administrador
              </NavLink>
            )}
          </div>
          <div className="nav-section">
            <span className="nav-section-label">Gestión</span>
            <NavLink to="/financial" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              💰 Financiero
            </NavLink>
            <NavLink to="/delinquency" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              ⚠️ Morosidad
            </NavLink>
            <NavLink to="/common-areas" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              📅 Reservas
            </NavLink>
            <NavLink to="/common-areas/reservas" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              🗓️ Reservas (calendario)
            </NavLink>
            <NavLink to="/common-areas/espacios" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              🅿️ Áreas y Cocheras
            </NavLink>
            <NavLink to="/gestion/comunicados" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              📣 Publicaciones
            </NavLink>
          </div>
          <div className="nav-section">
            <span className="nav-section-label">IA</span>
            <NavLink to="/chatbot" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              💬 Chatbot
            </NavLink>
            <NavLink to="/comunicados" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              📢 Comunicados
            </NavLink>
          </div>
        </div>
      </nav>
      <div className="main-area">
        <header className="topbar">
          {activeBuilding && (
            <div className="building-chip">
              🏢 {activeBuilding.name}
            </div>
          )}
          <div
            className="user-avatar"
            title={`${user?.nombre || ''} ${user?.apellido || ''} — Ver perfil`}
            onClick={() => navigate('/profile')}
          >
            {initials}
          </div>
          <button
            className="btn btn-ghost btn-sm"
            title="Cerrar sesión"
            onClick={handleLogout}
          >
            Cerrar sesión
          </button>
        </header>
        <main className="page-content">
          {children}
        </main>
      </div>
    </div>
  );
}
