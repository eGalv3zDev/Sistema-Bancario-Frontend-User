import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { getAccounts } from '../../../shared/api/admin';
import { useDarkMode, usePaginatedList } from '../../../shared/hooks';
import { LoadingSpinner, EmptyState, ActionButton } from '../../../shared/components';
import { getPrimaryTextStyle, getSecondaryTextStyle } from '../../../shared/utils/styleHelpers';
import { AccountDetailModal } from './AccountDetailModal';

export const Accounts = () => {
  const dm = useDarkMode();
  const { items: accounts, loading, loadItems } = usePaginatedList(getAccounts, 100);
  
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState(null);

  useEffect(() => {
    loadItems('');
  }, [loadItems]);

  const totalBalanceGTQ = accounts.reduce((acc, account) => account.currency !== 'USD' ? acc + account.balance : acc, 0);
  const totalBalanceUSD = accounts.reduce((acc, account) => account.currency === 'USD' ? acc + account.balance : acc, 0);

  return (
    <div className="p-4 md:p-6 transition-colors duration-300 min-h-[calc(100vh-4rem)]">
      
      {/* HEADER DASHBOARD */}
      <div className="mb-8 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-3xl p-6 md:p-10 shadow-lg text-white">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Mis Cuentas</h1>
        <p className="text-blue-100 mb-6">Resumen general de tu portafolio financiero</p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20">
            <p className="text-sm text-blue-100 uppercase tracking-wider font-semibold mb-1">Total Quetzales</p>
            <p className="text-4xl font-bold">Q {totalBalanceGTQ.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</p>
          </div>
          <div className="bg-white/10 backdrop-blur-md rounded-2xl p-5 border border-white/20">
            <p className="text-sm text-blue-100 uppercase tracking-wider font-semibold mb-1">Total Dólares</p>
            <p className="text-4xl font-bold">$ {totalBalanceUSD.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</p>
          </div>
        </div>
      </div>

      <h2 className="text-xl font-bold mb-6" style={getPrimaryTextStyle(dm)}>Tus Cuentas Activas</h2>

      {loading ? (
        <LoadingSpinner message="Cargando tu información financiera..." asTable={false} />
      ) : accounts.length === 0 ? (
        <EmptyState message="No tienes cuentas registradas en este momento." asTable={false} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {accounts.map((account) => {
            const isUSD = account.currency === 'USD';
            return (
              <div 
                key={account._id}
                className="rounded-3xl p-6 transition-all duration-300 hover:-translate-y-1 relative overflow-hidden cursor-pointer"
                onClick={() => {
                  setSelectedAccount(account);
                  setShowDetailModal(true);
                }}
                style={{
                  backgroundColor: dm ? 'var(--color-dark-surface)' : 'var(--color-surface)',
                  border: `1px solid ${dm ? 'var(--color-dark-border)' : 'var(--color-border)'}`,
                  boxShadow: dm ? '0 10px 30px -10px rgba(0,0,0,0.5)' : '0 10px 30px -10px rgba(0,0,0,0.1)'
                }}
              >
                {/* Decoration */}
                <div className="absolute -right-6 -top-6 w-24 h-24 rounded-full opacity-10"
                     style={{ backgroundColor: 'var(--color-primary)' }} />

                <div className="flex justify-between items-start mb-6">
                  <div className="p-3 rounded-2xl" style={{ backgroundColor: dm ? 'rgba(93,173,226,0.15)' : 'rgba(31,78,121,0.1)' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: 'var(--color-primary)' }}>
                      <rect x="2" y="5" width="20" height="14" rx="2" />
                      <line x1="2" y1="10" x2="22" y2="10" />
                    </svg>
                  </div>
                  <span className={`px-3 py-1 text-xs font-bold uppercase tracking-wider rounded-full ${account.type === 'AHORRO' ? 'bg-green-100 text-green-700' : 'bg-blue-100 text-blue-700'}`}>
                    {account.type}
                  </span>
                </div>

                <p className="text-sm tracking-widest font-mono mb-1" style={getSecondaryTextStyle(dm)}>
                  {account.accountNumber.match(/.{1,4}/g)?.join(' ')}
                </p>
                
                <div className="mt-4">
                  <p className="text-xs uppercase tracking-wider font-semibold mb-1" style={getSecondaryTextStyle(dm)}>Saldo Disponible</p>
                  <p className="text-2xl font-bold" style={getPrimaryTextStyle(dm)}>
                    {isUSD ? '$' : 'Q'} {account.balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedAccount && (
        <AccountDetailModal
          isOpen={showDetailModal}
          account={selectedAccount}
          onClose={() => {
            setShowDetailModal(false);
            setSelectedAccount(null);
          }}
          darkMode={dm}
        />
      )}
    </div>
  );
};