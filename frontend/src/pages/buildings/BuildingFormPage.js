// pages/buildings/BuildingFormPage.js — Módulo 2: Crear / editar edificio (HU-09/HU-11)
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import buildingService from '../../services/buildingService';

const EMPTY_FORM = {
  nombre: '',
  direccion: '',
  distrito: '',
  ciudad: 'Lima',
  ruc: '',
  contactName: '',
  contactPhone: '',
};

export default function BuildingFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);
  const [form, setForm] = useState(EMPTY_FORM);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isEditing) return;
    buildingService.getById(id).then(b => {
      setForm({
        nombre: b.nombre || '',
        direccion: b.direccion || '',
        distrito: b.distrito || '',
        ciudad: b.ciudad || 'Lima',
        ruc: b.ruc || '',
        contactName: b.contact_name || '',
        contactPhone: b.contact_phone || '',
      });
    }).catch(() => {});
  }, [id, isEditing]);

  const handleChange = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.ruc && !/^\d{11}$/.test(form.ruc)) {
      setError('El RUC debe tener 11 dígitos numéricos');
      return;
    }

    setLoading(true);
    try {
      if (isEditing) await buildingService.update(id, form);
      else await buildingService.create(form);
      navigate('/buildings');
    } catch (err) {
      setError(err.message || 'No se pudo guardar el edificio');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="building-form-page" style={{ maxWidth: 480, margin: '0 auto', padding: 24 }}>
      <h1>{isEditing ? 'Editar edificio' : 'Nuevo edificio'}</h1>
      <form onSubmit={handleSubmit}>
        {error && <div className="error-msg" data-testid="error-message">{error}</div>}

        <div className="form-group">
          <label>Nombre *</label>
          <input value={form.nombre} onChange={handleChange('nombre')} placeholder="Nombre del edificio" required />
        </div>
        <div className="form-group">
          <label>Dirección *</label>
          <input value={form.direccion} onChange={handleChange('direccion')} placeholder="Dirección" required />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Distrito *</label>
            <input value={form.distrito} onChange={handleChange('distrito')} placeholder="Distrito" required />
          </div>
          <div className="form-group">
            <label>Ciudad</label>
            <input value={form.ciudad} onChange={handleChange('ciudad')} placeholder="Ciudad" />
          </div>
        </div>
        <div className="form-group">
          <label>RUC (opcional)</label>
          <input value={form.ruc} onChange={handleChange('ruc')} placeholder="11 dígitos" maxLength={11} />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label>Nombre de contacto</label>
            <input value={form.contactName} onChange={handleChange('contactName')} placeholder="Nombre de contacto" />
          </div>
          <div className="form-group">
            <label>Teléfono de contacto</label>
            <input value={form.contactPhone} onChange={handleChange('contactPhone')} placeholder="Teléfono" />
          </div>
        </div>
        <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
          {loading ? 'Guardando...' : (isEditing ? 'Guardar cambios' : 'Crear edificio')}
        </button>
      </form>
    </div>
  );
}
