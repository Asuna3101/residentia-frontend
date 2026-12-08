// src/pages/common-areas/EspaciosPage.js
// Módulo 6 — Áreas Comunes y Reservas (Fase 1) / Mauricio Linares
// HU-01: Registrar y configurar áreas comunes
// HU-02: Gestionar cocheras y su asignación a unidades
import React, { useEffect, useState } from 'react';
import { useBuilding } from '../../hooks/useBuilding';
import { useNavigate, Link } from 'react-router-dom';
import reservasService from '../../services/reservasService';

const TIPOS_AREA = ['SUM', 'Gimnasio', 'Terraza', 'Piscina', 'Sala de reuniones', 'Otro'];
const TIPOS_COCHERA = ['Simple', 'Doble', 'Visitas'];

const AREA_INICIAL = { nombre: '', tipo: 'SUM', aforo: '', franjaInicio: '08:00', franjaFin: '22:00' };
const COCHERA_INICIAL = { codigo: '', tipo: 'Simple' };

export default function EspaciosPage() {
  const { activeBuilding } = useBuilding();
  const navigate = useNavigate();

  const [tab, setTab] = useState('areas'); // 'areas' | 'cocheras'

  const [areas, setAreas] = useState([]);
  const [cocheras, setCocheras] = useState([]);
  const [loading, setLoading] = useState(false);

  const [modalArea, setModalArea] = useState(false);
  const [areaData, setAreaData] = useState(AREA_INICIAL);
  const [areaMsg, setAreaMsg] = useState('');
  const [areaLoading, setAreaLoading] = useState(false);

  const [modalCochera, setModalCochera] = useState(false);
  const [cocheraData, setCocheraData] = useState(COCHERA_INICIAL);
  const [cocheraMsg, setCocheraMsg] = useState('');
  const [cocheraLoading, setCocheraLoading] = useState(false);

  const [modalAsignar, setModalAsignar] = useState(null); // cochera seleccionada
  const [unidadAsignar, setUnidadAsignar] = useState('');
  const [asignarMsg, setAsignarMsg] = useState('');
  const [asignarLoading, setAsignarLoading] = useState(false);

  const cargar = (bId) => {
    setLoading(true);
    Promise.all([
      reservasService.getAreas(bId),
      reservasService.getCocheras(bId),
    ]).then(([a, c]) => {
      setAreas(a);
      setCocheras(c);
    }).finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!activeBuilding) return;
    cargar(activeBuilding.id);
  }, [activeBuilding]);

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

  // HU-01: Registrar área común
  const handleCrearArea = async (e) => {
    e.preventDefault();
    if (!areaData.nombre.trim()) {
      setAreaMsg('El nombre del área es obligatorio.');
      return;
    }
    if (!areaData.aforo || Number(areaData.aforo) <= 0) {
      setAreaMsg('El aforo debe ser mayor que cero.');
      return;
    }
    if (areaData.franjaFin <= areaData.franjaInicio) {
      setAreaMsg('La hora de fin de la franja debe ser posterior a la de inicio.');
      return;
    }
    setAreaLoading(true);
    setAreaMsg('');
    try {
      await reservasService.crearArea(activeBuilding.id, {
        ...areaData,
        aforo: Number(areaData.aforo),
      });
      setAreaMsg('✓ Área común registrada correctamente.');
      cargar(activeBuilding.id);
      setTimeout(() => {
        setModalArea(false);
        setAreaData(AREA_INICIAL);
        setAreaMsg('');
      }, 1000);
    } catch (err) {
      setAreaMsg(err.message || 'No se pudo registrar el área común.');
    } finally {
      setAreaLoading(false);
    }
  };

  // HU-01: Activar / inactivar área común
  const handleToggleArea = async (area) => {
    const nuevoEstado = area.estado === 'activa' ? 'inactiva' : 'activa';
    try {
      await reservasService.actualizarArea(activeBuilding.id, area.id, { estado: nuevoEstado });
      cargar(activeBuilding.id);
    } catch (err) {
      alert(err.message || 'No se pudo actualizar el estado del área.');
    }
  };

  // HU-02: Registrar plaza de cochera
  const handleCrearCochera = async (e) => {
    e.preventDefault();
    if (!cocheraData.codigo.trim()) {
      setCocheraMsg('El código de la plaza es obligatorio.');
      return;
    }
    setCocheraLoading(true);
    setCocheraMsg('');
    try {
      await reservasService.crearCochera(activeBuilding.id, cocheraData);
      setCocheraMsg('✓ Plaza de cochera registrada correctamente.');
      cargar(activeBuilding.id);
      setTimeout(() => {
        setModalCochera(false);
        setCocheraData(COCHERA_INICIAL);
        setCocheraMsg('');
      }, 1000);
    } catch (err) {
      setCocheraMsg(err.message || 'No se pudo registrar la plaza de cochera.');
    } finally {
      setCocheraLoading(false);
    }
  };

  // HU-02: Asignar cochera a unidad
  const handleAsignarCochera = async (e) => {
    e.preventDefault();
    if (!unidadAsignar.trim()) {
      setAsignarMsg('Indica la unidad a la que se asignará la plaza.');
      return;
    }
    setAsignarLoading(true);
    setAsignarMsg('');
    try {
      await reservasService.asignarCochera(activeBuilding.id, modalAsignar.id, unidadAsignar);
      setAsignarMsg('✓ Plaza asignada correctamente.');
      cargar(activeBuilding.id);
      setTimeout(() => {
        setModalAsignar(null);
        setUnidadAsignar('');
        setAsignarMsg('');
      }, 1000);
    } catch (err) {
      setAsignarMsg(err.message || 'Esta cochera ya está asignada a otra unidad.');
    } finally {
      setAsignarLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Áreas Comunes y Cocheras</h1>
          <p>Configuración de espacios reservables · <Link to="/common-areas/reservas">Ir a reservas →</Link></p>
        </div>
        <div className="page-header-actions">
          {tab === 'areas' ? (
            <button className="btn btn-primary btn-sm" onClick={() => setModalArea(true)}>
              + Nueva área común
            </button>
          ) : (
            <button className="btn btn-primary btn-sm" onClick={() => setModalCochera(true)}>
              + Nueva cochera
            </button>
          )}
        </div>
      </div>

      <div className="service-tabs" style={{ marginBottom: '1rem' }}>
        <button
          className={`service-tab${tab === 'areas' ? ' active' : ''}`}
          onClick={() => setTab('areas')}
        >Áreas comunes</button>
        <button
          className={`service-tab${tab === 'cocheras' ? ' active' : ''}`}
          onClick={() => setTab('cocheras')}
        >Cocheras</button>
      </div>

      {tab === 'areas' ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Tipo</th>
                <th>Aforo</th>
                <th>Franja horaria</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="no-data">Cargando áreas comunes...</td></tr>
              ) : areas.length === 0 ? (
                <tr><td colSpan={6} className="no-data">No hay áreas comunes registradas para este edificio.</td></tr>
              ) : (
                areas.map((a) => (
                  <tr key={a.id}>
                    <td style={{ fontWeight: 500 }}>{a.nombre}</td>
                    <td>{a.tipo}</td>
                    <td>{a.aforo}</td>
                    <td>{a.franjaInicio} – {a.franjaFin}</td>
                    <td>
                      <span className={`badge ${a.estado === 'activa' ? 'badge-green' : 'badge-gray'}`}>
                        {a.estado === 'activa' ? 'Activa' : 'Inactiva'}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-ghost btn-sm" onClick={() => handleToggleArea(a)}>
                        {a.estado === 'activa' ? 'Inactivar' : 'Activar'}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Código</th>
                <th>Tipo</th>
                <th>Estado</th>
                <th>Unidad asignada</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={5} className="no-data">Cargando cocheras...</td></tr>
              ) : cocheras.length === 0 ? (
                <tr><td colSpan={5} className="no-data">No hay plazas de cochera registradas para este edificio.</td></tr>
              ) : (
                cocheras.map((c) => (
                  <tr key={c.id}>
                    <td style={{ fontWeight: 500 }}>{c.codigo}</td>
                    <td>{c.tipo}</td>
                    <td>
                      <span className={`badge ${c.estado === 'disponible' ? 'badge-green' : 'badge-blue'}`}>
                        {c.estado === 'disponible' ? 'Disponible' : 'Asignada'}
                      </span>
                    </td>
                    <td>{c.unidad || '—'}</td>
                    <td>
                      {c.estado === 'disponible' && (
                        <button
                          className="btn btn-ghost btn-sm"
                          onClick={() => { setModalAsignar(c); setUnidadAsignar(''); setAsignarMsg(''); }}
                        >
                          Asignar
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal — Registrar área común (HU-01) */}
      {modalArea && (
        <div className="modal-overlay" onClick={() => setModalArea(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2>Nueva área común</h2>
            <form onSubmit={handleCrearArea} style={{ marginTop: '1rem' }}>
              <label className="form-label">Nombre</label>
              <input
                className="form-input"
                type="text"
                value={areaData.nombre}
                onChange={e => setAreaData(p => ({ ...p, nombre: e.target.value }))}
                placeholder="Ej: SUM"
                required
              />
              <label className="form-label" style={{ marginTop: '0.75rem' }}>Tipo</label>
              <select
                className="form-input"
                value={areaData.tipo}
                onChange={e => setAreaData(p => ({ ...p, tipo: e.target.value }))}
              >
                {TIPOS_AREA.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              <label className="form-label" style={{ marginTop: '0.75rem' }}>Aforo (personas)</label>
              <input
                className="form-input"
                type="number"
                min="1"
                value={areaData.aforo}
                onChange={e => setAreaData(p => ({ ...p, aforo: e.target.value }))}
                placeholder="Ej: 40"
                required
              />
              <div className="form-row" style={{ marginTop: '0.75rem' }}>
                <div style={{ flex: 1 }}>
                  <label className="form-label">Franja — inicio</label>
                  <input
                    className="form-input"
                    type="time"
                    value={areaData.franjaInicio}
                    onChange={e => setAreaData(p => ({ ...p, franjaInicio: e.target.value }))}
                    required
                  />
                </div>
                <div style={{ flex: 1 }}>
                  <label className="form-label">Franja — fin</label>
                  <input
                    className="form-input"
                    type="time"
                    value={areaData.franjaFin}
                    onChange={e => setAreaData(p => ({ ...p, franjaFin: e.target.value }))}
                    required
                  />
                </div>
              </div>
              {areaMsg && (
                <p style={{ color: areaMsg.startsWith('✓') ? '#16a34a' : '#dc2626', marginTop: '0.5rem' }}>
                  {areaMsg}
                </p>
              )}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalArea(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={areaLoading}>
                  {areaLoading ? 'Registrando...' : 'Registrar área'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal — Registrar cochera (HU-02) */}
      {modalCochera && (
        <div className="modal-overlay" onClick={() => setModalCochera(false)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2>Nueva plaza de cochera</h2>
            <form onSubmit={handleCrearCochera} style={{ marginTop: '1rem' }}>
              <label className="form-label">Código</label>
              <input
                className="form-input"
                type="text"
                value={cocheraData.codigo}
                onChange={e => setCocheraData(p => ({ ...p, codigo: e.target.value }))}
                placeholder="Ej: C-14"
                required
              />
              <label className="form-label" style={{ marginTop: '0.75rem' }}>Tipo</label>
              <select
                className="form-input"
                value={cocheraData.tipo}
                onChange={e => setCocheraData(p => ({ ...p, tipo: e.target.value }))}
              >
                {TIPOS_COCHERA.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              {cocheraMsg && (
                <p style={{ color: cocheraMsg.startsWith('✓') ? '#16a34a' : '#dc2626', marginTop: '0.5rem' }}>
                  {cocheraMsg}
                </p>
              )}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalCochera(false)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={cocheraLoading}>
                  {cocheraLoading ? 'Registrando...' : 'Registrar cochera'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal — Asignar cochera a unidad (HU-02) */}
      {modalAsignar && (
        <div className="modal-overlay" onClick={() => setModalAsignar(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <h2>Asignar plaza {modalAsignar.codigo}</h2>
            <form onSubmit={handleAsignarCochera} style={{ marginTop: '1rem' }}>
              <label className="form-label">Unidad</label>
              <input
                className="form-input"
                type="text"
                value={unidadAsignar}
                onChange={e => setUnidadAsignar(e.target.value)}
                placeholder="Ej: Apto 305"
                required
              />
              {asignarMsg && (
                <p style={{ color: asignarMsg.startsWith('✓') ? '#16a34a' : '#dc2626', marginTop: '0.5rem' }}>
                  {asignarMsg}
                </p>
              )}
              <div className="modal-actions">
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => setModalAsignar(null)}>
                  Cancelar
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={asignarLoading}>
                  {asignarLoading ? 'Asignando...' : 'Asignar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
