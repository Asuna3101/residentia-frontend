// services/comunicadosService.js — Módulo 8: Cliente HTTP para comunicados IA
import api from '../config/api';

const comunicadosService = {
  // Back devuelve { comunicado: { content, ... } }
  generate: (buildingId, { type, context, tone }) =>
    api.post('/comunicados/generate', { type, context, tone }, { headers: { 'x-building-id': buildingId } }),

  publish: (comunicadoId, content) =>
    api.post('/comunicados/publish', { comunicadoId, content }),

  getAll: (buildingId) =>
    api.get('/comunicados', { headers: { 'x-building-id': buildingId } })
      .then(r => r.comunicados),
};

export default comunicadosService;
