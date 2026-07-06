import React from 'react';
import { useDarkMode } from '../hooks/useDarkMode';
import { getSecondaryTextStyle } from '../utils/styleHelpers';

/**
 * Componente LoadingSpinner reutilizable
 * @param {string} message - Mensaje a mostrar
 * @param {number} colSpan - Número de columnas (para colspan en tabla)
 * @param {boolean} asTable - Determina si se renderiza como tr/td o como div
 */
export const LoadingSpinner = ({ message = 'Cargando...', colSpan = 6, asTable = true }) => {
  const dm = useDarkMode();
  
  const content = (
    <div className="flex flex-col items-center justify-center gap-3">
      <div className="w-8 h-8 border-4 border-t-transparent border-blue-500 rounded-full animate-spin"></div>
      <span style={getSecondaryTextStyle(dm)}>{message}</span>
    </div>
  );

  if (!asTable) {
    return (
      <div className="w-full py-12 flex justify-center col-span-full">
        {content}
      </div>
    );
  }

  return (
    <tr>
      <td 
        colSpan={colSpan} 
        className="px-6 py-12 md:px-4 md:py-8 text-center"
      >
        {content}
      </td>
    </tr>
  );
};

/**
 * Componente EmptyState reutilizable
 * @param {string} message - Mensaje a mostrar
 * @param {number} colSpan - Número de columnas (para colspan en tabla)
 * @param {boolean} asTable - Determina si se renderiza como tr/td o como div
 */
export const EmptyState = ({ message = 'No hay datos para mostrar.', colSpan = 6, asTable = true }) => {
  const dm = useDarkMode();

  const content = <span style={getSecondaryTextStyle(dm)}>{message}</span>;

  if (!asTable) {
    return (
      <div className="w-full py-12 flex justify-center col-span-full text-center">
        {content}
      </div>
    );
  }

  return (
    <tr>
      <td 
        colSpan={colSpan} 
        className="px-6 py-12 md:px-4 md:py-8 text-center"
      >
        {content}
      </td>
    </tr>
  );
};
