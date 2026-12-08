// pages/buildings/ImportPage.js — Módulo 2: Importación masiva de unidades desde Excel (HU-10)
import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import buildingService from '../../services/buildingService';

export default function ImportPage() {
  const { id } = useParams();
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleImport = async (e) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const res = await buildingService.importUnits(id, file);
      setResult(res);
    } catch (err) {
      setError(err.message || 'No se pudo importar el archivo');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="import-page" style={{ maxWidth: 480, margin: '0 auto', padding: 24 }}>
      <h1>Importar unidades desde Excel</h1>
      <p className="text-muted">Hasta 80 unidades por archivo · Formato .xlsx</p>
      <form onSubmit={handleImport}>
        {error && <div className="error-msg" data-testid="error-message">{error}</div>}
        <input type="file" accept=".xlsx,.xls" onChange={e => setFile(e.target.files[0])} required />
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Importando...' : 'Importar'}
        </button>
      </form>
      {result && (
        <div style={{ marginTop: 16 }}>
          <p>{result.imported} unidades importadas.</p>
          {result.warning && <p className="error-msg">{result.warning}</p>}
          {result.errors?.length > 0 && (
            <ul>
              {result.errors.map((e, i) => (
                <li key={i}>Fila {e.fila}: {e.errores.join(', ')}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
