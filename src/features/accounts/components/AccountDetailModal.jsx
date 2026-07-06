import React from 'react';
import { getPrimaryTextStyle, getSecondaryTextStyle } from '../../../shared/utils/styleHelpers';

export const AccountDetailModal = ({ isOpen, account, onClose, darkMode = false }) => {
  const dm = darkMode;

  if (!isOpen || !account) return null;

  // Helper para variables dinámicas
  const getStyle = (lightVar, darkVar) => (dm ? `var(${darkVar})` : `var(${lightVar})`);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 px-3 sm:px-4">
      <div
        className="rounded-2xl shadow-2xl w-full max-w-lg flex flex-col overflow-hidden transition-colors duration-300"
        style={{
          backgroundColor: getStyle('--color-surface', '--color-dark-surface'),
          border: `1px solid ${getStyle('--color-border', '--color-dark-border')}`,
          color: getStyle('--color-text-primary', '--color-dark-text-primary')
        }}
      >

        {/* HEADER */}
        <div
          className="p-6 text-white"
          style={{
            background: `linear-gradient(135deg, ${getStyle('--color-primary', '--color-dark-primary')} 0%, ${getStyle('--color-secondary', '--color-dark-secondary')} 100%)`,
          }}
        >
          <div className="flex justify-between items-start">
            <div>
              <h2 className="text-2xl font-bold tracking-tight mb-1">Detalle de Cuenta</h2>
              <p className="text-sm opacity-90">Información completa de tu cuenta</p>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        {/* CONTENT */}
        <div className="p-6 space-y-6">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ backgroundColor: dm ? 'rgba(93,173,226,0.15)' : 'rgba(31,78,121,0.1)' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: getStyle('--color-primary', '--color-dark-primary') }}>
                <rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/>
              </svg>
            </div>
            <div>
              <p className="text-sm font-bold uppercase tracking-wider" style={getSecondaryTextStyle(dm)}>Tipo de Cuenta</p>
              <p className="text-lg font-bold" style={getPrimaryTextStyle(dm)}>{account.type === 'AHORRO' ? 'Cuenta de Ahorro' : 'Cuenta Monetaria'}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl p-4 border" style={{ 
              backgroundColor: getStyle('--color-background', '--color-dark-background'), 
              borderColor: getStyle('--color-border', '--color-dark-border') 
            }}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>Número de Cuenta</p>
              <p className="text-xl font-mono font-bold tracking-widest">{account.accountNumber.match(/.{1,4}/g)?.join(' ')}</p>
            </div>

            <div className="rounded-xl p-4 border" style={{ 
              backgroundColor: getStyle('--color-background', '--color-dark-background'), 
              borderColor: getStyle('--color-border', '--color-dark-border') 
            }}>
              <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>Saldo Disponible</p>
              <p className="text-2xl font-black" style={{ color: getStyle('--color-primary', '--color-dark-primary') }}>
                {account.currency === 'USD' ? '$' : 'Q'} {account.balance?.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <div className="pt-4 border-t" style={{ borderTopColor: getStyle('--color-border', '--color-dark-border') }}>
            <p className="text-sm mb-2" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
              <span className="font-bold">Propietario:</span> {account.user?.name || 'Cliente'}
            </p>
            <p className="text-sm mb-2" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
              <span className="font-bold">Moneda:</span> {account.currency === 'USD' ? 'Dólares Americanos (USD)' : 'Quetzales (GTQ)'}
            </p>
            <p className="text-sm mb-2" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
              <span className="font-bold">Estado:</span> 
              <span className={`ml-2 px-2 py-0.5 rounded text-xs font-bold ${account.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {account.isActive ? 'ACTIVA' : 'INACTIVA'}
              </span>
            </p>
          </div>
          
        </div>
      </div>
    </div>
  );
};