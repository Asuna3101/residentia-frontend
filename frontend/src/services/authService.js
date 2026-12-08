// src/services/authService.js
// Lógica de autenticación aislada (SRP)
// ADR-AUT-06 / RES-17: la sesión vive en cookie HttpOnly — este servicio nunca
// toca localStorage ni maneja el token directamente.
import { apiClient } from "../config/api";
import { API_ROUTES } from "../config/constants";

class AuthService {
  async login(email, password) {
    return apiClient.post(API_ROUTES.AUTH.LOGIN, {
      correo: email,
      password,
    });
  }

  async logout() {
    try {
      await apiClient.post(API_ROUTES.AUTH.LOGOUT);
    } catch {
      // Si el servidor ya no responde, igual limpiamos el estado en el cliente.
    }
  }

  async getProfile() {
    return await apiClient.get(API_ROUTES.AUTH.PROFILE);
  }

  async updateProfile(profileData) {
    return await apiClient.post(API_ROUTES.AUTH.UPDATE_PROFILE, profileData);
  }

  async changePassword(oldPassword, newPassword) {
    return await apiClient.post(API_ROUTES.AUTH.CHANGE_PASSWORD, {
      oldPassword,
      newPassword,
    });
  }

  // Módulo 1 — alta de cuenta solo por invitación (HU-03)
  async createInvitation(correo, rol) {
    return await apiClient.post(API_ROUTES.AUTH.INVITE, { correo, rol });
  }

  async validateInvitation(token) {
    return await apiClient.get(`${API_ROUTES.AUTH.VALIDATE_INVITATION}?token=${encodeURIComponent(token)}`);
  }

  async acceptInvitation({ token, nombre, apellido, password }) {
    return await apiClient.post(API_ROUTES.AUTH.ACCEPT_INVITE, { token, nombre, apellido, password });
  }

  // Módulo 1 — recuperación de contraseña (HU-06)
  async requestPasswordReset(correo) {
    return await apiClient.post(API_ROUTES.AUTH.FORGOT_PASSWORD, { correo });
  }

  async resetPassword(token, newPassword) {
    return await apiClient.post(API_ROUTES.AUTH.RESET_PASSWORD, { token, newPassword });
  }
}

export const authService = new AuthService();
export default authService;
