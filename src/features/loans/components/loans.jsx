import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import {
  getLoans,
  getAccounts,
  createLoan
} from '../../../shared/api/admin';

import { useDarkMode, usePaginatedList } from '../../../shared/hooks';
import { useAuthStore } from '../../auth/authStore';
import {
  Pagination,
  SearchFilter,
  TableHeader,
  ActionButton,
  LoadingSpinner,
  EmptyState
} from '../../../shared/components';
import {
  getSurfaceStyle,
  getPrimaryTextStyle,
  getSecondaryTextStyle
} from '../../../shared/utils/styleHelpers';

import { CreateLoanModal } from './CreateLoanModal';
import { MicroLoanZigi } from './MicroLoanZigi';
import { PayLoanModal } from './PayLoanModal';

export const Loans = () => {
  const dm = useDarkMode();
  const { user } = useAuthStore();
  const {
    items: loans,
    loading,
    pagination,
    loadItems,
    nextPage,
    prevPage,
    resetPage
  } = usePaginatedList(getLoans, 10);

  const [accountsList, setAccountsList] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showPayLoanModal, setShowPayLoanModal] = useState(false);
  const [selectedLoanForPayment, setSelectedLoanForPayment] = useState(null);

  const loadData = async () => {
    try {
      const accountsRes = await getAccounts(1, 100);
      setAccountsList(accountsRes?.data || []);
    } catch (error) {
      console.error('Error al cargar datos:', error);
      setAccountsList([]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadItems();
  }, [pagination.currentPage, loadItems]);

  const handleCreateLoan = async (loanData) => {
    try {
      await createLoan(loanData);
      toast.success('Préstamo creado exitosamente');
      setShowCreateModal(false);
      resetPage();
      await loadItems();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Error al crear préstamo');
    }
  };

  const filteredLoans = loans.filter(loan => {
    return !searchTerm || loan.loanNumber?.toLowerCase().includes(searchTerm.toLowerCase());
  });

  const getUserName = (loanUser) => {
    if (loanUser && typeof loanUser === 'object' && loanUser.name) {
      return loanUser.name;
    }
    return 'Tu Usuario'; // Como es frontend de usuario, el préstamo siempre es suyo
  };

  const columns = [
    { key: 'code', label: 'Código' },
    { key: 'client', label: 'Cliente' },
    { key: 'amount', label: 'Monto', className: 'text-right' },
    { key: 'payment', label: 'Cuota', className: 'text-right' },
    { key: 'status', label: 'Estado' },
    { key: 'date', label: 'Fecha' },
    { key: 'actions', label: 'Acciones', className: 'text-center' }
  ];

  return (
    <div className="p-4 md:p-6 transition-colors duration-300" style={getPrimaryTextStyle(dm)}>
      {/* HEADER */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold" style={getPrimaryTextStyle(dm)}>Mis Préstamos</h1>
          <p className="text-sm mt-1" style={getSecondaryTextStyle(dm)}>Consulta el estado de tus préstamos o solicita uno nuevo</p>
        </div>
        <ActionButton label="+ Solicitar Préstamo" onClick={() => setShowCreateModal(true)} variant="success" />
      </div>

      <MicroLoanZigi 
        dm={dm} 
        user={user} 
        accounts={accountsList} 
        activeLoan={loans.find(l => l.loanType === 'MICRO_ADELANTO' && ['SOLICITADO', 'DESEMBOLSADO', 'AL_DIA', 'EN_MORA'].includes(l.status))}
        onUpdate={loadItems}
      />

      {/* FILTROS */}
      <SearchFilter value={searchTerm} onChange={setSearchTerm} placeholder="Buscar por código de préstamo..." />

      {/* TABLA */}
      <div 
        className="rounded-xl overflow-hidden transition-all duration-300 mb-6"
        style={{
          ...getSurfaceStyle(dm),
          border: `1px solid ${dm ? 'rgba(93,173,226,0.15)' : 'rgba(31,78,121,0.1)'}`,
          boxShadow: dm 
            ? '0 4px 24px rgba(0,0,0,0.15), inset 0 1px 0 rgba(93,173,226,0.1)'
            : '0 4px 24px rgba(0,0,0,0.08), inset 0 1px 0 rgba(59,130,246,0.1)'
        }}
      >
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <TableHeader columns={columns} />
            <tbody>
              {loading ? (
                <LoadingSpinner colSpan={7} message="Cargando préstamos..." />
              ) : filteredLoans.length === 0 ? (
                <EmptyState colSpan={7} message="No hay préstamos registrados." />
              ) : (
                filteredLoans.map((loan, index) => (
                  <tr 
                    key={loan._id} 
                    className="transition-all duration-200 hover:shadow-md"
                    style={{
                      backgroundColor: index % 2 === 0 
                        ? dm ? 'rgba(255,255,255,0.01)' : 'rgba(255,255,255,0.5)'
                        : dm ? 'rgba(31,78,121,0.05)' : 'rgba(59,130,246,0.02)',
                      borderBottom: `1px solid ${dm ? 'rgba(93,173,226,0.1)' : 'rgba(31,78,121,0.08)'}`,
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = dm ? 'rgba(93,173,226,0.1)' : 'rgba(59,130,246,0.06)'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = index % 2 === 0 
                      ? dm ? 'rgba(255,255,255,0.01)' : 'rgba(255,255,255,0.5)'
                      : dm ? 'rgba(31,78,121,0.05)' : 'rgba(59,130,246,0.02)'}
                  >
                    <td className="px-6 py-4 md:px-4 md:py-3 font-medium" style={getPrimaryTextStyle(dm)}>{loan.loanNumber}</td>
                    <td className="px-6 py-4 md:px-4 md:py-3" style={getSecondaryTextStyle(dm)}>{getUserName(loan.user)}</td>
                    <td className="px-6 py-4 md:px-4 md:py-3 text-right font-medium" style={getPrimaryTextStyle(dm)}>
                      {loan.currency === 'USD' ? '$' : 'Q'} {loan.amount?.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 md:px-4 md:py-3 text-right" style={getSecondaryTextStyle(dm)}>
                      {loan.currency === 'USD' ? '$' : 'Q'} {loan.monthlyPayment?.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="px-6 py-4 md:px-4 md:py-3">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold" style={{
                        backgroundColor: ['AL_DIA', 'APROBADO', 'DESEMBOLSADO', 'PAGADO'].includes(loan.status)
                          ? (dm ? 'rgba(34,197,94,0.18)' : '#DCFCE7')
                          : ['RECHAZADO', 'CANCELADO', 'EN_MORA'].includes(loan.status)
                          ? (dm ? 'rgba(239,68,68,0.18)' : '#FEE2E2')
                          : (dm ? 'rgba(245,158,11,0.18)' : '#FEF3C7'),
                        color: ['AL_DIA', 'APROBADO', 'DESEMBOLSADO', 'PAGADO'].includes(loan.status)
                          ? (dm ? 'var(--color-dark-success)' : '#15803D')
                          : ['RECHAZADO', 'CANCELADO', 'EN_MORA'].includes(loan.status)
                          ? (dm ? '#F87171' : '#DC2626')
                          : (dm ? '#FBBF24' : '#B45309')
                      }}>
                        {loan.status === 'SOLICITADO' ? 'Solicitado'
                          : loan.status === 'EN_REVISION' ? 'En Revisión'
                          : loan.status === 'APROBADO' ? 'Aprobado'
                          : loan.status === 'DESEMBOLSADO' ? 'Desembolsado'
                          : loan.status === 'AL_DIA' ? 'Al Día'
                          : loan.status === 'EN_MORA' ? 'En Mora'
                          : loan.status === 'PAGADO' ? 'Pagado'
                          : loan.status === 'RECHAZADO' ? 'Rechazado'
                          : loan.status === 'CANCELADO' ? 'Cancelado'
                          : loan.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 md:px-4 md:py-3 text-xs" style={getSecondaryTextStyle(dm)}>
                      {new Date(loan.createdAt).toLocaleDateString('es-ES')}
                    </td>
                    <td className="px-6 py-4 md:px-4 md:py-3 text-center">
                      {['DESEMBOLSADO', 'AL_DIA', 'EN_MORA'].includes(loan.status) && loan.loanType !== 'MICRO_ADELANTO' && (
                        <button
                          onClick={() => {
                            setSelectedLoanForPayment(loan);
                            setShowPayLoanModal(true);
                          }}
                          className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors"
                        >
                          Abonar
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINACIÓN */}
        {!loading && filteredLoans.length > 0 && (
          <Pagination
            pagination={pagination}
            onPrevPage={prevPage}
            onNextPage={nextPage}
            itemLabel="préstamos"
            showTotal={true}
          />
        )}
      </div>

      {/* MODALS */}
      <CreateLoanModal 
        isOpen={showCreateModal}
        accounts={accountsList}
        onClose={() => setShowCreateModal(false)}
        onCreate={handleCreateLoan}
        darkMode={dm}
      />
      <PayLoanModal
        isOpen={showPayLoanModal}
        onClose={() => {
          setShowPayLoanModal(false);
          setSelectedLoanForPayment(null);
        }}
        loan={selectedLoanForPayment}
        accounts={accountsList}
        dm={dm}
        onPaymentSuccess={() => {
          setShowPayLoanModal(false);
          setSelectedLoanForPayment(null);
          loadItems();
          loadData(); // To refresh account balances
        }}
      />
    </div>
  );
};
