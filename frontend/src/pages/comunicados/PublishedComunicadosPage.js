import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBuilding } from '../../hooks/useBuilding';
import comunicadosService from '../../services/comunicadosService';

const formatDate = (value) => {
  if (!value) return '—';
  return new Intl.DateTimeFormat('es-PE', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
};

export default function PublishedComunicadosPage() {
  const { activeBuilding } = useBuilding();
  const navigate = useNavigate();
  const [comunicados, setComunicados] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const loadComunicados = useCallback(async () => {
    if (!activeBuilding?.id) return;
    setLoading(true);
    setError('');
    try {
      const items = await comunicadosService.getAll(activeBuilding.id);
      setComunicados((Array.isArray(items) ? items : []).filter(item => item.status === 'published'));
    } catch {
      setError('No se pudieron cargar los comunicados publicados.');
    } finally {
      setLoading(false);
    }
  }, [activeBuilding?.id]);

  useEffect(() => {
    loadComunicados();
  }, [loadComunicados]);

  if (!activeBuilding) {
    return (
      <p className="text-muted">
        Selecciona un edificio desde{' '}
        <button className="btn btn-ghost btn-sm" onClick={() => navigate('/buildings')}>
          Mis Edificios
        </button>.
      </p>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Comunicados publicados</h1>
          <p>Avisos publicados para {activeBuilding.name || activeBuilding.nombre}</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-outline btn-sm" onClick={loadComunicados} disabled={loading}>
            {loading ? 'Actualizando...' : 'Actualizar'}
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/comunicados')}>
            + Crear comunicado
          </button>
        </div>
      </div>

      {error && <div className="error-msg" style={{ marginBottom: 16 }}>{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Comunicado</th>
              <th>Tono</th>
              <th>Publicado</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {loading && comunicados.length === 0 ? (
              <tr><td colSpan={4} className="no-data">Cargando comunicados...</td></tr>
            ) : comunicados.length === 0 ? (
              <tr>
                <td colSpan={4} className="no-data">
                  Aún no hay comunicados publicados para este edificio.
                </td>
              </tr>
            ) : comunicados.map(item => (
              <tr key={item.id}>
                <td className="published-comunicado-content">{item.content}</td>
                <td style={{ textTransform: 'capitalize' }}>{item.tone || '—'}</td>
                <td>{formatDate(item.publishedAt)}</td>
                <td><span className="badge badge-green">Publicado</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
