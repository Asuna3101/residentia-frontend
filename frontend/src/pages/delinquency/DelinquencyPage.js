import React, { useEffect, useState, useCallback } from 'react';
import { useBuilding } from '../../hooks/useBuilding';
import { useNavigate } from 'react-router-dom';
import delinquencyService from '../../services/delinquencyService';

const BADGE = {
  'Crítico':  'badge-red',
  'Moderado': 'badge-orange',
  'Reciente': 'badge-gray',
};

export default function DelinquencyPage() {
  const { activeBuilding } = useBuilding();
  const navigate = useNavigate();

  const [records, setRecords] = useState([]);
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sort, setSort] = useState('diasAtraso');
  const [selected, setSelected] = useState(new Set());
  const [sending, setSending] = useState(false);
  const [sendMsg, setSendMsg] = useState('');

  const load = useCallback(() => {
    if (!activeBuilding) { setLoading(false); return; }
    setLoading(true);
    setError('');
    Promise.all([
      delinquencyService.getAll(activeBuilding.id, sort),
      delinquencyService.getReport(activeBuilding.id),
    ])
      .then(([recordsData, reportData]) => {
        setRecords(Array.isArray(recordsData) ? recordsData : []);
        setReport(reportData);
      })
      .catch(() => setError('No se pudo cargar la información de morosidad. Intenta nuevamente.'))
      .finally(() => setLoading(false));
  }, [activeBuilding, sort]);

  useEffect(() => { load(); }, [load]);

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

  const pendientes = records.filter(r => r.estado === 'pendiente');

  const toggleSelected = (unidad) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(unidad)) next.delete(unidad); else next.add(unidad);
      return next;
    });
  };

  const toggleSelectAll = () => {
    setSelected(prev => prev.size === pendientes.length
      ? new Set()
      : new Set(pendientes.map(r => r.unidad)));
  };

  const handleSendReminders = async () => {
    if (selected.size === 0 || sending) return;
    setSending(true);
    setSendMsg('');
    try {
      const result = await delinquencyService.sendAlert(activeBuilding.id, Array.from(selected));
      setSendMsg(`✓ Enviados: ${result.enviados?.length || 0} · Sin correo: ${result.sinCorreo?.length || 0} · Fallidos: ${result.fallidos?.length || 0}`);
      setSelected(new Set());
    } catch {
      setSendMsg('No se pudieron enviar los recordatorios. Intenta nuevamente.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Gestión de Morosidad</h1>
          <p>
            {report ? `${report.totalMorosos} unidades morosas · S/ ${report.montoTotal.toLocaleString('es-PE')} adeudado` : '—'}
          </p>
        </div>
        <div className="page-header-actions">
          <select className="scope-select" value={sort} onChange={e => setSort(e.target.value)}>
            <option value="diasAtraso">Ordenar por antigüedad</option>
            <option value="monto">Ordenar por monto</option>
          </select>
          <button
            className="btn btn-primary btn-sm"
            disabled={selected.size === 0 || sending}
            onClick={handleSendReminders}
          >
            {sending ? 'Enviando...' : `✉ Enviar recordatorios (${selected.size})`}
          </button>
        </div>
      </div>

      {sendMsg && <p className="text-muted">{sendMsg}</p>}

      {report && (
        <div className="stats-row" style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
          {['Crítico', 'Moderado', 'Reciente'].map(c => (
            <div key={c} className="card" style={{ padding: '0.75rem 1rem' }}>
              <span className={`badge ${BADGE[c]}`}>{c}</span>
              <div style={{ fontWeight: 600, marginTop: '0.25rem' }}>{report.porClasificacion?.[c] || 0}</div>
            </div>
          ))}
        </div>
      )}

      {loading ? (
        <p className="text-muted">Cargando...</p>
      ) : error ? (
        <p className="text-muted">{error}</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    checked={pendientes.length > 0 && selected.size === pendientes.length}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th>Depto</th>
                <th>Residente</th>
                <th>Monto</th>
                <th>Periodo</th>
                <th>Días atraso</th>
                <th>Clasificación</th>
              </tr>
            </thead>
            <tbody>
              {records.length === 0 ? (
                <tr><td colSpan={7} className="no-data">No hay unidades con deudas vencidas.</td></tr>
              ) : records.map((r) => (
                <tr key={r.id}>
                  <td>
                    {r.estado === 'pendiente' && (
                      <input
                        type="checkbox"
                        checked={selected.has(r.unidad)}
                        onChange={() => toggleSelected(r.unidad)}
                      />
                    )}
                  </td>
                  <td style={{ fontWeight: 500 }}>{r.unidad}</td>
                  <td>{r.residente}</td>
                  <td>S/ {Number(r.monto).toLocaleString('es-PE')}</td>
                  <td>{r.periodo}</td>
                  <td>{r.diasAtraso} días</td>
                  <td>
                    {r.clasificacion
                      ? <span className={`badge ${BADGE[r.clasificacion] || 'badge-gray'}`}>{r.clasificacion}</span>
                      : <span className="text-muted">—</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
