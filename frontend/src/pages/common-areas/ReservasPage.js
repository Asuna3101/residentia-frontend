// src/pages/common-areas/ReservasPage.js
// Módulo 6 — Áreas Comunes y Reservas (Fase 1) / Mauricio Linares
// HU-03: Consultar el calendario de disponibilidad
// HU-04: Registrar una reserva a nombre de una unidad
// HU-05: Modificar o cancelar una reserva
// HU-06: Visualizar reservas activas y completadas
import React, { useEffect, useState } from 'react';
import { useBuilding } from '../../hooks/useBuilding';
import { useNavigate, Link } from 'react-router-dom';
import reservasService from '../../services/reservasService';

const HOY = new Date().toISOString().split('T')[0];

const BADGE_ESTADO = {
  activa: 'badge-yellow',
  completada: 'badge-green',
  cancelada: 'badge-gray',
};

const RESERVA_INICIAL = { unidad: '', horaInicio: '', horaFin: '' };

export default function ReservasPage() {
  const { activeBuilding } = useBuilding();
  const navigate = useNavigate();

  const [areas, setAreas] = useState([]);
  const [areasError, setAreasError] = useState('');
  const [areaId, setAreaId] = useState('');
  const [fecha, setFecha] = useState(HOY);
  const [horarios, setHorarios] = useState([]);
  const [loadingDisponibilidad, setLoadingDisponibilidad] = useState(false);

  const [reservas, setReservas] = useState([]);
  const [filtroArea, setFiltroArea] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('');
  const [loadingReservas, setLoadingReservas] = useState(false);

  const [modalReserva, setModalReserva] = useState(null); // { horario } | null
  const [reservaData, setReservaData] = useState(RESERVA_INICIAL);
  const [reservaMsg, setReservaMsg] = useState('');
  const [reservaLoading, setReservaLoading] = useState(false);

  const [modalEditar, setModalEditar] = useState(null); // reserva seleccionada
  const [editarData, setEditarData] = useState({ fecha: HOY, horaInicio: '', horaFin: '' });
  const [editarMsg, setEditarMsg] = useState('');
  const [editarLoading, setEditarLoading] = useState(false);

  // Áreas activas del edificio
  useEffect(() => {
    if (!activeBuilding) return;
    setAreasError('');
    reservasService.getAreas(activeBuilding.id)
      .then((data) => {
        const activas = data.filter(a => a.estado !== 'inactiva');
        setAreas(activas);
        setAreaId((prev) => (activas.length > 0 && !activas.some(a => a.id === prev) ? activas[0].id : prev));
      })
      .catch((err) => {
        setAreas([]);
        setAreasError(err.message || 'No se pudieron cargar las áreas comunes.');
      });
  }, [activeBuilding]);

  // HU-03: Calendario de disponibilidad por área y fecha
  const cargarDisponibilidad = () => {
    if (!activeBuilding || !areaId || !fecha) return;
    setLoadingDisponibilidad(true);
    reservasService.getDisponibilidad(activeBuilding.id, areaId, fecha)
      .then(setHorarios)
      .finally(() => setLoadingDisponibilidad(false));
  };

  useEffect(cargarDisponibilidad, [activeBuilding, areaId, fecha]);

  // HU-06: Listado de reservas con filtros
  const cargarReservas = () => {
    if (!activeBuilding) return;
    setLoadingReservas(true);
    reservasService.getReservas(activeBuilding.id, { area: filtroArea, estado: filtroEstado })
      .then(setReservas)
      .finally(() => setLoadingReservas(false));
  };

  useEffect(cargarReservas, [activeBuilding, filtroArea, filtroEstado]);

  if (!activeBuilding) {
    return (
      <div>
        <p className="text-muted">
          Selecciona un edificio desde{' '}
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/buildings')}>
            Mis Edificios
          </button>.
        </p>
      </div>
    );
  }

  // HU-04: Registrar reserva sobre un horario disponible
  const abrirNuevaReserva = (horario) => {
    setModalReserva({ horario: horario?.horario || '' });
    setReservaData({
      unidad: '',
      horaInicio: horario?.horaInicio || '',
      horaFin: horario?.horaFin || '',
    });
    setReservaMsg('');
  };

  const handleCrearReserva = async (e) => {
    e.preventDefault();
    if (!reservaData.unidad.trim()) {
      setReservaMsg('Indica la unidad a nombre de la que se registra la reserva.');
      return;
    }
    if (!reservaData.horaInicio || !reservaData.horaFin) {
      setReservaMsg('Indica la hora de inicio y de fin.');
      return;
    }
    if (reservaData.horaFin <= reservaData.horaInicio) {
      setReservaMsg('El horario de fin debe ser posterior al de inicio.');
      return;
    }
    setReservaLoading(true);
    setReservaMsg('');
    try {
      await reservasService.crearReserva(activeBuilding.id, {
        areaId,
        unidadId: reservaData.unidad,
        fecha,
        horaInicio: reservaData.horaInicio,
        horaFin: reservaData.horaFin,
      });
      setReservaMsg('✓ Reserva registrada correctamente.');
      cargarDisponibilidad();
      cargarReservas();
      setTimeout(() => {
        setModalReserva(null);
        setReservaData(RESERVA_INICIAL);
        setReservaMsg('');
      }, 1000);
    } catch (err) {
      setReservaMsg(err.message || 'Este horario ya no está disponible.');
    } finally {
      setReservaLoading(false);
    }
  };

  // HU-05: Modificar reserva
  const abrirEditar = (reserva) => {
    setModalEditar(reserva);
    setEditarData({
      fecha: reserva.fecha || HOY,
      horaInicio: reserva.horaInicio || '',
      horaFin: reserva.horaFin || '',
    });
    setEditarMsg('');
  };

  const handleEditarReserva = async (e) => {
    e.preventDefault();
    if (editarData.horaFin <= editarData.horaInicio) {
      setEditarMsg('El horario de fin debe ser posterior al de inicio.');
      return;
    }
    setEditarLoading(true);
    setEditarMsg('');
    try {
      await reservasService.actualizarReserva(activeBuilding.id, modalEditar.id, editarData);
      setEditarMsg('✓ Reserva actualizada correctamente.');
      cargarDisponibilidad();
      cargarReservas();
      setTimeout(() => {
        setModalEditar(null);
        setEditarMsg('');
      }, 1000);
    } catch (err) {
      setEditarMsg(err.message || 'El nuevo horario ya está ocupado. La reserva original no fue modificada.');
    } finally {
      setEditarLoading(false);
    }
  };

  // HU-05: Cancelar reserva
  const handleCancelarReserva = async (reserva) => {
    if (!window.confirm(`¿Cancelar la reserva de ${reserva.unidad} del ${reserva.fecha}?`)) return;
    try {
      await reservasService.cancelarReserva(activeBuilding.id, reserva.id);
      cargarDisponibilidad();
      cargarReservas();
    } catch (err) {
      alert(err.message || 'No se pudo cancelar la reserva.');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Reservas de Áreas Comunes</h1>
          <p>{activeBuilding?.name || activeBuilding?.nombre || '—'} · <Link to="/common-areas/espacios">Configurar áreas y cocheras →</Link></p>
        </div>
      </div>

      {/* HU-03: Calendario de disponibilidad */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="form-row">
          <div style={{ flex: 1 }}>
            <label className="form-label">Área común</label>
            <select className="form-input" value={areaId} onChange={e => setAreaId(e.target.value)}>
              {areas.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
            </select>
            {areasError && (
              <p style={{ color: '#dc2626', marginTop: '0.4rem', fontSize: 14 }}>{areasError}</p>
            )}
          </div>
          <div style={{ flex: 1 }}>
            <label className="form-label">Fecha</label>
            <input
              className="form-input"
              type="date"
              value={fecha}
              onChange={e => setFecha(e.target.value)}
            />
          </div>
        </div>

        <div className="calendar-grid" style={{ marginTop: '1rem' }}>
          {loadingDisponibilidad ? (
            <p className="text-muted">Cargando disponibilidad...</p>
          ) : horarios.length === 0 ? (
            <p className="text-muted">No hay horarios disponibles para esta fecha.</p>
          ) : (
            horarios.map((h, i) => (
              <div
                key={i}
                className={`cal-day ${h.estado === 'libre' ? 'libre' : 'ocupado'}`}
                style={h.estado === 'libre' ? { cursor: 'pointer' } : undefined}
                onClick={() => h.estado === 'libre' && abrirNuevaReserva(h)}
                title={h.estado === 'libre' ? 'Reservar este horario' : 'Horario ocupado'}
              >
                {h.horario}
              </div>
            ))
          )}
        </div>
        <div className="cal-legend">
          <div className="cal-legend-item">
            <div className="cal-legend-dot" style={{ background: '#a5d6a7', border: '1px solid #a5d6a7' }} />
            Libre
          </div>
          <div className="cal-legend-item">
            <div className="cal-legend-dot" style={{ background: '#f48fb1', border: '1px solid #f48fb1' }} />
            Ocupado
          </div>
        </div>
        <div className="modal-actions" style={{ justifyContent: 'flex-start', marginTop: '0.75rem' }}>
          <button className="btn btn-primary btn-sm" onClick={() => abrirNuevaReserva(null)}>
            + Nueva reserva
          </button>
        </div>
      </div>

      {/* HU-06: Listado de reservas */}
      <div className="page-header" style={{ marginBottom: '0.5rem' }}>
        <div className="page-header-left">
          <h1 style={{ fontSize: 18 }}>Reservas registradas</h1>
        </div>
      </div>

      <div className="form-row" style={{ marginBottom: '1rem' }}>
        <select className="form-input" value={filtroArea} onChange={e => setFiltroArea(e.target.value)}>
          <option value="">Todas las áreas</option>
          {areas.map(a => <option key={a.id} value={a.id}>{a.nombre}</option>)}
        </select>
        <select className="form-input" value={filtroEstado} onChange={e => setFiltroEstado(e.target.value)}>
          <option value="">Todos los estados</option>
          <option value="activa">Activa</option>
          <option value="completada">Completada</option>
          <option value="cancelada">Cancelada</option>
        </select>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Área</th>
              <th>Unidad</th>
              <th>Fecha</th>
              <th>Horario</th>
              <th>Estado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {loadingReservas ? (
              <tr><td colSpan={6} className="no-data">Cargando reservas...</td></tr>
            ) : reservas.length === 0 ? (
              <tr><td colSpan={6} className="no-data">No hay reservas registradas para este edificio.</td></tr>
            ) : (
              reservas.map((r) => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 500 }}>{r.area}</td>
                  <td>{r.unidad}</td>
                  <td>{r.fecha}</td>
                  <td>{r.horaInicio} – {r.horaFin}</td>
                  <td>
                    <span className={`badge ${BADGE_ESTADO[r.estado] || 'badge-gray'}`}>
                      {r.estado}
                    </span>
                  </td>
                  <td>
                    {r.estado === 'activa' && (
                      <>
                        <button className="btn btn-ghost btn-sm" onClick={() => abrirEditar(r)}>
                          Modificar
                        </button>
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ color: '#dc2626' }}
                          onClick={() => handleCancelarReserva(r)}
                        >
                          Cancelar
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal — Registrar reserva (HU-04) */}
      {modalReserva && (
        <div className="modal-overlay" onClick={() => setModalReserva(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2>Nueva reserva</h2>
            <p className="text-muted">
              {areas.find(a => a.id === areaId)?.nombre || '—'} · {fecha}
            </p>
            <form onSubmit={handleCrearReserva} style={{ marginTop: '1rem' }}>
              <label className="form-label">Unidad</label>
              <input
                className="form-input"
                type="text"
                value={reservaData.unidad}
                onChange={e => setReservaData(p => ({ ...p, unidad: e.target.value }))}
                placeholder="Ej: Apto 201"
                required
              />
              <div className="form-row" style={{ marginTop: '0.75rem' }}>
                <div style={{ flex: 1 }}>
                  <label className="form-label">Hora inicio</label>
                  <input
                    className="form-input"
                    type="time"
                    value={reservaData.horaInicio}
                    onChange={e => setReservaData(p => ({ ...p, horaInicio: e.target.value }))}
                    required
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="form-label">Hora fin</label>
                  <input
                    className="form-input"
                    type="time"
                    value={reservaData.horaFin}
                    onChange={e => setReservaData(p => ({ ...p, horaFin: e.target.value }))}
                    required
                  />
                </div>
              </div>
              {reservaMsg && (
                <p style={{ color: reservaMsg.startsWith('✓') ? '#16a34a' : '#dc2626', marginTop: '0.5rem' }}>
                  {reservaMsg}
                </p>
              )}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalReserva(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={reservaLoading}>
                  {reservaLoading ? 'Registrando...' : 'Confirmar reserva'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal — Modificar reserva (HU-05) */}
      {modalEditar && (
        <div className="modal-overlay" onClick={() => setModalEditar(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2>Modificar reserva</h2>
            <p className="text-muted">{modalEditar.area} · {modalEditar.unidad}</p>
            <form onSubmit={handleEditarReserva} style={{ marginTop: '1rem' }}>
              <label className="form-label">Fecha</label>
              <input
                className="form-input"
                type="date"
                value={editarData.fecha}
                onChange={e => setEditarData(p => ({ ...p, fecha: e.target.value }))}
                required
              />
              <div className="form-row" style={{ marginTop: '0.75rem' }}>
                <div style={{ flex: 1 }}>
                  <label className="form-label">Hora inicio</label>
                  <input
                    className="form-input"
                    type="time"
                    value={editarData.horaInicio}
                    onChange={e => setEditarData(p => ({ ...p, horaInicio: e.target.value }))}
                    required
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="form-label">Hora fin</label>
                  <input
                    className="form-input"
                    type="time"
                    value={editarData.horaFin}
                    onChange={e => setEditarData(p => ({ ...p, horaFin: e.target.value }))}
                    required
                  />
                </div>
              </div>
              {editarMsg && (
                <p style={{ color: editarMsg.startsWith('✓') ? '#16a34a' : '#dc2626', marginTop: '0.5rem' }}>
                  {editarMsg}
                </p>
              )}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalEditar(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={editarLoading}>
                  {editarLoading ? 'Guardando...' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
