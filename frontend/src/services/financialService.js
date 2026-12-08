// src/services/financialService.js
// Módulo 4 — Servicios Públicos y Mantenimientos (Alejandro): cliente HTTP (SRP)
import api from '../config/api';

const toQuery = (params) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') query.set(key, value);
  });
  return query.toString();
};

const financialService = {
  getConsumptions(buildingId, filters = {}) {
    const query = toQuery({
      servicio: filters.servicio || 'agua',
      alcance: filters.alcance || 'individual',
      periodo: filters.periodo,
      page: filters.page || 1,
      limit: filters.limit || 10,
    });
    return api.get(`/financial/utilities?${query}`, { headers: { 'x-building-id': buildingId } });
  },

  createConsumption(buildingId, data) {
    return api.post('/financial/utilities', data, { headers: { 'x-building-id': buildingId } })
      .then(r => r.utility);
  },

  updateConsumption(buildingId, id, data) {
    return api.put(`/financial/utilities/${id}`, data, { headers: { 'x-building-id': buildingId } })
      .then(r => r.utility);
  },

  getMaintenance(buildingId, filters = {}) {
    const query = toQuery({
      categoria: filters.categoria,
      page: filters.page || 1,
      limit: filters.limit || 10,
    });
    return api.get(`/financial/maintenance?${query}`, { headers: { 'x-building-id': buildingId } });
  },

  createMaintenance(buildingId, data) {
    return api.post('/financial/maintenance', data, { headers: { 'x-building-id': buildingId } })
      .then(r => r.maintenance);
  },

  updateMaintenance(buildingId, id, data) {
    return api.put(`/financial/maintenance/${id}`, data, { headers: { 'x-building-id': buildingId } })
      .then(r => r.maintenance);
  },
};

export default financialService;
