// src/pages/financial/FondoPage.js
// Módulo 4 — Fondos de Reserva
import React, { useEffect, useState } from 'react';
import { useBuilding } from '../../hooks/useBuilding';
import fondoService from '../../services/fondoService';

const HOY = new Date().toISOString().split('T')[0];

export default function FondoPage() {
  const { activeBuilding } = useBuilding();
  const [movimientos, setMovimientos] = useState([]);
  const [filtro, setFiltro]           = useState('todos');
  const [loading, setLoading]         = useState(false);

  // Modal aporte
  const [modalAporte, setModalAporte]     = useState(false);
  const [aporteData, setAporteData]       = useState({ monto: '', descripcion: '', fecha: HOY });
  const [aporteLoading, setAporteLoading] = useState(false);
  const [aporteMsg, setAporteMsg]         = useState('');

  // Modal retiro
  const [modalRetiro, setModalRetiro]     = useState(false);
  const [retiroData, setRetiroData]       = useState({ monto: '', descripcion: '', fecha: HOY, urlRespaldo: '' });
  const [retiroLoading, setRetiroLoading] = useState(false);
  const [retiroMsg, setRetiroMsg]         = useState('');

  const cargarMovimientos = (bId, f) => {
    setLoading(true);
    fondoService.getMovimientos(bId, f === 'todos' ? null : f)
      .then(setMovimientos)
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!activeBuilding) return;
    cargarMovimientos(activeBuilding.id, filtro);
  }, [activeBuilding, filtro]);

  const saldoActual = fondoService.calcularSaldo(movimientos);

  // Registrar aporte
  const handleAporte = async (e) => {
    e.preventDefault();
    if (!aporteData.monto || Number(aporteData.monto) <= 0) {
      setAporteMsg('El monto debe ser mayor que cero.');
      return;
    }
    if (!aporteData.descripcion.trim() || !aporteData.fecha) {
      setAporteMsg('Completa todos los campos.');
      return;
    }
    setAporteLoading(true);
    setAporteMsg('');
    try {
      await fondoService.registrarAporte(activeBuilding.id, {
        monto: Number(aporteData.monto),
        descripcion: aporteData.descripcion,
        fecha: aporteData.fecha,
      });
      setAporteMsg('✓ Aporte registrado correctamente.');
      cargarMovimientos(activeBuilding.id, filtro);
      setTimeout(() => {
        setModalAporte(false);
        setAporteData({ monto: '', descripcion: '', fecha: HOY });
        setAporteMsg('');
      }, 1200);
    } catch (err) {
      setAporteMsg(err.message || 'Error al registrar el aporte.');
    } finally {
      setAporteLoading(false);
    }
  };

  // Registrar retiro
  const handleRetiro = async (e) => {
    e.preventDefault();
    if (!retiroData.monto || Number(retiroData.monto) <= 0) {
      setRetiroMsg('El monto debe ser mayor que cero.');
      return;
    }
    if (Number(retiroData.monto) > saldoActual) {
      setRetiroMsg(`El monto supera el saldo disponible (S/ ${saldoActual.toLocaleString('es-PE')}).`);
      return;
    }
    if (!retiroData.descripcion.trim() || !retiroData.fecha) {
      setRetiroMsg('Completa todos los campos obligatorios.');
      return;
    }
    if (!retiroData.urlRespaldo.trim()) {
      setRetiroMsg('El documento de respaldo es obligatorio para registrar un retiro.');
      return;
    }
    setRetiroLoading(true);
    setRetiroMsg('');
    try {
      await fondoService.registrarRetiro(activeBuilding.id, {
        monto: Number(retiroData.monto),
        descripcion: retiroData.descripcion,
        fecha: retiroData.fecha,
        urlRespaldo: retiroData.urlRespaldo,
      });
      setRetiroMsg('✓ Retiro registrado correctamente.');
      cargarMovimientos(activeBuilding.id, filtro);
      setTimeout(() => {
        setModalRetiro(false);
        setRetiroData({ monto: '', descripcion: '', fecha: HOY, urlRespaldo: '' });
        setRetiroMsg('');
      }, 1200);
    } catch (err) {
      setRetiroMsg(err.message || 'Error al registrar el retiro.');
    } finally {
      setRetiroLoading(false);
    }
  };

  const movsFiltrados = filtro === 'todos'
    ? movimientos
    : movimientos.filter(m => m.tipo === filtro);

  return (
    <div>
      {/* Encabezado */}
      <div className="page-header">
        <div className="page-header-left">
          <h1>Fondo de Reserva</h1>
          <p>{activeBuilding?.name || activeBuilding?.nombre || '—'}</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary btn-sm" onClick={() => setModalAporte(true)}>
            + Registrar aporte
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => setModalRetiro(true)}
            style={{ marginLeft: '0.5rem' }}
          >
            − Registrar retiro
          </button>
        </div>
      </div>

      {/* Tarjeta de saldo */}
      <div className="stat-cards" style={{ marginBottom: '1.5rem' }}>
        <div className="stat-card">
          <div className="stat-label">Saldo actual del fondo</div>
          <div
            className="stat-value"
            style={{ color: saldoActual >= 0 ? '#16a34a' : '#dc2626' }}
          >
            S/ {saldoActual.toLocaleString('es-PE')}
          </div>
          <div className="stat-delta">
            {saldoActual >= 0 ? 'Saldo positivo' : 'Saldo negativo — revisar movimientos'}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total aportes</div>
          <div className="stat-value" style={{ color: '#16a34a' }}>
            S/ {movimientos
              .filter(m => m.tipo === 'aporte')
              .reduce((s, m) => s + m.monto, 0)
              .toLocaleString('es-PE')}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total retiros</div>
          <div className="stat-value" style={{ color: '#dc2626' }}>
            S/ {movimientos
              .filter(m => m.tipo === 'retiro')
              .reduce((s, m) => s + m.monto, 0)
              .toLocaleString('es-PE')}
          </div>
        </div>
      </div>

      {/* Filtro de tipo */}
      <div className="service-tabs" style={{ marginBottom: '1rem' }}>
        <button
          className={`service-tab${filtro === 'todos'  ? ' active' : ''}`}
          onClick={() => setFiltro('todos')}
        >Todos</button>
        <button
          className={`service-tab${filtro === 'aporte' ? ' active' : ''}`}
          onClick={() => setFiltro('aporte')}
        >Aportes</button>
        <button
          className={`service-tab${filtro === 'retiro' ? ' active' : ''}`}
          onClick={() => setFiltro('retiro')}
        >Retiros</button>
      </div>

      {/* Tabla de movimientos */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Tipo</th>
              <th>Descripción</th>
              <th>Monto</th>
              <th>Saldo acumulado</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="no-data">Cargando movimientos...</td></tr>
            ) : movsFiltrados.length === 0 ? (
              <tr><td colSpan={5} className="no-data">No se han registrado movimientos{filtro !== 'todos' ? ` de tipo "${filtro}"` : ''}.</td></tr>
            ) : (
              [...movsFiltrados].reverse().map((m) => (
                <tr key={m.id}>
                  <td>{m.fecha || m.created_at?.split('T')[0] || '—'}</td>
                  <td>
                    <span className={`badge ${m.tipo === 'aporte' ? 'badge-green' : 'badge-red'}`}>
                      {m.tipo === 'aporte' ? 'Aporte' : 'Retiro'}
                    </span>
                  </td>
                  <td>{m.descripcion || m.description || '—'}</td>
                  <td style={{ fontWeight: 500, color: m.tipo === 'aporte' ? '#16a34a' : '#dc2626' }}>
                    {m.tipo === 'aporte' ? '+' : '−'} S/ {(m.monto || 0).toLocaleString('es-PE')}
                  </td>
                  <td style={{ fontWeight: 500 }}>
                    S/ {(m.saldoAcumulado ?? m.balance ?? '—').toLocaleString?.('es-PE') ?? '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal — Registrar aporte */}
      {modalAporte && (
        <div className="modal-overlay" onClick={() => setModalAporte(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2>Registrar aporte</h2>
            <form onSubmit={handleAporte} style={{ marginTop: '1rem' }}>
              <label className="form-label">Monto (S/)</label>
              <input
                className="form-input"
                type="number"
                min="0.01"
                step="0.01"
                value={aporteData.monto}
                onChange={e => setAporteData(p => ({ ...p, monto: e.target.value }))}
                placeholder="Ej: 1200"
                required
              />
              <label className="form-label" style={{ marginTop: '0.75rem' }}>Concepto</label>
              <input
                className="form-input"
                type="text"
                value={aporteData.descripcion}
                onChange={e => setAporteData(p => ({ ...p, descripcion: e.target.value }))}
                placeholder="Ej: Aporte mensual — Mayo"
                required
              />
              <label className="form-label" style={{ marginTop: '0.75rem' }}>Fecha</label>
              <input
                className="form-input"
                type="date"
                value={aporteData.fecha}
                onChange={e => setAporteData(p => ({ ...p, fecha: e.target.value }))}
                required
              />
              {aporteMsg && (
                <p style={{ color: aporteMsg.startsWith('✓') ? '#16a34a' : '#dc2626', marginTop: '0.5rem' }}>
                  {aporteMsg}
                </p>
              )}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalAporte(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={aporteLoading}>
                  {aporteLoading ? 'Registrando...' : 'Confirmar aporte'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal — Registrar retiro */}
      {modalRetiro && (
        <div className="modal-overlay" onClick={() => setModalRetiro(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2>Registrar retiro</h2>
            <p className="text-muted">
              Saldo disponible: <strong>S/ {saldoActual.toLocaleString('es-PE')}</strong>
            </p>
            <form onSubmit={handleRetiro} style={{ marginTop: '1rem' }}>
              <label className="form-label">Monto (S/)</label>
              <input
                className="form-input"
                type="number"
                min="0.01"
                step="0.01"
                max={saldoActual}
                value={retiroData.monto}
                onChange={e => setRetiroData(p => ({ ...p, monto: e.target.value }))}
                placeholder="Ej: 500"
                required
              />
              <label className="form-label" style={{ marginTop: '0.75rem' }}>Concepto</label>
              <input
                className="form-input"
                type="text"
                value={retiroData.descripcion}
                onChange={e => setRetiroData(p => ({ ...p, descripcion: e.target.value }))}
                placeholder="Ej: Reparación de ascensor"
                required
              />
              <label className="form-label" style={{ marginTop: '0.75rem' }}>Fecha</label>
              <input
                className="form-input"
                type="date"
                value={retiroData.fecha}
                onChange={e => setRetiroData(p => ({ ...p, fecha: e.target.value }))}
                required
              />
              <label className="form-label" style={{ marginTop: '0.75rem' }}>
                URL del documento de respaldo <span style={{ color: '#dc2626' }}>*</span>
              </label>
              <input
                className="form-input"
                type="url"
                value={retiroData.urlRespaldo}
                onChange={e => setRetiroData(p => ({ ...p, urlRespaldo: e.target.value }))}
                placeholder="https://drive.google.com/..."
                required
              />
              {retiroMsg && (
                <p style={{ color: retiroMsg.startsWith('✓') ? '#16a34a' : '#dc2626', marginTop: '0.5rem' }}>
                  {retiroMsg}
                </p>
              )}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalRetiro(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={retiroLoading}>
                  {retiroLoading ? 'Registrando...' : 'Confirmar retiro'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
