import React, { useState, useEffect } from 'react';
import { usePaginatedList, useDarkMode } from '../../../shared/hooks';
import { getServicePayments, getAccounts, payService } from '../../../shared/api/admin';
import toast from 'react-hot-toast';

const SERVICES = [
  { id: 'EEGSA', name: 'EEGSA', type: 'Energía Eléctrica', icon: '⚡', color: '#F59E0B' },
  { id: 'ENERGUATE', name: 'ENERGUATE', type: 'Energía Eléctrica', icon: '💡', color: '#10B981' },
  { id: 'EMPAGUA', name: 'EMPAGUA', type: 'Servicio de Agua', icon: '💧', color: '#3B82F6' },
  { id: 'TIGO', name: 'TIGO', type: 'Telefonía e Internet', icon: '📱', color: '#1E3A8A' },
  { id: 'CLARO', name: 'CLARO', type: 'Telefonía e Internet', icon: '🌐', color: '#EF4444' },
  { id: 'SAT', name: 'SAT', type: 'Impuestos', icon: '🏛️', color: '#6B7280' }
];

export const Services = () => {
  const dm = useDarkMode();
  const [showModal, setShowModal] = useState(false);
  const [selectedService, setSelectedService] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [formData, setFormData] = useState({
    accountId: '',
    referenceNumber: '',
    amount: ''
  });

  const {
    items: payments,
    loading,
    pagination,
    loadItems,
    nextPage,
    prevPage
  } = usePaginatedList(getServicePayments, 5);

  useEffect(() => {
    loadItems();
    getAccounts(1, 100).then(res => setAccounts(res.data)).catch(console.error);
  }, [loadItems]);

  const handleOpenModal = (service) => {
    setSelectedService(service);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedService(null);
    setFormData({ accountId: '', referenceNumber: '', amount: '' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await payService({
        accountId: formData.accountId,
        serviceProvider: selectedService.id,
        referenceNumber: formData.referenceNumber,
        amount: parseFloat(formData.amount)
      });
      toast.success('Pago de servicio procesado correctamente');
      handleCloseModal();
      loadItems();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al procesar el pago');
    }
  };

  const getStyle = (lightVar, darkVar) => (dm ? `var(${darkVar})` : `var(${lightVar})`);

  return (
    <div className="p-4 md:p-8 transition-colors duration-300" style={{ color: getStyle('--color-text-primary', '--color-dark-text-primary') }}>
      
      {/* HEADER */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight mb-2">Pago de Servicios</h1>
        <p className="text-sm opacity-80" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
          Selecciona el proveedor que deseas pagar
        </p>
      </div>

      {/* PROVIDERS GRID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
        {SERVICES.map(service => (
          <button
            key={service.id}
            onClick={() => handleOpenModal(service)}
            className="flex items-center p-6 rounded-2xl shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-1 text-left"
            style={{ 
              backgroundColor: getStyle('--color-surface', '--color-dark-surface'),
              border: `1px solid ${getStyle('--color-border', '--color-dark-border')}`
            }}
          >
            <div className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl mr-5 shadow-inner" style={{ backgroundColor: `${service.color}15`, color: service.color }}>
              {service.icon}
            </div>
            <div>
              <h3 className="font-bold text-lg mb-0.5">{service.name}</h3>
              <p className="text-xs opacity-70" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>{service.type}</p>
            </div>
          </button>
        ))}
      </div>

      {/* HISTORY SECTION */}
      <div>
        <h2 className="text-xl font-bold mb-6">Historial Reciente</h2>
        <div className="rounded-2xl shadow-sm overflow-hidden" style={{ 
          backgroundColor: getStyle('--color-surface', '--color-dark-surface'),
          border: `1px solid ${getStyle('--color-border', '--color-dark-border')}`
        }}>
          {loading ? (
            <div className="p-8 text-center opacity-60">Cargando pagos...</div>
          ) : payments.length === 0 ? (
            <div className="p-8 text-center opacity-60">Aún no has realizado pagos de servicios.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b" style={{ borderColor: getStyle('--color-border', '--color-dark-border') }}>
                    <th className="p-4 font-semibold" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>Fecha</th>
                    <th className="p-4 font-semibold" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>Proveedor</th>
                    <th className="p-4 font-semibold" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>Referencia</th>
                    <th className="p-4 font-semibold" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>Monto</th>
                    <th className="p-4 font-semibold" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {payments.map((p) => {
                    const serviceInfo = SERVICES.find(s => s.id === p.serviceProvider) || { icon: '📄' };
                    return (
                      <tr key={p._id} className="border-b last:border-0 hover:bg-black/5 dark:hover:bg-white/5 transition-colors" style={{ borderColor: getStyle('--color-border', '--color-dark-border') }}>
                        <td className="p-4">{new Date(p.createdAt).toLocaleDateString()}</td>
                        <td className="p-4 font-bold flex items-center gap-2">
                          <span>{serviceInfo.icon}</span> {p.serviceProvider}
                        </td>
                        <td className="p-4 font-mono text-xs">{p.referenceNumber}</td>
                        <td className="p-4 font-bold">Q {p.amount.toFixed(2)}</td>
                        <td className="p-4">
                          <span className="px-3 py-1 rounded-full text-xs font-bold bg-green-500/10 text-green-600 dark:text-green-400">
                            COMPLETADO
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
        
        {/* SIMPLE PAGINATION */}
        {payments.length > 0 && (
          <div className="flex justify-between items-center mt-4 px-2">
            <button 
              onClick={prevPage} 
              disabled={pagination.currentPage === 1}
              className="text-sm font-bold disabled:opacity-30 hover:underline"
              style={{ color: getStyle('--color-primary', '--color-dark-primary') }}
            >
              &larr; Anteriores
            </button>
            <span className="text-xs font-bold opacity-60">Página {pagination.currentPage} de {pagination.totalPages}</span>
            <button 
              onClick={nextPage} 
              disabled={pagination.currentPage === pagination.totalPages}
              className="text-sm font-bold disabled:opacity-30 hover:underline"
              style={{ color: getStyle('--color-primary', '--color-dark-primary') }}
            >
              Siguientes &rarr;
            </button>
          </div>
        )}
      </div>

      {/* PAYMENT MODAL */}
      {showModal && selectedService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div 
            className="w-full max-w-md rounded-2xl shadow-2xl flex flex-col overflow-hidden transition-all transform scale-100" 
            style={{ 
              backgroundColor: getStyle('--color-surface', '--color-dark-surface'),
              border: `1px solid ${getStyle('--color-border', '--color-dark-border')}`
            }}
          >
            {/* MODAL HEADER */}
            <div className="p-6 text-white relative" style={{ backgroundColor: selectedService.color }}>
              <div className="flex items-center gap-4 mb-2">
                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center text-2xl backdrop-blur-md">
                  {selectedService.icon}
                </div>
                <div>
                  <h3 className="text-xl font-bold leading-tight">Pago a {selectedService.name}</h3>
                  <p className="text-xs opacity-90">{selectedService.type}</p>
                </div>
              </div>
              <button 
                onClick={handleCloseModal} 
                className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/20 transition-colors"
              >
                ✕
              </button>
            </div>
            
            {/* MODAL BODY */}
            <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-5">
              <div>
                <label className="block mb-1.5 text-sm font-bold" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
                  Cuenta a Debitar *
                </label>
                <select
                  required
                  value={formData.accountId}
                  onChange={e => setFormData({...formData, accountId: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border-2 bg-transparent focus:outline-none transition-colors font-medium"
                  style={{ borderColor: getStyle('--color-border', '--color-dark-border') }}
                >
                  <option value="">Selecciona una cuenta...</option>
                  {accounts.map(acc => (
                    <option key={acc._id} value={acc._id}>
                      {acc.type === 'AHORRO' ? 'Ahorro' : 'Monetaria'} - {acc.accountNumber} (Q{acc.balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-1.5 text-sm font-bold" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
                  Número de Referencia / Contrato *
                </label>
                <input
                  type="text"
                  required
                  value={formData.referenceNumber}
                  onChange={e => setFormData({...formData, referenceNumber: e.target.value})}
                  className="w-full px-4 py-3 rounded-xl border-2 bg-transparent focus:outline-none transition-colors font-mono tracking-wider"
                  style={{ borderColor: getStyle('--color-border', '--color-dark-border') }}
                  placeholder="Ej. 12345678"
                />
              </div>

              <div>
                <label className="block mb-1.5 text-sm font-bold" style={{ color: getStyle('--color-text-secondary', '--color-dark-text-secondary') }}>
                  Monto a Pagar (Q) *
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-bold text-xl opacity-50">Q</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0.01"
                    required
                    value={formData.amount}
                    onChange={e => setFormData({...formData, amount: e.target.value})}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border-2 bg-transparent focus:outline-none transition-colors font-bold text-2xl"
                    style={{ borderColor: getStyle('--color-border', '--color-dark-border') }}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 mt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-6 py-3 rounded-xl font-bold border-2 transition-colors"
                  style={{ borderColor: getStyle('--color-border', '--color-dark-border') }}
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-8 py-3 rounded-xl font-bold text-white transition-opacity hover:opacity-90 shadow-lg"
                  style={{ backgroundColor: selectedService.color }}
                >
                  Confirmar Pago
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
