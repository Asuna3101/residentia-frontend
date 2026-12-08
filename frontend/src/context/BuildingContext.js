// context/BuildingContext.js — Estado global del edificio activo
import React, { createContext, useState } from 'react';

export const BuildingContext = createContext(null);

export function BuildingProvider({ children }) {
  const [activeBuilding, setActiveBuilding] = useState(null);

  return (
    <BuildingContext.Provider value={{ activeBuilding, setActiveBuilding }}>
      {children}
    </BuildingContext.Provider>
  );
}
