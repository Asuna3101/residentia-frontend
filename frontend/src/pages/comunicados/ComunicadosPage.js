import React, { useState } from 'react';
import comunicadosService from '../../services/comunicadosService';
import { useBuilding } from '../../hooks/useBuilding';
import { useNavigate } from 'react-router-dom';

const TONOS = ['Formal', 'Amigable', 'Urgente'];

export default function ComunicadosPage() {
  const { activeBuilding } = useBuilding();
  const navigate = useNavigate();
  const [tema, setTema] = useState('');
  const [tono, setTono] = useState('Formal');
  const [comunicado, setComunicado] = useState(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!tema.trim()) return;
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await comunicadosService.generate(activeBuilding?.id, {
        type: 'aviso_general',
        context: tema,
        tone: tono.toLowerCase(),
      });
      // Back devuelve { comunicado: { content, ... } }
      const generated = res?.comunicado || res;
      setComunicado(generated);
      setPreview(generated?.content || generated?.text || '');
    } catch (err) {
      setError(err.message || 'No se pudo generar el comunicado. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  const handlePublish = async () => {
    if (!comunicado?.id || !preview.trim()) return;
    setPublishing(true);
    setError('');
    try {
      const res = await comunicadosService.publish(comunicado.id, preview);
      setComunicado(res.comunicado);
      setSuccess('Comunicado publicado correctamente. Ya está disponible en Gestión > Publicaciones.');
    } catch {
      setError('No se pudo publicar el comunicado.');
    } finally {
      setPublishing(false);
    }
  };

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

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>Generador de Comunicados con IA</h1>
          <p>Describe el tema y la IA redacta un comunicado formal para el edificio</p>
        </div>
      </div>

      <div className="comunicados-layout">
        <div className="card">
          <form onSubmit={handleGenerate}>
            <div className="form-group">
              <label>¿Sobre qué es el comunicado?</label>
              <textarea
                rows={4}
                value={tema}
                onChange={e => setTema(e.target.value)}
                placeholder="Corte de agua el viernes 23 de 9am a 2pm por mantenimiento de cisterna"
                required
              />
            </div>
            <div className="form-group">
              <label>Tono</label>
              <select value={tono} onChange={e => setTono(e.target.value)}>
                {TONOS.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            {error && <div className="error-msg">{error}</div>}
            <button type="submit" className="btn btn-primary btn-block" disabled={loading || !tema.trim()}>
              {loading ? 'Generando...' : '✨ Generar comunicado'}
            </button>
          </form>
        </div>

        <div className="comunicados-preview">
          {preview ? (
            <>
              <h4>COMUNICADO — {activeBuilding.name || activeBuilding.nombre}</h4>
              <textarea
                className="comunicados-editor"
                value={preview}
                onChange={e => setPreview(e.target.value)}
                aria-label="Contenido del comunicado"
                rows={12}
              />
              {success && <div className="success-msg mt-16">{success}</div>}
              <div style={{ marginTop: 16 }}>
                <button
                  className="btn btn-outline btn-sm"
                  onClick={handlePublish}
                  disabled={publishing || comunicado?.status === 'published'}
                >
                  {comunicado?.status === 'published' ? '✓ Publicado' : publishing ? 'Publicando...' : 'Publicar'}
                </button>
              </div>
            </>
          ) : (
            <p className="text-muted" style={{ textAlign: 'center', paddingTop: 40 }}>
              El comunicado generado aparecerá aquí
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
