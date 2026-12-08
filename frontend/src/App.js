import React from 'react';
import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { BuildingProvider } from './context/BuildingContext';
import ProtectedRoute from './components/private/ProtectedRoute';

// Módulo 1 — Autenticación
import LoginPage from './pages/auth/LoginPage';
import InvitationPage from './pages/auth/InvitationPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';
import ResetPasswordPage from './pages/auth/ResetPasswordPage';
import ProfilePage from './pages/auth/ProfilePage';
import InviteAdminPage from './pages/auth/InviteAdminPage';

// Módulo 2 — Mis Edificios
import BuildingsPage from './pages/buildings/BuildingsPage';
import BuildingFormPage from './pages/buildings/BuildingFormPage';
import ImportPage from './pages/buildings/ImportPage';

// Módulo 3 — Dashboard
import DashboardPage from './pages/dashboard/DashboardPage';

// Módulo 4 — Financiero
import FinancialPage from './pages/financial/FinancialPage';
import RecibosPage from './pages/financial/RecibosPage';
import FondoPage from './pages/financial/FondoPage';

// Módulo 5 — Morosidad
import DelinquencyPage from './pages/delinquency/DelinquencyPage';

// Módulo 6 — Áreas Comunes
import AreasPage from './pages/common-areas/AreasPage';
import EspaciosPage from './pages/common-areas/EspaciosPage';
import ReservasPage from './pages/common-areas/ReservasPage';

// Módulo 7 — Chatbot RAG
import ChatbotPage from './pages/chatbot/ChatbotPage';

// Módulo 8 — Comunicados con IA
import ComunicadosPage from './pages/comunicados/ComunicadosPage';
import PublishedComunicadosPage from './pages/comunicados/PublishedComunicadosPage';

const router = createBrowserRouter([
  // Rutas públicas
  { path: '/login',           element: <LoginPage /> },
  { path: '/invitation',      element: <InvitationPage /> },
  { path: '/forgot-password', element: <ForgotPasswordPage /> },
  { path: '/reset-password',  element: <ResetPasswordPage /> },

  // Rutas protegidas — todas con el layout principal (sidebar de navegación)
  {
    element: <ProtectedRoute withLayout />,
    children: [
      { path: '/profile',       element: <ProfilePage /> },
      { path: '/user/profile',  element: <Navigate to="/profile" replace /> },
      { path: '/buildings',     element: <BuildingsPage /> },
      { path: '/invite',        element: <InviteAdminPage /> },

      { path: '/buildings/new',         element: <BuildingFormPage /> },
      { path: '/buildings/:id/edit',    element: <BuildingFormPage /> },
      { path: '/buildings/:id/import',  element: <ImportPage /> },
      { path: '/dashboard',             element: <DashboardPage /> },

      // Módulo 4 — Financiero y sub-módulos
      { path: '/financial',             element: <FinancialPage /> },
      { path: '/financial/recibos',     element: <RecibosPage /> },
      { path: '/financial/fondo',       element: <FondoPage /> },

      { path: '/delinquency',           element: <DelinquencyPage /> },
      { path: '/common-areas',          element: <AreasPage /> },
      { path: '/common-areas/espacios', element: <EspaciosPage /> },
      { path: '/common-areas/reservas', element: <ReservasPage /> },
      { path: '/areas',                 element: <Navigate to="/common-areas" replace /> },
      { path: '/chatbot',               element: <ChatbotPage /> },
      { path: '/comunicados',           element: <ComunicadosPage /> },
      { path: '/gestion/comunicados',   element: <PublishedComunicadosPage /> },
    ],
  },

  { path: '*', element: <Navigate to="/login" replace /> },
]);

export default function App() {
  return (
    <AuthProvider>
      <BuildingProvider>
        <RouterProvider router={router} />
      </BuildingProvider>
    </AuthProvider>
  );
}
