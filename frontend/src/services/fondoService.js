// src/services/fondoService.js
// Módulo 4 — Fondos de Reserva: cliente HTTP (SRP)
import api from '../config/api';

const fondoService = {
  // Obtener historial de movimientos del fondo
  async getMovimientos(buildingId, filtro) {
    const params = filtro ? `?tipo=${encodeURIComponent(filtro)}` : '';
    const response = await api.get(
      `/financial/fondo/movimientos${params}`,
      { headers: { 'x-building-id': buildingId } }
    );
    return Array.isArray(response?.movimientos) ? response.movimientos : [];
  },

  // Calcular el saldo actual desde los movimientos (ADR-REC-03: nunca se guarda, siempre se calcula)
  calcularSaldo(movimientos) {
    return movimientos.reduce((acc, m) => {
      return m.tipo === 'aporte' ? acc + Number(m.monto) : acc - Number(m.monto);
    }, 0);
  },

  // Registrar un aporte al fondo
  registrarAporte(buildingId, { monto, descripcion, fecha }) {
    return api.post(
      '/financial/fondo/movimientos',
      { tipo: 'aporte', monto, descripcion, fecha },
      { headers: { 'x-building-id': buildingId } }
    );
  },

  // Registrar un retiro del fondo
  registrarRetiro(buildingId, { monto, descripcion, fecha, urlRespaldo }) {
    return api.post(
      '/financial/fondo/movimientos',
      { tipo: 'retiro', monto, descripcion, fecha, urlRespaldo },
      { headers: { 'x-building-id': buildingId } }
    );
  },
};

export default fondoService;
