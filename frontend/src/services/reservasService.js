// src/services/reservasService.js
// Módulo 6 — Áreas Comunes y Reservas (Fase 1) / Mauricio Linares
// Cliente HTTP (SRP): espacios (áreas comunes + cocheras), disponibilidad y reservas.
// Endpoints según ADR-RV-02 (Cliente-Servidor). El control de concurrencia (lock Redis,
// QA-01) y la caché de disponibilidad (QA-02/QA-05) se resuelven en el backend.
import api from '../config/api';

const reservasService = {
  // HU-01: Áreas comunes
  async getAreas(buildingId) {
    const response = await api.get('/areas', { headers: { 'x-building-id': buildingId } });
    return Array.isArray(response?.areas) ? response.areas : [];
  },

  crearArea(buildingId, { nombre, tipo, aforo, franjaInicio, franjaFin }) {
    return api.post(
      '/areas',
      { nombre, tipo, aforo, franjaInicio, franjaFin },
      { headers: { 'x-building-id': buildingId } }
    );
  },

  actualizarArea(buildingId, areaId, data) {
    return api.put(`/areas/${areaId}`, data, { headers: { 'x-building-id': buildingId } });
  },

  // HU-02: Cocheras
  async getCocheras(buildingId) {
    const response = await api.get('/areas/cocheras', { headers: { 'x-building-id': buildingId } });
    return Array.isArray(response?.cocheras) ? response.cocheras : [];
  },

  crearCochera(buildingId, { codigo, tipo }) {
    return api.post('/areas/cocheras', { codigo, tipo }, { headers: { 'x-building-id': buildingId } });
  },

  asignarCochera(buildingId, cocheraId, unidadId) {
    return api.patch(
      `/areas/cocheras/${cocheraId}/asignacion`,
      { unidadId },
      { headers: { 'x-building-id': buildingId } }
    );
  },

  // HU-03: Calendario de disponibilidad por área y fecha (caché Redis — QA-02)
  async getDisponibilidad(buildingId, areaId, fecha) {
    const response = await api.get(
      `/areas/${areaId}/disponibilidad?fecha=${encodeURIComponent(fecha)}`,
      { headers: { 'x-building-id': buildingId } }
    );
    return Array.isArray(response?.horarios) ? response.horarios : [];
  },

  // HU-06: Listado de reservas con filtros por área/estado
  async getReservas(buildingId, { area, estado } = {}) {
    const params = new URLSearchParams();
    if (area) params.set('area', area);
    if (estado) params.set('estado', estado);
    const qs = params.toString();
    const response = await api.get(
      `/areas/reservas${qs ? `?${qs}` : ''}`,
      { headers: { 'x-building-id': buildingId } }
    );
    return Array.isArray(response?.reservas) ? response.reservas : [];
  },

  // HU-04: Registrar reserva. El backend resuelve el lock distribuido en Redis (QA-01)
  // y responde con conflicto si el horario ya no está disponible.
  crearReserva(buildingId, { areaId, unidadId, fecha, horaInicio, horaFin }) {
    return api.post(
      '/areas/reservas',
      { areaId, unidadId, fecha, horaInicio, horaFin },
      { headers: { 'x-building-id': buildingId } }
    );
  },

  // HU-05: Modificar horario de una reserva activa
  actualizarReserva(buildingId, reservaId, { fecha, horaInicio, horaFin }) {
    return api.put(
      `/areas/reservas/${reservaId}`,
      { fecha, horaInicio, horaFin },
      { headers: { 'x-building-id': buildingId } }
    );
  },

  // HU-05: Cancelar una reserva activa (libera el horario e invalida la caché — QA-04)
  cancelarReserva(buildingId, reservaId) {
    return api.delete(`/areas/reservas/${reservaId}`, { headers: { 'x-building-id': buildingId } });
  },
};

export default reservasService;
