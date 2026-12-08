import React, { useEffect, useState } from 'react';
import { useBuilding } from '../../hooks/useBuilding';
import { useNavigate } from 'react-router-dom';
import commonAreasService from '../../services/commonAreasService';

export default function AreasPage() {
  const { activeBuilding } = useBuilding();
  const [areas, setAreas] = useState([]);
  const [days, setDays] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [activeArea, setActiveArea] = useState('SUM');
  const navigate = useNavigate();

  useEffect(() => {
    if (!activeBuilding) return;
    commonAreasService.getAreas(activeBuilding.id)
      .then((data) => {
        const values = Array.isArray(data) ? data : [];
        setAreas(values);
        setActiveArea((prev) => (values.length > 0 && !values.includes(prev) ? values[0] : prev));
      });
  }, [activeBuilding]);

  useEffect(() => {
    if (!activeBuilding || !activeArea) return;
    setLoading(true);
    Promise.all([
      commonAreasService.getWeekAvailability(activeBuilding.id, activeArea),
      commonAreasService.getReservations(activeBuilding.id, activeArea),
    ]).then(([availability, reservationList]) => {
      setDays(Array.isArray(availability) ? availability : []);
      setReservations(Array.isArray(reservationList) ? reservationList : []);
    }).finally(() => setLoading(false));
  }, [activeBuilding, activeArea]);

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

  const weekRange = 'del 19 al 25 de Mayo';

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Áreas Comunes</h1>
          <p>{activeArea} · Disponibilidad semana {weekRange}</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary btn-sm">+ Nueva reserva</button>
        </div>
      </div>

      <div className="area-tabs">
        {areas.map(a => (
          <button
            key={a}
            className={`area-tab${activeArea === a ? ' active' : ''}`}
            onClick={() => setActiveArea(a)}
          >
            {a}
          </button>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 20 }}>
        <div className="calendar-grid">
          {days.map(d => (
            <div key={d.label} className={`cal-day ${d.status}`}>
              {d.label}
            </div>
          ))}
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
          <div className="cal-legend-item">
            <div className="cal-legend-dot" style={{ background: '#ffe082', border: '1px solid #ffe082' }} />
            Reservado
          </div>
        </div>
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
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="no-data">Cargando reservas...</td></tr>
            ) : reservations.length === 0 ? (
              <tr><td colSpan={5} className="no-data">No hay reservas para el area seleccionada.</td></tr>
            ) : (
              reservations.map((r, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{r.area}</td>
                  <td>{r.unidad}</td>
                  <td>{r.fecha}</td>
                  <td>{r.horario}</td>
                  <td><span className={`badge ${r.badge}`}>{r.estado}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
