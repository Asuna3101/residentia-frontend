// src/pages/financial/RecibosPage.js
// Módulo 4 — Recibos e Ingresos
import React, { useEffect, useState } from 'react';
import { useBuilding } from '../../hooks/useBuilding';
import recibosService from '../../services/recibosService';
import buildingService from '../../services/buildingService';

const ESTADO_BADGE = {
  paid:    { label: 'Pagado',   css: 'badge-green'  },
  partial: { label: 'Parcial',  css: 'badge-yellow' },
  pending: { label: 'Pendiente',css: 'badge-blue'   },
  overdue: { label: 'Vencido',  css: 'badge-red'    },
};

const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const PERIODOS = Array.from({ length: 6 }, (_, i) => {
  const d = new Date();
  d.setMonth(d.getMonth() - i);
  return `${MESES[d.getMonth()]} ${d.getFullYear()}`;
});

export default function RecibosPage() {
  const { activeBuilding } = useBuilding();
  const [periodo, setPeriodo]       = useState(PERIODOS[0]);
  const [filtroEstado, setFiltro]   = useState('todos');
  const [recibos, setRecibos]       = useState([]);
  const [loading, setLoading]       = useState(false);

  // Modal pago
  const [modalPago, setModalPago]   = useState(null); // recibo seleccionado
  const [montoPago, setMontoPago]   = useState('');
  const [pagoLoading, setPagoLoading] = useState(false);
  const [pagoMsg, setPagoMsg]       = useState('');

  // Modal nuevo recibo
  const [modalNuevo, setModalNuevo] = useState(false);
  const [units, setUnits] = useState([]);
  const [nuevoUnitId, setNuevoUnitId] = useState('');
  const [nuevoMonto, setNuevoMonto] = useState('380');
  const [nuevoFecha, setNuevoFecha] = useState('');
  const [nuevoLoading, setNuevoLoading] = useState(false);
  const [nuevoMsg, setNuevoMsg]     = useState('');

  // Cargar recibos al cambiar edificio o período
  useEffect(() => {
    if (!activeBuilding) return;
    setLoading(true);
    recibosService.getRecibos(activeBuilding.id, periodo)
      .then(setRecibos)
      .finally(() => setLoading(false));
  }, [activeBuilding, periodo]);

  useEffect(() => {
    if (!activeBuilding) return;
    buildingService.getUnits(activeBuilding.id).then(setUnits).catch(() => setUnits([]));
  }, [activeBuilding]);

  // Filtrar por estado en el frontend
  const recibosFiltrados = filtroEstado === 'todos'
    ? recibos
    : recibos.filter(r => r.estado === filtroEstado);

  // Registrar pago
  const handlePago = async (e) => {
    e.preventDefault();
    if (!montoPago || isNaN(montoPago) || Number(montoPago) <= 0) {
      setPagoMsg('Ingresa un monto válido mayor a cero.');
      return;
    }
    setPagoLoading(true);
    setPagoMsg('');
    try {
      await recibosService.registrarPago(activeBuilding.id, modalPago.id, Number(montoPago));
      setPagoMsg('✓ Pago registrado correctamente.');
      // Recargar recibos
      const actualizados = await recibosService.getRecibos(activeBuilding.id, periodo);
      setRecibos(actualizados);
      setTimeout(() => { setModalPago(null); setMontoPago(''); setPagoMsg(''); }, 1200);
    } catch (err) {
      setPagoMsg(err.message || 'Error al registrar el pago.');
    } finally {
      setPagoLoading(false);
    }
  };

  // Generar nuevo recibo
  const handleNuevoRecibo = async (e) => {
    e.preventDefault();
    if (!nuevoUnitId || !nuevoFecha) {
      setNuevoMsg('Completa todos los campos.');
      return;
    }
    setNuevoLoading(true);
    setNuevoMsg('');
    try {
      await recibosService.generarRecibo(activeBuilding.id, {
        unitId: nuevoUnitId,
        periodo,
        monto: Number(nuevoMonto),
        fechaVencimiento: nuevoFecha,
      });
      setNuevoMsg('✓ Recibo generado correctamente.');
      const actualizados = await recibosService.getRecibos(activeBuilding.id, periodo);
      setRecibos(actualizados);
      setTimeout(() => {
        setModalNuevo(false);
        setNuevoUnitId(''); setNuevoMonto('380'); setNuevoFecha(''); setNuevoMsg('');
      }, 1200);
    } catch (err) {
      setNuevoMsg(err.message || 'Error al generar el recibo.');
    } finally {
      setNuevoLoading(false);
    }
  };

  // Descargar comprobante
  const handleComprobante = async (recibo) => {
    try {
      await recibosService.descargarComprobante(activeBuilding.id, recibo.id);
    } catch {
      alert('No se pudo generar el comprobante. Intenta nuevamente.');
    }
  };

  return (
    <div>
      {/* Encabezado */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>Recibos e Ingresos</h1>
          <p>Gestión de cuotas y pagos · {activeBuilding?.name || activeBuilding?.nombre || '—'}</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary btn-sm" onClick={() => setModalNuevo(true)}>
            + Generar recibo
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="service-tabs" style={{ marginBottom: '1rem' }}>
        <select
          className="scope-select"
          value={periodo}
          onChange={e => setPeriodo(e.target.value)}
        >
          {PERIODOS.map(p => <option key={p}>{p}</option>)}
        </select>

        <select
          className="scope-select"
          value={filtroEstado}
          onChange={e => setFiltro(e.target.value)}
        >
          <option value="todos">Todos los estados</option>
          <option value="pending">Pendiente</option>
          <option value="paid">Pagado</option>
          <option value="partial">Parcial</option>
          <option value="overdue">Vencido</option>
        </select>
      </div>

      {/* Tabla de recibos */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Depto</th>
              <th>Propietario</th>
              <th>Período</th>
              <th>Monto</th>
              <th>Abonado</th>
              <th>Saldo</th>
              <th>Vencimiento</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={9} className="no-data">Cargando recibos...</td></tr>
            ) : recibosFiltrados.length === 0 ? (
              <tr><td colSpan={9} className="no-data">No hay recibos para los filtros seleccionados.</td></tr>
            ) : (
              recibosFiltrados.map((r) => {
                const badge = ESTADO_BADGE[r.estado] || { label: r.estado, css: 'badge-gray' };
                const saldo = (r.monto || 0) - (r.abonado || 0);
                const puedeDescargar = r.estado === 'paid' || r.estado === 'partial';
                const puedePagar = r.estado === 'pending' || r.estado === 'overdue' || r.estado === 'partial';
                return (
                  <tr key={r.id}>
                    <td>{r.depto}</td>
                    <td>{r.propietario || r.owner_name || '—'}</td>
                    <td>{r.periodo || periodo}</td>
                    <td>S/ {(r.monto || 0).toLocaleString('es-PE')}</td>
                    <td>S/ {(r.abonado || 0).toLocaleString('es-PE')}</td>
                    <td style={{ color: saldo > 0 ? '#dc2626' : '#16a34a', fontWeight: 500 }}>
                      S/ {saldo.toLocaleString('es-PE')}
                    </td>
                    <td>{r.fechaVencimiento || r.fecha_vencimiento || '—'}</td>
                    <td><span className={`badge ${badge.css}`}>{badge.label}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: '0.4rem' }}>
                        {puedePagar && (
                          <button
                            className="btn btn-primary btn-sm"
                            onClick={() => { setModalPago(r); setMontoPago(String(saldo)); }}
                          >
                            Registrar pago
                          </button>
                        )}
                        {puedeDescargar && (
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleComprobante(r)}
                          >
                            PDF
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal — Registrar pago */}
      {modalPago && (
        <div className="modal-overlay" onClick={() => setModalPago(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2>Registrar pago</h2>
            <p className="text-muted">
              Depto {modalPago.depto} · {modalPago.periodo || periodo} ·
              Saldo pendiente: <strong>S/ {((modalPago.monto || 0) - (modalPago.abonado || 0)).toLocaleString('es-PE')}</strong>
            </p>
            <form onSubmit={handlePago} style={{ marginTop: '1rem' }}>
              <label className="form-label">Monto a registrar (S/)</label>
              <input
                className="form-input"
                type="number"
                min="0.01"
                step="0.01"
                value={montoPago}
                onChange={e => setMontoPago(e.target.value)}
                placeholder="Ej: 380"
                required
              />
              {pagoMsg && (
                <p style={{ color: pagoMsg.startsWith('✓') ? '#16a34a' : '#dc2626', marginTop: '0.5rem' }}>
                  {pagoMsg}
                </p>
              )}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalPago(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={pagoLoading}>
                  {pagoLoading ? 'Registrando...' : 'Confirmar pago'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal — Generar nuevo recibo */}
      {modalNuevo && (
        <div className="modal-overlay" onClick={() => setModalNuevo(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2>Generar recibo de cuota</h2>
            <form onSubmit={handleNuevoRecibo} style={{ marginTop: '1rem' }}>
              <label className="form-label">Departamento</label>
              <select
                className="form-input"
                value={nuevoUnitId}
                onChange={e => setNuevoUnitId(e.target.value)}
                required
              >
                <option value="" disabled>Selecciona...</option>
                {units.map(u => <option key={u.id} value={u.id}>{u.numero}</option>)}
              </select>
              <label className="form-label" style={{ marginTop: '0.75rem' }}>Monto (S/)</label>
              <input
                className="form-input"
                type="number"
                min="1"
                step="0.01"
                value={nuevoMonto}
                onChange={e => setNuevoMonto(e.target.value)}
                required
              />
              <label className="form-label" style={{ marginTop: '0.75rem' }}>Fecha de vencimiento</label>
              <input
                className="form-input"
                type="date"
                value={nuevoFecha}
                onChange={e => setNuevoFecha(e.target.value)}
                required
              />
              {nuevoMsg && (
                <p style={{ color: nuevoMsg.startsWith('✓') ? '#16a34a' : '#dc2626', marginTop: '0.5rem' }}>
                  {nuevoMsg}
                </p>
              )}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalNuevo(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={nuevoLoading}>
                  {nuevoLoading ? 'Generando...' : 'Generar recibo'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
