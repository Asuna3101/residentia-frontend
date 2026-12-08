import api from '../config/api';

const FALLBACK_AREAS = ['SUM', 'Gimnasio', 'Terraza', 'Cocheras'];

const FALLBACK_DAYS = [
  { label: 'Lun', status: 'libre' },
  { label: 'Mar', status: 'libre' },
  { label: 'Mie', status: 'ocupado' },
  { label: 'Jue', status: 'libre' },
  { label: 'Vie', status: 'reservado' },
  { label: 'Sab', status: 'ocupado' },
  { label: 'Dom', status: 'libre' },
];

const FALLBACK_RESERVATIONS = [
  { area: 'SUM', unidad: 'Apto 201', fecha: 'Vie 23', horario: '4:00-8:00 pm', estado: 'Activa', badge: 'badge-yellow' },
  { area: 'Gimnasio', unidad: 'Apto 305', fecha: 'Sab 24', horario: '7:00-9:00 am', estado: 'Completada', badge: 'badge-green' },
];

const commonAreasService = {
  async getAreas(buildingId) {
    try {
      const response = await api.get('/areas', { headers: { 'x-building-id': buildingId } });
      return Array.isArray(response?.areas) && response.areas.length > 0 ? response.areas : FALLBACK_AREAS;
    } catch {
      return FALLBACK_AREAS;
    }
  },

  async getWeekAvailability(buildingId, areaName) {
    try {
      const response = await api.get(
        `/areas/availability?area=${encodeURIComponent(areaName)}`,
        { headers: { 'x-building-id': buildingId } }
      );
      return Array.isArray(response?.days) && response.days.length > 0 ? response.days : FALLBACK_DAYS;
    } catch {
      return FALLBACK_DAYS;
    }
  },

  async getReservations(buildingId, areaName) {
    try {
      const response = await api.get(
        `/reservations?area=${encodeURIComponent(areaName)}`,
        { headers: { 'x-building-id': buildingId } }
      );
      return Array.isArray(response?.reservations) && response.reservations.length > 0
        ? response.reservations
        : FALLBACK_RESERVATIONS;
    } catch {
      return FALLBACK_RESERVATIONS;
    }
  },
};

export default commonAreasService;
