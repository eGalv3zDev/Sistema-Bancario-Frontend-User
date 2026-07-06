import React, { useState, useEffect } from 'react';
import { getCards } from '../../../shared/api/admin';
import { useDarkMode, usePaginatedList } from '../../../shared/hooks';
import { LoadingSpinner, EmptyState } from '../../../shared/components';
import { getPrimaryTextStyle, getSecondaryTextStyle } from '../../../shared/utils/styleHelpers';
import { CardDetailModal } from './CardDetailModal';

export const Cards = () => {
  const dm = useDarkMode();
  const { items: cards, loading, loadItems } = usePaginatedList(getCards, 100);
  
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedCard, setSelectedCard] = useState(null);

  useEffect(() => {
    loadItems();
  }, [loadItems]);

  const formatCardNumber = (num = '') => {
    const s = String(num).replace(/\s/g, '');
    return s.replace(/(.{4})/g, '$1 ').trim();
  };

  const formatDate = (date) => {
    if (!date) return 'MM/YY';
    const d = new Date(date);
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = String(d.getFullYear()).slice(-2);
    return `${month}/${year}`;
  };

  const getCardGradient = (type) => {
    switch (type) {
      case 'VISA': return 'from-blue-800 to-blue-500';
      case 'MASTERCARD': return 'from-red-600 to-orange-500';
      case 'AMEX': return 'from-green-700 to-emerald-400';
      case 'DINERS': return 'from-purple-800 to-fuchsia-600';
      default: return 'from-gray-800 to-gray-500';
    }
  };

  return (
    <div className="p-4 md:p-6 transition-colors duration-300 min-h-[calc(100vh-4rem)]">
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold" style={getPrimaryTextStyle(dm)}>Mis Tarjetas</h1>
        <p className="text-sm mt-1" style={getSecondaryTextStyle(dm)}>Gestiona tus tarjetas de crédito y débito</p>
      </div>

      {/* TARJETAS */}
      {loading ? (
        <LoadingSpinner message="Cargando tus tarjetas..." asTable={false} />
      ) : cards.length === 0 ? (
        <EmptyState message="No tienes tarjetas activas en este momento." asTable={false} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
          {cards.map((card) => (
            <div 
              key={card._id}
              onClick={() => {
                setSelectedCard(card);
                setShowDetailModal(true);
              }}
              className={`rounded-2xl p-6 h-48 flex flex-col justify-between shadow-xl cursor-pointer transition-transform hover:-translate-y-2 relative overflow-hidden bg-gradient-to-br ${getCardGradient(card.cardType)} text-white`}
            >
              {/* Chip / Type */}
              <div className="flex justify-between items-start z-10">
                <div className="w-12 h-8 bg-yellow-400/80 rounded-md flex items-center justify-center overflow-hidden">
                  <div className="w-full h-[1px] bg-yellow-600/50" />
                  <div className="w-[1px] h-full bg-yellow-600/50 absolute" />
                  <div className="w-8 h-4 border border-yellow-600/50 absolute rounded-sm" />
                </div>
                <span className="font-bold tracking-widest italic text-lg opacity-90">{card.cardType}</span>
              </div>

              {/* Number */}
              <div className="z-10 mt-4">
                <p className="font-mono text-xl tracking-[0.15em] drop-shadow-md">
                  {formatCardNumber(card.cardNumbers)}
                </p>
              </div>

              {/* Footer */}
              <div className="flex justify-between items-end z-10">
                <div>
                  <p className="text-[10px] uppercase opacity-70 mb-0.5 tracking-wider">Card Holder</p>
                  <p className="font-semibold tracking-wide uppercase text-sm truncate max-w-[150px]">
                    {card.ownerCard}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase opacity-70 mb-0.5 tracking-wider text-right">Expires</p>
                  <p className="font-mono text-sm tracking-widest">{formatDate(card.expirationDate)}</p>
                </div>
              </div>

              {/* Background Decoration */}
              <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-white/10 rounded-full blur-2xl" />
              <div className="absolute -left-10 -top-10 w-32 h-32 bg-black/10 rounded-full blur-xl" />
              
              {!card.isActive && (
                <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px] flex items-center justify-center z-20">
                  <span className="px-3 py-1 bg-red-600 text-white font-bold text-xs rounded-full uppercase tracking-widest shadow-lg transform -rotate-12 border-2 border-white/20">
                    Inactiva
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {selectedCard && (
        <CardDetailModal
          isOpen={showDetailModal}
          card={selectedCard}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedCard(null);
          }}
          darkMode={dm}
        />
      )}
    </div>
  );
};