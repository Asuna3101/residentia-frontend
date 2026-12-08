// hooks/useBuilding.js — Acceso al edificio activo seleccionado
import { useContext } from 'react';
import { BuildingContext } from '../context/BuildingContext';

export function useBuilding() {
  const context = useContext(BuildingContext);
  if (!context) throw new Error('useBuilding debe usarse dentro de <BuildingProvider>');
  return context;
}
