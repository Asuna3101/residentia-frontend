// services/dashboardService.js — Módulo 3: Cliente HTTP para dashboard
import api from '../config/api';

const dashboardService = {
  getSummary: (buildingId) =>
    api.get('/dashboard/summary', { headers: { 'x-building-id': buildingId } })
      .then(r => r.summary),
};

export default dashboardService;
