import React, { useState } from 'react';
import { useForm } from 'react-hook-form';

export const CreateTransferModal = ({ isOpen, accounts, onClose, onCreate, darkMode = false }) => {
  const { register, handleSubmit, formState: { errors }, reset, watch } = useForm();
  const [loading, setLoading] = useState(false);
  
  const fromAccount = watch('fromAccount');
  const transferDestination = watch('transferDestination', 'own'); // 'own' o 'third'

  const dm = darkMode;

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = {
        fromAccount: data.fromAccount,
        toAccount: transferDestination === 'own' ? data.toAccountOwn : data.toAccountThird,
        amount: parseFloat(data.amount),
      };
      await onCreate(payload);
      reset();
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const fromAccountObj = accounts.find(a => a._id === fromAccount);
  const getStyle = (lightVar, darkVar) => (dm ? `var(${darkVar})` : `var(${lightVar})`);

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 px-3 sm:px-4">
      <div 
        className="rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] flex flex-col overflow-hidden transition-colors duration-300" 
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
              <h2 className="text-2xl font-bold tracking-tight mb-1">Nueva Transferencia</h2>
              <p className="text-sm opacity-90">Envía dinero de forma rápida y segura</p>
            </div>
            <button onClick={onClose} className="p-1 hover:bg-white/20 rounded-full transition-colors">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
              </svg>
            </button>
          </div>
        </div>

        {/* FORM */}
        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-6 overflow-y-auto flex-1">
          
          {/* CUENTA ORIGEN */}
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
              Desde la cuenta *
            </label>
            <select
              {...register('fromAccount', { required: 'Selecciona la cuenta origen' })}
              className="w-full px-4 py-3 rounded-xl focus:outline-none border-2 transition-all font-medium"
              style={{ 
                backgroundColor: getStyle('--color-background', '--color-dark-background'), 
                color: getStyle('--color-text-primary', '--color-dark-text-primary'), 
                borderColor: errors.fromAccount ? '#EF4444' : getStyle('--color-border', '--color-dark-border') 
              }}
            >
              <option value="">Selecciona tu cuenta...</option>
              {accounts.map(account => (
                <option key={account._id} value={account._id}>
                  {account.type === 'AHORRO' ? 'Ahorro' : 'Monetaria'} - {account.accountNumber} ({account.currency === 'USD' ? '$' : 'Q'} {account.balance?.toLocaleString('es-ES', { minimumFractionDigits: 2 })})
                </option>
              ))}
            </select>
            {errors.fromAccount && <p className="text-xs mt-1 font-bold text-red-500">{errors.fromAccount.message}</p>}
          </div>

          {/* DESTINO TABS */}
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
              Tipo de destino
            </label>
            <div className="flex rounded-lg overflow-hidden border" style={{ borderColor: getStyle('--color-border', '--color-dark-border') }}>
              <label className={`flex-1 text-center py-2 text-sm font-bold cursor-pointer transition-colors ${transferDestination === 'own' ? 'bg-blue-500/10 text-blue-600' : 'hover:bg-black/5'}`} style={{ color: transferDestination === 'own' ? getStyle('--color-primary', '--color-dark-primary') : getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
                <input type="radio" value="own" {...register('transferDestination')} className="hidden" />
                Cuentas Propias
              </label>
              <label className={`flex-1 text-center py-2 text-sm font-bold cursor-pointer transition-colors ${transferDestination === 'third' ? 'bg-blue-500/10 text-blue-600' : 'hover:bg-black/5'}`} style={{ color: transferDestination === 'third' ? getStyle('--color-primary', '--color-dark-primary') : getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
                <input type="radio" value="third" {...register('transferDestination')} className="hidden" />
                A Terceros
              </label>
            </div>
          </div>

          {/* CUENTA DESTINO */}
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
              Para la cuenta *
            </label>
            {transferDestination === 'own' ? (
              <select
                {...register('toAccountOwn', { required: transferDestination === 'own' ? 'Selecciona la cuenta destino' : false })}
                className="w-full px-4 py-3 rounded-xl focus:outline-none border-2 transition-all font-medium"
                style={{ 
                  backgroundColor: getStyle('--color-background', '--color-dark-background'), 
                  color: getStyle('--color-text-primary', '--color-dark-text-primary'), 
                  borderColor: errors.toAccountOwn ? '#EF4444' : getStyle('--color-border', '--color-dark-border') 
                }}
              >
                <option value="">Selecciona tu otra cuenta...</option>
                {accounts.filter(a => a._id !== fromAccount).map(account => (
                  <option key={account._id} value={account._id}>
                    {account.type === 'AHORRO' ? 'Ahorro' : 'Monetaria'} - {account.accountNumber}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Ej. 1002300405"
                {...register('toAccountThird', { required: transferDestination === 'third' ? 'Ingresa la cuenta destino' : false })}
                className="w-full px-4 py-3 rounded-xl focus:outline-none border-2 transition-all font-mono tracking-widest text-lg"
                style={{ 
                  backgroundColor: getStyle('--color-background', '--color-dark-background'), 
                  color: getStyle('--color-text-primary', '--color-dark-text-primary'), 
                  borderColor: errors.toAccountThird ? '#EF4444' : getStyle('--color-border', '--color-dark-border') 
                }}
              />
            )}
            {(errors.toAccountOwn || errors.toAccountThird) && <p className="text-xs mt-1 font-bold text-red-500">{errors.toAccountOwn?.message || errors.toAccountThird?.message}</p>}
          </div>

          {/* MONTO */}
          <div>
            <label className="block text-sm font-bold mb-2" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
              Monto a transferir *
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-xl opacity-50">
                {fromAccountObj ? (fromAccountObj.currency === 'USD' ? '$' : 'Q') : 'Q'}
              </span>
              <input
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register('amount', { 
                  required: 'El monto es requerido',
                  min: { value: 0.01, message: 'El monto debe ser mayor a 0' }
                })}
                className="w-full pl-10 pr-4 py-3 rounded-xl focus:outline-none border-2 transition-all font-bold text-2xl"
                style={{ 
                  backgroundColor: getStyle('--color-background', '--color-dark-background'), 
                  color: getStyle('--color-text-primary', '--color-dark-text-primary'), 
                  borderColor: errors.amount ? '#EF4444' : getStyle('--color-border', '--color-dark-border') 
                }}
              />
            </div>
            {errors.amount && <p className="text-xs mt-1 font-bold text-red-500">{errors.amount.message}</p>}
          </div>

          {/* BOTONES */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-6 border-t" style={{ borderTopColor: getStyle('--color-border', '--color-dark-border') }}>
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-3 rounded-xl transition font-bold border-2"
              style={{ 
                backgroundColor: 'transparent', 
                color: getStyle('--color-text-secondary', '--color-dark-text-secondary'), 
                borderColor: getStyle('--color-border', '--color-dark-border') 
              }}
            >
              Cancelar
            </button>

            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto px-8 py-3 rounded-xl text-white font-bold transition shadow-lg hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
              style={{
                background: `linear-gradient(135deg, ${getStyle('--color-primary', '--color-dark-primary')} 0%, ${getStyle('--color-secondary', '--color-dark-secondary')} 100%)`,
              }}
            >
              {loading ? (
                <span>Procesando...</span>
              ) : (
                <>
                  <span>Transferir</span>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                  </svg>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
