// src/services/recibosService.js
// Módulo 4 — Recibos e Ingresos: cliente HTTP (SRP)
import api from '../config/api';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:4000';

const recibosService = {
  // Obtener recibos del edificio por período
  async getRecibos(buildingId, periodo) {
    const params = periodo ? `?periodo=${encodeURIComponent(periodo)}` : '';
    const response = await api.get(
      `/financial/recibos${params}`,
      { headers: { 'x-building-id': buildingId } }
    );
    return Array.isArray(response?.recibos) ? response.recibos : [];
  },

  // Registrar pago (total o parcial) sobre un recibo existente
  registrarPago(buildingId, reciboId, monto) {
    return api.patch(
      `/financial/recibos/${reciboId}/pago`,
      { monto },
      { headers: { 'x-building-id': buildingId } }
    );
  },

  // Generar recibo de cuota para una unidad y período
  generarRecibo(buildingId, { unitId, periodo, monto, fechaVencimiento }) {
    return api.post(
      '/financial/recibos',
      { unitId, periodo, monto, fechaVencimiento },
      { headers: { 'x-building-id': buildingId } }
    );
  },

  // Descargar comprobante PDF de un recibo pagado
  // ADR-AUT-06: la sesión viaja en cookie HttpOnly, por eso el fetch va con credentials: 'include'
  async descargarComprobante(buildingId, reciboId) {
    const response = await fetch(`${API_URL}/financial/recibos/${reciboId}/comprobante`, {
      credentials: 'include',
      headers: { 'x-building-id': buildingId },
    });
    if (!response.ok) throw new Error('No se pudo generar el comprobante');
    const blob = await response.blob();
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `comprobante-${reciboId}.pdf`;
    link.click();
    URL.revokeObjectURL(link.href);
  },
};

export default recibosService;
