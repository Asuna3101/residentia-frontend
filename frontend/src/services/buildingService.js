// services/buildingService.js — Módulo 2: Cliente HTTP para edificios
import api from '../config/api';

const buildingService = {
  getAll:      ()         => api.get('/buildings').then(r => r.buildings),
  create:      (data)     => api.post('/buildings', data).then(r => r.building),
  getById:     (id)       => api.get(`/buildings/${id}`).then(r => r.building),
  update:      (id, data) => api.put(`/buildings/${id}`, data).then(r => r.building),
  deactivate:  (id)       => api.patch(`/buildings/${id}/deactivate`),
  selectActive:(id)       => api.post(`/buildings/${id}/select`),
  getUnits:    (id)       => api.get(`/buildings/${id}/units`).then(r => r.units),
  importUnits: (id, file) => {
    const form = new FormData();
    form.append('file', file);
    return api.post(`/buildings/${id}/import`, form);
  },
};

export default buildingService;
