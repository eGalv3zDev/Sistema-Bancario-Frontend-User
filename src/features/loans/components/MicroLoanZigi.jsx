import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { requestMicroLoan, payMicroLoan } from '../../../shared/api/admin';
import { getPrimaryTextStyle, getSecondaryTextStyle } from '../../../shared/utils/styleHelpers';

export const MicroLoanZigi = ({ dm, user, accounts, activeLoan, onUpdate }) => {
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showPayModal, setShowPayModal] = useState(false);

  // Request state
  const [amount, setAmount] = useState(100);
  const [paymentFrequency, setPaymentFrequency] = useState('MENSUAL');
  const [selectedAccount, setSelectedAccount] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Pay state
  const [payAmount, setPayAmount] = useState(activeLoan ? activeLoan.remainingBalance : 0);
  const [payAccount, setPayAccount] = useState('');

  const limit = user?.microLoanLimit || 500;

  useEffect(() => {
    if (accounts && accounts.length > 0 && !selectedAccount) {
      setSelectedAccount(accounts[0]._id);
      setPayAccount(accounts[0]._id);
    }
  }, [accounts, selectedAccount]);

  useEffect(() => {
    if (activeLoan) {
      setPayAmount(activeLoan.remainingBalance);
    }
  }, [activeLoan]);

  const calculateFee = () => {
    let pct = 0.05;
    if (paymentFrequency === 'DIARIO') pct = 0.01;
    if (paymentFrequency === 'SEMANAL') pct = 0.03;
    return Math.round(amount * pct * 100) / 100;
  };

  const handleRequest = async () => {
    if (!selectedAccount) return toast.error('Selecciona una cuenta');
    setIsSubmitting(true);
    try {
      await requestMicroLoan({
        amount,
        paymentFrequency,
        accountId: selectedAccount
      });
      toast.success('Adelanto Veraff desembolsado con éxito!');
      setShowRequestModal(false);
      onUpdate();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al solicitar');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePay = async () => {
    if (!payAccount) return toast.error('Selecciona una cuenta');
    setIsSubmitting(true);
    try {
      await payMicroLoan(activeLoan._id, {
        amount: payAmount,
        fromAccount: payAccount
      });
      toast.success('Abono realizado con éxito');
      setShowPayModal(false);
      onUpdate();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al pagar');
    } finally {
      setIsSubmitting(false);
    }
  };

  const gradientVeraff = 'linear-gradient(135deg, #3B82F6 0%, #1E3A8A 100%)';

  return (
    <div className="mb-8 rounded-2xl overflow-hidden relative shadow-lg" style={{
      background: dm ? 'rgba(30, 41, 59, 0.7)' : '#ffffff',
      border: `1px solid ${dm ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)'}`
    }}>
      <div className="absolute top-0 left-0 w-2 h-full" style={{ background: gradientVeraff }}></div>
      <div className="p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 pl-10">
        
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h2 className="text-2xl font-bold tracking-tight" style={getPrimaryTextStyle(dm)}>Adelantos Veraff</h2>
            <span className="px-2.5 py-1 text-xs font-bold text-white rounded-full bg-gradient-to-r from-sky-500 to-blue-600 shadow-sm">
              NUEVO
            </span>
          </div>
          
          {activeLoan ? (
            <div>
              <p className="text-sm mb-4" style={getSecondaryTextStyle(dm)}>
                Tienes un adelanto activo. Págalo para liberar y aumentar tu límite de crédito.
              </p>
              <div className="flex items-center gap-4 flex-wrap">
                <div className="bg-gradient-to-br from-sky-50 to-blue-50 dark:from-slate-800 dark:to-slate-900 border border-blue-100 dark:border-slate-700 rounded-xl p-4 min-w-[200px]">
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">Pendiente de pago</p>
                  <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                    Q{activeLoan.remainingBalance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                  </p>
                </div>
                <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-700/50 rounded-xl p-4 min-w-[200px]">
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">Total abonado</p>
                  <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">
                    Q{activeLoan.totalPaid.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <p className="text-sm mb-4" style={getSecondaryTextStyle(dm)}>
                Dinero al instante para lo que necesites. Págalo a tiempo y aumenta tu límite hasta Q5,000.
              </p>
              <div className="inline-flex items-center gap-2 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 px-4 py-2 rounded-lg border border-emerald-100 dark:border-emerald-800/30">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <span className="font-semibold">Tu límite actual es Q{limit.toLocaleString('es-ES', { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          )}
        </div>

        <div>
          {activeLoan ? (
            <button
              onClick={() => setShowPayModal(true)}
              className="px-8 py-3.5 rounded-xl text-white font-bold text-sm tracking-wide shadow-lg shadow-blue-500/30 transition-all hover:scale-105 active:scale-95"
              style={{ background: gradientVeraff }}
            >
              Pagar Adelanto
            </button>
          ) : (
            <button
              onClick={() => setShowRequestModal(true)}
              className="px-8 py-3.5 rounded-xl text-white font-bold text-sm tracking-wide shadow-lg shadow-blue-500/30 transition-all hover:scale-105 active:scale-95"
              style={{ background: gradientVeraff }}
            >
              Solicitar Ahora
            </button>
          )}
        </div>
      </div>

      {/* REQUEST MODAL */}
      {showRequestModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 pb-4 relative" style={{ background: gradientVeraff }}>
              <button 
                onClick={() => setShowRequestModal(false)} 
                className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
                title="Cerrar"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
              <div className="text-white mb-2">
                <h3 className="text-xl font-bold pr-8">Solicitar Adelanto Veraff</h3>
              </div>
              <p className="text-white/80 text-sm">Elige cuánto necesitas. El dinero caerá a tu cuenta al instante.</p>
            </div>
            
            <div className="p-6 space-y-6 flex-1 overflow-y-auto">
              
              {/* Slider Monto */}
              <div>
                <label className="block text-sm font-semibold mb-3 text-slate-700 dark:text-slate-300">
                  ¿Cuánto dinero necesitas?
                </label>
                <div className="text-center mb-4">
                  <span className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-500 to-blue-600">
                    Q{amount}
                  </span>
                </div>
                <input 
                  type="range" 
                  min="50" 
                  max={limit} 
                  step="50"
                  value={amount}
                  onChange={(e) => setAmount(Number(e.target.value))}
                  className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
                <div className="flex justify-between mt-2 text-xs text-slate-500 font-medium">
                  <span>Q50</span>
                  <span>Max Q{limit}</span>
                </div>
              </div>

              {/* Frecuencia */}
              <div>
                <label className="block text-sm font-semibold mb-3 text-slate-700 dark:text-slate-300">
                  ¿Cada cuánto pagarás?
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'DIARIO', label: 'Diario', fee: '1%' },
                    { id: 'SEMANAL', label: 'Semanal', fee: '3%' },
                    { id: 'MENSUAL', label: 'Mensual', fee: '5%' },
                  ].map(opt => (
                    <button
                      key={opt.id}
                      onClick={() => setPaymentFrequency(opt.id)}
                      className={`py-3 px-2 flex flex-col items-center justify-center border-2 rounded-xl transition-all ${
                        paymentFrequency === opt.id 
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400' 
                          : 'border-slate-200 dark:border-slate-700 hover:border-blue-300 text-slate-600 dark:text-slate-400'
                      }`}
                    >
                      <span className="font-bold text-sm">{opt.label}</span>
                      <span className="text-[10px] opacity-80 mt-1">Comisión {opt.fee}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Account select */}
              <div>
                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Recibir en cuenta</label>
                {accounts.length === 0 ? (
                  <div className="px-4 py-3 bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800/30 rounded-xl text-sm">
                    No tienes cuentas bancarias activas. Crea una primero.
                  </div>
                ) : (
                  <select
                    value={selectedAccount}
                    onChange={(e) => setSelectedAccount(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
                  >
                    {accounts.map(acc => (
                      <option key={acc._id} value={acc._id}>
                        {acc.accountNumber} - Q{acc.balance.toLocaleString('es-ES', {minimumFractionDigits:2})}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* Summary */}
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl border border-slate-100 dark:border-slate-700">
                <div className="flex justify-between mb-2 text-sm text-slate-600 dark:text-slate-400">
                  <span>Monto solicitado</span>
                  <span className="font-medium">Q{amount.toLocaleString('es-ES')}</span>
                </div>
                <div className="flex justify-between mb-3 text-sm text-slate-600 dark:text-slate-400">
                  <span>Comisión por servicio</span>
                  <span className="font-medium text-blue-500">+ Q{calculateFee().toLocaleString('es-ES')}</span>
                </div>
                <div className="h-px bg-slate-200 dark:bg-slate-700 mb-3 w-full"></div>
                <div className="flex justify-between items-end">
                  <span className="text-sm font-bold text-slate-800 dark:text-white">Total a pagar</span>
                  <span className="text-xl font-black text-slate-900 dark:text-white">Q{(amount + calculateFee()).toLocaleString('es-ES', {minimumFractionDigits: 2})}</span>
                </div>
              </div>
              
              <button
                onClick={handleRequest}
                disabled={isSubmitting || accounts.length === 0}
                className="w-full py-4 rounded-xl text-white font-bold text-lg shadow-lg shadow-blue-500/40 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-70 disabled:hover:scale-100"
                style={{ background: gradientVeraff }}
              >
                {isSubmitting ? 'Procesando...' : '¡Aceptar Adelanto!'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAY MODAL */}
      {showPayModal && activeLoan && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-6 pb-4 bg-slate-800 relative">
              <button 
                onClick={() => setShowPayModal(false)} 
                className="absolute top-4 right-4 text-white/80 hover:text-white transition-colors"
                title="Cerrar"
              >
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
              <div className="text-white mb-2">
                <h3 className="text-xl font-bold pr-8">Pagar Adelanto Veraff</h3>
              </div>
            </div>
            
            <div className="p-6 space-y-5 flex-1 overflow-y-auto">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl text-center border border-blue-100 dark:border-blue-800/30">
                <p className="text-sm text-blue-800 dark:text-blue-300 font-medium mb-1">Deuda Pendiente</p>
                <p className="text-3xl font-black text-blue-600 dark:text-blue-400">
                  Q{activeLoan.remainingBalance.toLocaleString('es-ES', {minimumFractionDigits:2})}
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">¿Cuánto deseas abonar?</label>
                <input 
                  type="number" 
                  max={activeLoan.remainingBalance}
                  value={payAmount}
                  onChange={(e) => setPayAmount(Number(e.target.value))}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white font-bold text-lg"
                />
                <p className="text-xs text-slate-500 mt-1">Si pagas el total, aumentaremos tu límite de crédito.</p>
              </div>

              <div>
                <label className="block text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Cuenta de origen</label>
                {accounts.length === 0 ? (
                  <div className="px-4 py-3 bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400 border border-red-200 dark:border-red-800/30 rounded-xl text-sm">
                    No tienes cuentas con fondos para pagar.
                  </div>
                ) : (
                  <select
                    value={payAccount}
                    onChange={(e) => setPayAccount(e.target.value)}
                    className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all dark:text-white"
                  >
                    {accounts.map(acc => (
                      <option key={acc._id} value={acc._id} disabled={acc.balance < payAmount}>
                        {acc.accountNumber} - Q{acc.balance.toLocaleString('es-ES', {minimumFractionDigits:2})} {acc.balance < payAmount ? '(Insuficiente)' : ''}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <button
                onClick={handlePay}
                disabled={isSubmitting || payAmount <= 0 || payAmount > activeLoan.remainingBalance || accounts.length === 0}
                className="w-full py-4 mt-2 rounded-xl text-white font-bold text-lg shadow-lg shadow-emerald-500/40 bg-emerald-500 hover:bg-emerald-600 active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100"
              >
                {isSubmitting ? 'Procesando...' : `Abonar Q${payAmount.toLocaleString('es-ES')}`}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
