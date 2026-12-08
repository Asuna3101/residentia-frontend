import React, { useEffect, useState } from 'react';
import { useBuilding } from '../../hooks/useBuilding';
import { useNavigate } from 'react-router-dom';
import dashboardService from '../../services/dashboardService';

const MOCK_SUMMARY = {
  monthlyIncome:  19304,
  monthlyExpense: 3210,
  activeDebts:    8,
  debtAmount:     50261,
  reserveFund:    42800,
  fundStatus:     'Estable',
};

const MOCK_ACTIVITY = [
  { detail: 'Pago recibido — Apto 402',        extra: 'S/ 380 · Mantenimiento', status: 'Pagado',     color: 'badge-green' },
  { detail: 'Consumo agua registrado',          extra: 'Piso 3 · Mayo 2026',     status: 'Registrado', color: 'badge-blue'  },
  { detail: 'Reserva SUM — Apto 201',           extra: 'Sáb 24, 4:00 pm',        status: 'Activa',     color: 'badge-yellow'},
];

export default function DashboardPage() {
  const { activeBuilding } = useBuilding();
  const [summary, setSummary] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!activeBuilding) return;
    dashboardService.getSummary(activeBuilding.id)
      .then(setSummary)
      .catch(() => setSummary(MOCK_SUMMARY));
  }, [activeBuilding]);

  if (!activeBuilding) {
    return (
      <div>
        <p className="text-muted">Selecciona un edificio desde <button className="btn btn-ghost btn-sm" onClick={() => navigate('/buildings')}>Mis Edificios</button> para ver el dashboard.</p>
      </div>
    );
  }

  const s = summary || MOCK_SUMMARY;
  const period = new Date().toLocaleString('es-PE', { month: 'long', year: 'numeric' });

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Dashboard</h1>
          <p style={{ textTransform: 'capitalize' }}>{period} · {activeBuilding.name || activeBuilding.nombre}</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary btn-sm">Generar reporte</button>
        </div>
      </div>

      <div className="stat-cards">
        <div className="stat-card">
          <div className="stat-label">Ingresos del mes</div>
          <div className="stat-value">S/ {s.monthlyIncome?.toLocaleString('es-PE') || '—'}</div>
          <div className="stat-delta up">↑ 12% vs abril</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Egresos del mes</div>
          <div className="stat-value">S/ {s.monthlyExpense?.toLocaleString('es-PE') || '—'}</div>
          <div className="stat-delta down">↑ 5%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Morosos</div>
          <div className="stat-value">{s.activeDebts ?? '—'}</div>
          <div className="stat-delta">S/ {s.debtAmount?.toLocaleString('es-PE') || '—'} adeudado</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Fondo reserva</div>
          <div className="stat-value">S/ {s.reserveFund?.toLocaleString('es-PE') || s.reserveBalance?.toLocaleString('es-PE') || '—'}</div>
          <div className="stat-delta">{s.fundStatus || 'Estable'}</div>
        </div>
      </div>

      <div className="activity-table-wrap">
        <div className="table-title">Actividad reciente</div>
        <table>
          <thead>
            <tr>
              <th>Actividad</th>
              <th>Detalle</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {(s.recentActivity || MOCK_ACTIVITY).map((row, i) => (
              <tr key={i}>
                <td>{row.detail}</td>
                <td className="text-muted">{row.extra}</td>
                <td><span className={`badge ${row.color || 'badge-gray'}`}>{row.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
