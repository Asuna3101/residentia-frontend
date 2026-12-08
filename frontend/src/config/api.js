// src/config/api.js
// Cliente HTTP centralizado (SRP: responsable solo de solicitudes HTTP)
// ADR-AUT-06 / RES-17: la sesión viaja en cookie HttpOnly (credentials:'include'),
// nunca en header Authorization ni localStorage.
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:4000";

class ApiClient {
  constructor(baseURL) {
    this.baseURL = baseURL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const { headers: requestHeaders = {}, body, ...fetchOptions } = options;
    const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
    const headers = {
      ...(isFormData ? {} : { "Content-Type": "application/json" }),
      ...requestHeaders,
    };

    try {
      const response = await fetch(url, {
        ...fetchOptions,
        body,
        headers,
        credentials: "include",
      });

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || `HTTP ${response.status}`);
      }

      return await response.json().catch(() => ({}));
    } catch (error) {
      console.error(`Error en ${endpoint}:`, error);
      throw error;
    }
  }

  get(endpoint, options = {}) {
    return this.request(endpoint, { method: "GET", ...options });
  }

  post(endpoint, body, options = {}) {
    return this.request(endpoint, {
      method: "POST",
      ...options,
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  put(endpoint, body, options = {}) {
    return this.request(endpoint, {
      method: "PUT",
      ...options,
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  patch(endpoint, body, options = {}) {
    return this.request(endpoint, {
      method: "PATCH",
      ...options,
      body: body instanceof FormData ? body : JSON.stringify(body),
    });
  }

  delete(endpoint, options = {}) {
    return this.request(endpoint, { method: "DELETE", ...options });
  }
}

export const apiClient = new ApiClient(API_URL);
export default apiClient;
