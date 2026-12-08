// services/delinquencyService.js — Módulo 5: Cliente HTTP para morosidad
import api from '../config/api';

const delinquencyService = {
  // Back devuelve { records: [...] }, cada uno con `clasificacion` calculada
  getAll: (buildingId, sort) =>
    api.get(`/delinquency${sort ? `?sort=${sort}` : ''}`, { headers: { 'x-building-id': buildingId } })
      .then(r => r.records),

  getByUnit: (buildingId, unidad) =>
    api.get(`/delinquency/${unidad}`, { headers: { 'x-building-id': buildingId } })
      .then(r => r.record),

  getAlerts: (buildingId) =>
    api.get('/delinquency/alerts', { headers: { 'x-building-id': buildingId } })
      .then(r => r.alerts),

  getReport: (buildingId) =>
    api.get('/delinquency/report', { headers: { 'x-building-id': buildingId } })
      .then(r => r.report),

  // unidades: string[] — lista de unidades seleccionadas en la tabla
  sendAlert: (buildingId, unidades) =>
    api.post('/delinquency/alert', { unidades }, { headers: { 'x-building-id': buildingId } }),

  registerPayment: (buildingId, id) =>
    api.patch(`/delinquency/${id}/pay`, {}, { headers: { 'x-building-id': buildingId } }),
};

export default delinquencyService;
