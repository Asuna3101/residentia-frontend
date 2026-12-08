import React, { useEffect, useState } from 'react';
import { useBuilding } from '../../hooks/useBuilding';
import { useNavigate } from 'react-router-dom';
import financialService from '../../services/financialService';
import buildingService from '../../services/buildingService';
import RecibosPage from './RecibosPage';
import FondoPage from './FondoPage';

const TABS = [
  { key: 'consumos',      label: '🔌 Servicios Públicos' },
  { key: 'mantenimiento', label: '🧰 Mantenimientos'      },
  { key: 'recibos',       label: '🧾 Recibos e Ingresos'  },
  { key: 'fondo',         label: '🏦 Fondo de Reserva'    },
];

const currentPeriod = () => new Date().toISOString().slice(0, 7);

export default function FinancialPage() {
  const { activeBuilding } = useBuilding();
  const [tab, setTab] = useState('consumos');
  const navigate = useNavigate();

  if (!activeBuilding) {
    return (
      <div>
        <p className="text-muted">
          Selecciona un edificio desde{' '}
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/buildings')}>
            Mis Edificios
          </button>{' '}
          para ver el módulo financiero.
        </p>
      </div>
    );
  }

  return (
    <div>
      <div className="service-tabs" style={{ marginBottom: '1.5rem' }}>
        {TABS.map(t => (
          <button
            key={t.key}
            className={`service-tab${tab === t.key ? ' active' : ''}`}
            onClick={() => setTab(t.key)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'consumos' && <ConsumosTab building={activeBuilding} />}
      {tab === 'mantenimiento' && <MantenimientoTab building={activeBuilding} />}
      {tab === 'recibos' && <RecibosPage />}
      {tab === 'fondo' && <FondoPage />}
    </div>
  );
}

function ConsumosTab({ building }) {
  const [service, setService] = useState('agua');
  const [scope, setScope] = useState('individual');
  const [units, setUnits] = useState([]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null); // null = crear, objeto = editar
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ unitId: '', periodo: currentPeriod(), lecturaAnterior: '', lecturaActual: '', motivoCorreccion: '' });
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    financialService.getConsumptions(building.id, { servicio: service, alcance: scope })
      .then(data => setRows(Array.isArray(data.records) ? data.records : []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, [building, service, scope]);
  useEffect(() => {
    buildingService.getUnits(building.id).then(setUnits).catch(() => setUnits([]));
  }, [building]);

  const openCreate = () => {
    setEditing(null);
    setForm({ unitId: units[0]?.id || '', periodo: currentPeriod(), lecturaAnterior: '', lecturaActual: '', motivoCorreccion: '' });
    setError('');
    setShowForm(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      unitId: row.unitId || '',
      periodo: row.periodo,
      lecturaAnterior: row.lecturaAnterior,
      lecturaActual: row.lecturaActual,
      motivoCorreccion: '',
    });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      servicio: service,
      alcance: scope,
      periodo: form.periodo,
      unitId: scope === 'individual' ? form.unitId : undefined,
      lecturaAnterior: Number(form.lecturaAnterior),
      lecturaActual: Number(form.lecturaActual),
      motivoCorreccion: form.motivoCorreccion,
    };
    try {
      if (editing) {
        await financialService.updateConsumption(building.id, editing.id, payload);
      } else {
        await financialService.createConsumption(building.id, payload);
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message || 'No se pudo guardar el consumo');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Servicios Públicos</h1>
          <p style={{ textTransform: 'capitalize' }}>Consumo de agua y luz</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary btn-sm" onClick={openCreate}>+ Registrar consumo</button>
        </div>
      </div>

      <div className="service-tabs">
        <button className={`service-tab${service === 'agua' ? ' active' : ''}`} onClick={() => setService('agua')}>💧 Agua</button>
        <button className={`service-tab${service === 'luz' ? ' active' : ''}`} onClick={() => setService('luz')}>⚡ Luz</button>
        <select className="scope-select" value={scope} onChange={e => setScope(e.target.value)}>
          <option value="individual">Individual por depto</option>
          <option value="comun">Áreas comunes</option>
        </select>
      </div>

      {showForm && (
        <div className="card" style={{ margin: '1rem 0' }}>
          <h3>{editing ? 'Editar consumo' : 'Nuevo consumo'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              {scope === 'individual' && (
                <div className="form-group" style={{ minWidth: 160 }}>
                  <label>Departamento</label>
                  <select value={form.unitId} onChange={e => setForm({ ...form, unitId: e.target.value })} required>
                    <option value="" disabled>Selecciona...</option>
                    {units.map(u => <option key={u.id} value={u.id}>{u.numero}</option>)}
                  </select>
                </div>
              )}
              <div className="form-group" style={{ minWidth: 140 }}>
                <label>Periodo</label>
                <input type="month" value={form.periodo} onChange={e => setForm({ ...form, periodo: e.target.value })} required />
              </div>
              <div className="form-group" style={{ minWidth: 140 }}>
                <label>Lectura anterior</label>
                <input type="number" step="0.1" value={form.lecturaAnterior} onChange={e => setForm({ ...form, lecturaAnterior: e.target.value })} required />
              </div>
              <div className="form-group" style={{ minWidth: 140 }}>
                <label>Lectura actual</label>
                <input type="number" step="0.1" value={form.lecturaActual} onChange={e => setForm({ ...form, lecturaActual: e.target.value })} required />
              </div>
            </div>
            {editing && (
              <div className="form-group">
                <label>Motivo de corrección</label>
                <textarea value={form.motivoCorreccion} onChange={e => setForm({ ...form, motivoCorreccion: e.target.value })} required />
              </div>
            )}
            {error && <div className="error-msg">{error}</div>}
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary btn-sm">Guardar</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowForm(false)}>Cancelar</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>{scope === 'individual' ? 'Depto' : 'Periodo'}</th>
              <th>Lectura ant.</th>
              <th>Lectura act.</th>
              <th>Consumo</th>
              <th>Monto</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="no-data">Cargando consumos...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={6} className="no-data">No hay consumos registrados para este periodo.</td></tr>
            ) : (
              rows.map(r => (
                <tr key={r.id}>
                  <td>{scope === 'individual' ? r.depto : r.periodo}</td>
                  <td>{r.lecturaAnterior} {r.unidad}</td>
                  <td>{r.lecturaActual} {r.unidad}</td>
                  <td>{r.consumo} {r.unidad}</td>
                  <td style={{ fontWeight: 500 }}>{r.montoLabel}</td>
                  <td><button className="btn btn-ghost btn-sm" onClick={() => openEdit(r)}>Editar</button></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const CATEGORIAS = ['Reparaciones', 'Limpieza', 'Seguridad', 'Otros'];

function MantenimientoTab({ building }) {
  const [categoria, setCategoria] = useState('Todas');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ fecha: '', categoria: CATEGORIAS[0], concepto: '', monto: '', observacion: '', motivoCorreccion: '' });
  const [error, setError] = useState('');

  const load = () => {
    setLoading(true);
    financialService.getMaintenance(building.id, { categoria: categoria === 'Todas' ? undefined : categoria })
      .then(data => setRows(Array.isArray(data.records) ? data.records : []))
      .catch(() => setRows([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, [building, categoria]);

  const openCreate = () => {
    setEditing(null);
    setForm({ fecha: new Date().toISOString().slice(0, 10), categoria: CATEGORIAS[0], concepto: '', monto: '', observacion: '', motivoCorreccion: '' });
    setError('');
    setShowForm(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      fecha: String(row.fecha).slice(0, 10),
      categoria: row.categoria,
      concepto: row.concepto,
      monto: row.monto,
      observacion: row.observacion || '',
      motivoCorreccion: '',
    });
    setError('');
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const payload = {
      fecha: form.fecha,
      categoria: form.categoria,
      concepto: form.concepto,
      monto: Number(form.monto),
      observacion: form.observacion,
      motivoCorreccion: form.motivoCorreccion,
    };
    try {
      if (editing) {
        await financialService.updateMaintenance(building.id, editing.id, payload);
      } else {
        await financialService.createMaintenance(building.id, payload);
      }
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.message || 'No se pudo guardar el gasto');
    }
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Mantenimientos</h1>
          <p>Gastos de mantenimiento del edificio</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary btn-sm" onClick={openCreate}>+ Nuevo gasto</button>
        </div>
      </div>

      <div className="service-tabs">
        <select className="scope-select" value={categoria} onChange={e => setCategoria(e.target.value)}>
          <option value="Todas">Todas las categorías</option>
          {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>

      {showForm && (
        <div className="card" style={{ margin: '1rem 0' }}>
          <h3>{editing ? 'Editar gasto' : 'Nuevo gasto de mantenimiento'}</h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <div className="form-group" style={{ minWidth: 140 }}>
                <label>Fecha</label>
                <input type="date" value={form.fecha} onChange={e => setForm({ ...form, fecha: e.target.value })} required />
              </div>
              <div className="form-group" style={{ minWidth: 160 }}>
                <label>Categoría</label>
                <select value={form.categoria} onChange={e => setForm({ ...form, categoria: e.target.value })}>
                  {CATEGORIAS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group" style={{ minWidth: 140 }}>
                <label>Monto (S/)</label>
                <input type="number" step="0.01" min="0.01" value={form.monto} onChange={e => setForm({ ...form, monto: e.target.value })} required />
              </div>
            </div>
            <div className="form-group">
              <label>Concepto</label>
              <input type="text" value={form.concepto} onChange={e => setForm({ ...form, concepto: e.target.value })} required />
            </div>
            <div className="form-group">
              <label>Observación</label>
              <textarea value={form.observacion} onChange={e => setForm({ ...form, observacion: e.target.value })} />
            </div>
            {editing && (
              <div className="form-group">
                <label>Motivo de corrección</label>
                <textarea value={form.motivoCorreccion} onChange={e => setForm({ ...form, motivoCorreccion: e.target.value })} required />
              </div>
            )}
            {error && <div className="error-msg">{error}</div>}
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="submit" className="btn btn-primary btn-sm">Guardar</button>
              <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowForm(false)}>Cancelar</button>
            </div>
          </form>
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Categoría</th>
              <th>Concepto</th>
              <th>Monto</th>
              <th>Acción</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="no-data">Cargando gastos...</td></tr>
            ) : rows.length === 0 ? (
              <tr><td colSpan={5} className="no-data">No hay gastos de mantenimiento registrados.</td></tr>
            ) : (
              rows.map(r => (
                <tr key={r.id}>
                  <td>{String(r.fecha).slice(0, 10)}</td>
                  <td>{r.categoria}</td>
                  <td>{r.concepto}</td>
                  <td style={{ fontWeight: 500 }}>{r.montoLabel}</td>
                  <td><button className="btn btn-ghost btn-sm" onClick={() => openEdit(r)}>Editar</button></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
