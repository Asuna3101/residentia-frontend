import React, { useState, useRef, useEffect } from 'react';
import chatbotService from '../../services/chatbotService';
import { useBuilding } from '../../hooks/useBuilding';
import { useAuth } from '../../hooks/useAuth';

const SUGGESTIONS = [
  '¿Quiénes tienen cuotas pendientes?',
  'Resumen de morosidad',
  '¿Qué reservas hay en el quincho?',
  '¿Qué dice el reglamento sobre mascotas?',
];

const CATEGORY_LABELS = { reglamento: 'Reglamento', acta: 'Acta', comunicado: 'Comunicado', otro: 'Otro' };
const CATEGORY_BADGES = { reglamento: 'green', acta: 'blue', comunicado: 'yellow', otro: 'gray' };

function historyToMessages(history) {
  const out = [];
  for (const item of history) {
    out.push({ role: 'user', content: item.question });
    out.push({ role: 'bot', content: item.answer, source: item.source, intent: item.intent });
  }
  return out;
}

export default function ChatbotPage() {
  const { activeBuilding } = useBuilding();
  const { user } = useAuth();
  const buildingId = activeBuilding?.id || 'demo';
  const isDemo = !activeBuilding;

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [showAddDoc, setShowAddDoc] = useState(false);
  const [newDoc, setNewDoc] = useState({ title: '', category: 'reglamento', content: '' });
  const [savingDoc, setSavingDoc] = useState(false);

  const bottomRef = useRef();
  const abortRef = useRef(null);

  const greeting = () => ({
    role: 'bot',
    content: `Hola ${user?.nombre || ''} 👋 ¿En qué puedo ayudarte con ${activeBuilding?.name || 'el edificio'}?`,
  });

  useEffect(() => {
    let cancelled = false;

    chatbotService.getHistory(buildingId)
      .then((history) => {
        if (cancelled) return;
        setMessages(history && history.length > 0 ? historyToMessages(history) : [greeting()]);
      })
      .catch(() => { if (!cancelled) setMessages([greeting()]); });

    chatbotService.listDocuments(buildingId)
      .then((docs) => { if (!cancelled) setDocuments(docs || []); })
      .catch(() => {});

    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [buildingId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const doSend = async (text) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: 'user', content: trimmed }]);
    setInput('');
    setLoading(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const data = await chatbotService.sendMessage(trimmed, buildingId, { signal: controller.signal });
      setMessages((prev) => [...prev, {
        role: 'bot',
        content: data?.response || 'Sin respuesta',
        source: data?.source,
        needsReview: data?.needsReview,
        intent: data?.intent,
      }]);
    } catch (err) {
      if (err?.name === 'AbortError') {
        setMessages((prev) => [...prev, { role: 'bot', content: 'Consulta cancelada.' }]);
      } else {
        setMessages((prev) => [...prev, { role: 'bot', content: 'Lo siento, no pude procesar tu consulta en este momento.' }]);
      }
    } finally {
      setLoading(false);
      abortRef.current = null;
    }
  };

  const handleSubmit = (e) => { e.preventDefault(); doSend(input); };
  const handleCancel = () => abortRef.current?.abort();
  const handleSuggestion = (text) => doSend(text);

  const handleAddDocSubmit = async (e) => {
    e.preventDefault();
    if (!newDoc.title.trim() || !newDoc.content.trim() || savingDoc) return;
    setSavingDoc(true);
    try {
      await chatbotService.addDocument(newDoc.title.trim(), newDoc.category, newDoc.content.trim(), buildingId);
      const docs = await chatbotService.listDocuments(buildingId);
      setDocuments(docs || []);
      setNewDoc({ title: '', category: 'reglamento', content: '' });
      setShowAddDoc(false);
    } catch {
      // La lista de fuentes simplemente no se actualiza; el usuario puede reintentar.
    } finally {
      setSavingDoc(false);
    }
  };

  const handleFileRead = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setNewDoc((prev) => ({
        ...prev,
        content: String(reader.result || ''),
        title: prev.title || file.name.replace(/\.(txt|md)$/i, ''),
      }));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>
            Asistente IA
            {isDemo && <span className="chat-demo-badge">Modo demostración</span>}
          </h1>
          <p>Pregunta sobre morosidad, reservas de áreas comunes y documentos del edificio</p>
        </div>
      </div>

      <div className="chat-page-grid" style={{ height: 'calc(100vh - 220px)', minHeight: 420 }}>
        <div className="chat-main card">
          <div className="chat-messages">
            {messages.map((m, i) => (
              <div key={i} className={`chat-msg ${m.role}`}>
                <div className={`chat-bubble${m.needsReview ? ' no-data' : ''}`} style={{ whiteSpace: 'pre-line' }}>
                  {m.content}
                </div>
                {m.source && <div className="chat-source">Fuente: {m.source}</div>}
              </div>
            ))}
            {loading && (
              <div className="chat-msg bot">
                <div className="chat-bubble">
                  <span className="chat-typing-dots"><span /><span /><span /></span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <div className="chat-suggestions">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" className="chat-suggestion-chip" disabled={loading} onClick={() => handleSuggestion(s)}>
                {s}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="chat-input-row">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe tu pregunta..."
              disabled={loading}
            />
            {loading ? (
              <button type="button" className="chat-cancel-btn" onClick={handleCancel} title="Cancelar consulta">✕</button>
            ) : (
              <button type="submit" className="chat-send-btn" disabled={!input.trim()}>➤</button>
            )}
          </form>
        </div>

        <aside className="chat-sources-panel">
          <div className="chat-sources-header">
            <h3>Fuentes</h3>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAddDoc((v) => !v)}>
              {showAddDoc ? '✕' : '+ Agregar'}
            </button>
          </div>

          <div className="chat-sources-list">
            {documents.length === 0 && <div className="chat-source-empty">Sin documentos configurados aún.</div>}
            {documents.map((d) => (
              <div key={d.id} className="chat-source-item">
                <div className="chat-source-item-title">{d.title}</div>
                <span className={`badge badge-${CATEGORY_BADGES[d.category] || 'gray'}`}>
                  {CATEGORY_LABELS[d.category] || d.category}
                </span>
              </div>
            ))}
          </div>

          {showAddDoc && (
            <form className="chat-add-doc-form" onSubmit={handleAddDocSubmit}>
              <input
                placeholder="Título del documento"
                value={newDoc.title}
                onChange={(e) => setNewDoc((p) => ({ ...p, title: e.target.value }))}
              />
              <select value={newDoc.category} onChange={(e) => setNewDoc((p) => ({ ...p, category: e.target.value }))}>
                <option value="reglamento">Reglamento</option>
                <option value="acta">Acta</option>
                <option value="comunicado">Comunicado</option>
                <option value="otro">Otro</option>
              </select>
              <textarea
                placeholder="Pega aquí el contenido, o sube un archivo .txt abajo"
                value={newDoc.content}
                onChange={(e) => setNewDoc((p) => ({ ...p, content: e.target.value }))}
              />
              <input type="file" accept=".txt,.md" onChange={handleFileRead} />
              <div className="form-actions">
                <button type="submit" className="btn btn-primary btn-sm" disabled={savingDoc || !newDoc.title.trim() || !newDoc.content.trim()}>
                  {savingDoc ? 'Guardando...' : 'Guardar'}
                </button>
              </div>
            </form>
          )}
        </aside>
      </div>
    </div>
  );
}
