import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBuilding } from '../../hooks/useBuilding';
import { useAuth } from '../../hooks/useAuth';
import buildingService from '../../services/buildingService';

export default function BuildingsPage() {
  const [buildings, setBuildings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deactivatingId, setDeactivatingId] = useState(null);
  const { setActiveBuilding } = useBuilding();
  const { user } = useAuth();
  const navigate = useNavigate();

  const loadBuildings = () => {
    setLoading(true);
    buildingService.getAll()
      .then(data => setBuildings(Array.isArray(data) ? data : []))
      .catch(() => setBuildings([]))
      .finally(() => setLoading(false));
  };

  useEffect(loadBuildings, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return buildings;
    return buildings.filter(b => {
      const nombre = (b.nombre || b.name || '').toLowerCase();
      const direccion = (b.direccion || b.address || '').toLowerCase();
      return nombre.includes(term) || direccion.includes(term);
    });
  }, [buildings, search]);

  const handleSelect = async (b) => {
    try {
      await buildingService.selectActive(b.id);
      setActiveBuilding(b);
      navigate('/dashboard');
    } catch (err) {
      window.alert(err.message || 'No se pudo seleccionar el edificio');
    }
  };

  const handleDeactivate = async (b) => {
    if (!window.confirm(`¿Desactivar "${b.nombre || b.name}"? Dejará de aparecer en tu lista operativa.`)) return;
    setDeactivatingId(b.id);
    try {
      await buildingService.deactivate(b.id);
      loadBuildings();
    } catch (err) {
      window.alert(err.message || 'No se pudo desactivar el edificio');
    } finally {
      setDeactivatingId(null);
    }
  };

  const canCreate = user?.rol === 'super_admin';

  return (
    <div>
        <div className="page-header">
          <div className="page-header-left">
            <h1>Mis Edificios</h1>
            <p>{buildings.length} edificio{buildings.length !== 1 ? 's' : ''} bajo administración</p>
          </div>
          {canCreate && (
            <div className="page-header-actions">
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/buildings/new')}>
                + Nuevo edificio
              </button>
            </div>
          )}
        </div>

        <div className="form-group" style={{ maxWidth: 360 }}>
          <input
            type="text"
            placeholder="Buscar por nombre o dirección..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            data-testid="buildings-search"
          />
        </div>

        {loading ? (
          <p className="text-muted">Cargando edificios...</p>
        ) : (
          <div className="buildings-grid">
            {filtered.map(b => (
              <div key={b.id} className="building-card">
                <div className="building-card-header">
                  <span className="building-icon">🏢</span>
                  <div>
                    <h3>{b.nombre || b.name}</h3>
                    <p className="building-meta">
                      {b.distrito || b.district} · {b.total_units ?? b.totalUnits ?? '—'} unidades
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  <button className="btn btn-primary btn-sm" onClick={() => handleSelect(b)}>
                    Seleccionar
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/buildings/${b.id}/edit`)}>
                    Editar
                  </button>
                  <button className="btn btn-outline btn-sm" onClick={() => navigate(`/buildings/${b.id}/import`)}>
                    Importar Excel
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    disabled={deactivatingId === b.id}
                    onClick={() => handleDeactivate(b)}
                  >
                    {deactivatingId === b.id ? 'Desactivando...' : 'Desactivar'}
                  </button>
                </div>
              </div>
            ))}
            {filtered.length === 0 && buildings.length > 0 && (
              <p className="text-muted">Ningún edificio coincide con la búsqueda.</p>
            )}
            {buildings.length === 0 && (
              <p className="text-muted">Aún no tienes edificios registrados.</p>
            )}
          </div>
        )}
    </div>
  );
}
