import React, { useState } from 'react';
import { getPrimaryTextStyle, getSecondaryTextStyle } from '../../../shared/utils/styleHelpers';

const LockIcon = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
  </svg>
);

export const CardDetailModal = ({ isOpen, card, onClose, darkMode = false }) => {
  const [showCVV, setShowCVV] = useState(false);
  const dm = darkMode;

  if (!isOpen || !card) return null;

  const formatCardNumber = (num = '') => {
    const s = String(num).replace(/\s/g, '');
    return s.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiry = (date) =>
    new Date(date).toLocaleDateString('es-GT', { month: '2-digit', year: '2-digit' });

  const getStyle = (lightVar, darkVar) => (dm ? `var(${darkVar})` : `var(${lightVar})`);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 px-4">
      <div
        className="w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden rounded-2xl transition-colors duration-300"
        style={{
          backgroundColor: dm ? 'var(--color-dark-surface)' : 'var(--color-surface)',
          border: `1px solid ${dm ? 'var(--color-dark-border)' : 'var(--color-border)'}`,
          boxShadow: '0 24px 64px rgba(0,0,0,0.25)',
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
              <h2 className="text-2xl font-bold tracking-tight mb-1">Detalle de Tarjeta</h2>
              <p className="text-sm opacity-90">Información completa de tu tarjeta</p>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        {/* CONTENIDO */}
        <div className="flex flex-col flex-1 overflow-hidden">
          <div className="flex-1 overflow-y-auto px-5 py-5 space-y-5">

            {/* ── TARJETA VISUAL ── */}
            <div
              className="rounded-2xl p-5 relative overflow-hidden"
              style={{
                background: '#0A2540',
                aspectRatio: '1.586 / 1',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              {/* Círculos decorativos */}
              <div className="absolute -top-14 -right-14 w-52 h-52 rounded-full" style={{ background: 'rgba(93,173,226,0.10)' }} />
              <div className="absolute -bottom-20 -left-10 w-44 h-44 rounded-full" style={{ background: 'rgba(93,173,226,0.06)' }} />

              {/* Top */}
              <div className="flex items-start justify-between relative z-10">
                <div>
                  <p className="text-[11px] font-semibold tracking-[0.06em] uppercase text-white/90">Veraff Bank</p>
                  <p className="text-[9px] text-white/40 tracking-[0.05em] mt-0.5">Tarjeta de {card.cardCategory === 'CREDITO' ? 'Crédito' : 'Débito'}</p>
                </div>
                {/* Chip EMV */}
                <div
                  className="w-9 h-7 rounded-md flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg,#d4a843,#f0c96a,#c8992e)' }}
                >
                  <div
                    className="w-5 h-[14px] rounded-sm grid gap-[2px] p-[2px]"
                    style={{ border: '1.5px solid rgba(0,0,0,0.2)', gridTemplateRows: '1fr 1fr 1fr' }}
                  >
                    {[0,1,2].map(i => (
                      <div key={i} className="rounded-sm" style={{ background: 'rgba(0,0,0,0.2)' }} />
                    ))}
                  </div>
                </div>
              </div>

              {/* Número */}
              <p
                className="text-base relative z-10"
                style={{ fontFamily: "'Space Mono', monospace", letterSpacing: '0.22em', color: 'rgba(255,255,255,0.92)' }}
              >
                {formatCardNumber(card.cardNumbers)}
              </p>

              {/* Bottom */}
              <div className="flex items-end justify-between relative z-10">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.1em] text-white/40 mb-1">Propietario</p>
                  <p className="text-[12px] font-semibold uppercase text-white/90">{card.ownerCard}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-[0.1em] text-white/40 mb-1">Expira</p>
                  <p className="text-[12px] font-semibold text-white/90">{formatExpiry(card.expirationDate)}</p>
                </div>
              </div>
            </div>

            {/* ── NÚMERO + CVV ── */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="rounded-xl p-4 border" style={{ backgroundColor: dm ? 'var(--color-dark-background)' : 'var(--color-background)', borderColor: dm ? 'var(--color-dark-border)' : 'var(--color-border)' }}>
                <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>Número</p>
                <p className="text-sm font-mono font-bold tracking-widest">{formatCardNumber(card.cardNumbers)}</p>
              </div>
              <div className="rounded-xl p-4 border relative" style={{ backgroundColor: dm ? 'var(--color-dark-background)' : 'var(--color-background)', borderColor: dm ? 'var(--color-dark-border)' : 'var(--color-border)' }}>
                <p className="text-xs font-semibold uppercase tracking-wider mb-1" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>CVV</p>
                <div className="flex justify-between items-center">
                  <p className="text-lg font-mono font-bold tracking-widest">{showCVV ? card.securityCode : '***'}</p>
                  <button
                    type="button"
                    onClick={() => setShowCVV(!showCVV)}
                    className="opacity-60 hover:opacity-100 transition-opacity"
                    style={{ color: dm ? '#A9CCE3' : '#5D6D7E' }}
                  >
                    {showCVV ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                        <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>
            
            <div className="pt-4 border-t" style={{ borderTopColor: getStyle('--color-border', '--color-dark-border') }}>
              <p className="text-sm mb-2" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
                <span className="font-bold">Franquicia:</span> <span className="uppercase">{card.cardType || 'N/A'}</span>
              </p>
              <p className="text-sm mb-2" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
                <span className="font-bold">Categoría:</span> {card.cardCategory === 'CREDITO' ? 'Crédito' : 'Débito'}
              </p>
              <p className="text-sm mb-2 flex items-center gap-2" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
                <span className="font-bold">Estado:</span>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${card.isActive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                  {card.isActive ? 'ACTIVA' : 'INACTIVA'}
                </span>
                {card.isFrozen && (
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-700">
                    CONGELADA
                  </span>
                )}
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};