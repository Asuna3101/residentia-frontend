// services/chatbotService.js — Módulo 7: Cliente HTTP para chatbot RAG
import api from '../config/api';

const chatbotService = {
  // Back devuelve { response, source, intent, needsReview }
  sendMessage: (message, buildingId, options = {}) =>
    api.post('/chatbot/message', { message }, { headers: { 'x-building-id': buildingId }, ...options }),

  getHistory: (buildingId) =>
    api.get('/chatbot/history', { headers: { 'x-building-id': buildingId } })
      .then(r => r.history),

  listDocuments: (buildingId) =>
    api.get('/chatbot/documents', { headers: { 'x-building-id': buildingId } })
      .then(r => r.documents),

  addDocument: (title, category, content, buildingId) =>
    api.post('/chatbot/documents', { title, category, content }, { headers: { 'x-building-id': buildingId } }),
};

export default chatbotService;
