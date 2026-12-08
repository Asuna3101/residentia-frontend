// src/config/constants.js
// Constantes globales centralizadas
export const API_ROUTES = {
  AUTH: {
    LOGIN: "/auth/login",
    LOGOUT: "/auth/logout",
    PROFILE: "/auth/profile",
    UPDATE_PROFILE: "/auth/update",
    CHANGE_PASSWORD: "/auth/change-password",
    INVITE: "/auth/invite",
    VALIDATE_INVITATION: "/auth/invitation",
    ACCEPT_INVITE: "/auth/accept-invite",
    FORGOT_PASSWORD: "/auth/forgot-password",
    RESET_PASSWORD: "/auth/reset-password",
  },
  PAYMENTS: {
    LIST: "/payments",
    CREATE: "/payments",
    UPDATE: "/payments/:id",
  },
  RESERVATIONS: {
    LIST: "/reservations",
    CREATE: "/reservations",
  },
  COMMUNICATIONS: {
    NOTIFICATIONS: "/communications/notifications",
  },
  AI: {
    CHAT: "/ai/chat",
    ANALYTICS: "/ai/analytics",
  },
};

export const ROLES = {
  RESIDENT: "resident",
  ADMIN: "admin",
  BOARD: "board",
};

export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  SERVER_ERROR: 500,
};
