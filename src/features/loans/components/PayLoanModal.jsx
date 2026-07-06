import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { payLoan } from '../../../shared/api/admin';
import { getPrimaryTextStyle, getSecondaryTextStyle } from '../../../shared/utils/styleHelpers';

export const PayLoanModal = ({ isOpen, onClose, loan, accounts, dm, onPaymentSuccess }) => {
  const [amount, setAmount] = useState('');
  const [selectedAccount, setSelectedAccount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (loan) {
      // Default to monthly payment or remaining balance if it's less
      const suggestedAmount = Math.min(loan.monthlyPayment, loan.remainingBalance);
      setAmount(suggestedAmount.toString());
    }
  }, [loan]);

  useEffect(() => {
    if (accounts && accounts.length > 0 && !selectedAccount) {
      setSelectedAccount(accounts[0]._id);
    }
  }, [accounts, selectedAccount]);

  if (!isOpen || !loan) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      return toast.error('El monto debe ser mayor a Q0');
    }
    if (Number(amount) > loan.remainingBalance) {
      return toast.error(`El abono no puede superar Q${loan.remainingBalance}`);
    }
    if (!selectedAccount) {
      return toast.error('Debes seleccionar una cuenta origen');
    }

    try {
      setIsSubmitting(true);
      await payLoan(loan._id, {
        amount: Number(amount),
        fromAccount: selectedAccount
      });
      toast.success('¡Abono realizado con éxito!');
      onPaymentSuccess();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al procesar el pago');
    } finally {
      setIsSubmitting(false);
    }
  };

  const gradientVeraff = 'linear-gradient(135deg, #3B82F6 0%, #1E3A8A 100%)';
  const isUSD = loan.currency === 'USD';
  const currencySymbol = isUSD ? '$' : 'Q';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div 
        className="w-full max-w-md rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        style={{
          backgroundColor: dm ? 'var(--color-dark-surface)' : '#ffffff',
          border: `1px solid ${dm ? 'var(--color-dark-border)' : 'var(--color-border)'}`
        }}
      >
        {/* HEADER */}
        <div className="p-6 relative text-white" style={{ background: gradientVeraff }}>
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full bg-black/20 hover:bg-black/40 transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
          
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="5" width="20" height="14" rx="2" />
                <line x1="2" y1="10" x2="22" y2="10" />
              </svg>
            </div>
            <h2 className="text-xl font-bold">Pagar Cuota</h2>
          </div>
          <p className="text-blue-100 text-sm opacity-90">Abonar al préstamo {loan.loanNumber}</p>
        </div>

        {/* BODY */}
        <div className="p-6 overflow-y-auto">
          
          <div className="mb-6 p-4 rounded-2xl" style={{ backgroundColor: dm ? 'rgba(59,130,246,0.1)' : '#EFF6FF' }}>
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium" style={getSecondaryTextStyle(dm)}>Saldo Pendiente</span>
              <span className="font-bold text-lg" style={getPrimaryTextStyle(dm)}>
                {currencySymbol} {loan.remainingBalance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium" style={getSecondaryTextStyle(dm)}>Cuota Mensual</span>
              <span className="font-bold text-lg text-blue-600 dark:text-blue-400">
                {currencySymbol} {loan.monthlyPayment.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Amount */}
            <div className="space-y-2">
              <label className="text-sm font-bold uppercase tracking-wider" style={getSecondaryTextStyle(dm)}>
                Monto a Abonar ({currencySymbol})
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max={loan.remainingBalance}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border text-lg font-bold"
                style={{
                  backgroundColor: dm ? 'rgba(0,0,0,0.2)' : '#F8FAFC',
                  borderColor: dm ? 'rgba(255,255,255,0.1)' : '#E2E8F0',
                  color: dm ? '#F8FAFC' : '#0F172A',
                }}
              />
            </div>

            {/* Account Origin */}
            <div className="space-y-2">
              <label className="text-sm font-bold uppercase tracking-wider" style={getSecondaryTextStyle(dm)}>
                Cuenta Origen
              </label>
              <select
                value={selectedAccount}
                onChange={(e) => setSelectedAccount(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl border"
                style={{
                  backgroundColor: dm ? 'rgba(0,0,0,0.2)' : '#F8FAFC',
                  borderColor: dm ? 'rgba(255,255,255,0.1)' : '#E2E8F0',
                  color: dm ? '#F8FAFC' : '#0F172A',
                }}
              >
                {accounts.map(acc => (
                  <option key={acc._id} value={acc._id} className="text-black">
                    {acc.type} - {acc.accountNumber.slice(-4)} ({currencySymbol} {acc.balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })})
                  </option>
                ))}
              </select>
            </div>

            {/* Action */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full mt-4 py-4 rounded-xl text-white font-bold text-sm tracking-widest uppercase transition-all shadow-lg hover:shadow-blue-500/30 flex justify-center items-center gap-2"
              style={{ 
                background: gradientVeraff,
                opacity: isSubmitting ? 0.7 : 1
              }}
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Procesando...
                </>
              ) : (
                'Confirmar Abono'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
