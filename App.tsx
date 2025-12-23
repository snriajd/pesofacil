
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { AppState, Reseller, Transaction, AppSettings } from './types';
import { formatCurrency, formatWeight, generateId, exportToJsonFile } from './utils';
import { supabase } from './lib/supabase';
import Dashboard from './components/Dashboard';
import ResellerCard from './components/ResellerCard';
import { 
  DeliveryModal, PaymentModal, HistoryModal, SettingsModal, 
  NewResellerModal, StockAdjustmentModal, AddDebtModal, 
  DirectSaleModal, PersonalUseModal, ConfirmModal 
} from './components/Modals';

const STORAGE_KEY = 'PESOFACIL_DB_PRODUCTION_V1';

const INITIAL_STATE: AppState = {
  resellers: [],
  directSales: [],
  personalUse: [],
  currentStock: 0,
  settings: {
    baseCostPerGram: 10.00,
    suggestedSalePrice: 22.00
  }
};

const EmptyState = ({ title, desc, action, btnText, color = "blue" }: any) => (
  <div className="bg-white rounded-[2.5rem] p-10 text-center shadow-sm border border-gray-100 mx-2 mt-4">
    <div className={`w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-4`}>
      <svg className="w-8 h-8 text-gray-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    </div>
    <h3 className="text-lg font-bold text-gray-800 mb-1">{title}</h3>
    <p className="text-gray-400 text-xs mb-6 px-4">{desc}</p>
    <button 
      onClick={action}
      className={`w-full ${color === 'emerald' ? 'bg-emerald-600' : 'bg-blue-600'} text-white py-4 rounded-2xl font-black text-xs shadow-lg active:scale-95 transition-all`}
    >
      {btnText}
    </button>
  </div>
);

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(INITIAL_STATE);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeModal, setActiveModal] = useState<{
    type: 'DELIVERY' | 'PAYMENT' | 'HISTORY' | 'SETTINGS' | 'NEW_RESELLER' | 'ADJUST_STOCK' | 'ADD_DEBT' | 'DIRECT_SALE' | 'PERSONAL_USE' | 'CONFIRM_DELETE' | null;
    resellerId?: string;
    targetItem?: any;
    confirmAction?: () => void;
    confirmTitle?: string;
    confirmMessage?: string;
  }>({ type: null });

  const [view, setView] = useState<'RESELLERS' | 'DIRECT_SALES'>('RESELLERS');

  // Carregar dados (Supabase + LocalStorage fallback)
  useEffect(() => {
    const loadData = async () => {
      // 1. Tentar LocalStorage primeiro para velocidade
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        setState(JSON.parse(saved));
      }

      // 2. Sincronizar com Supabase
      try {
        const { data, error } = await supabase
          .from('app_data')
          .select('payload')
          .single();

        if (data?.payload) {
          setState(data.payload);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data.payload));
        }
      } catch (e) {
        console.warn("Supabase não configurado ou offline. Usando apenas LocalStorage.");
      }
    };
    loadData();
  }, []);

  // Salvar dados (Debounced)
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    
    const syncWithSupabase = async () => {
      setIsSyncing(true);
      try {
        await supabase
          .from('app_data')
          .upsert({ id: 1, payload: state, updated_at: new Date().toISOString() });
      } catch (e) {
        // Silencioso se falhar
      } finally {
        setIsSyncing(false);
      }
    };

    const timer = setTimeout(syncWithSupabase, 2000);
    return () => clearTimeout(timer);
  }, [state]);

  const totalToReceive = useMemo(() => 
    state.resellers.reduce((acc, r) => acc + r.totalDebt, 0)
  , [state.resellers]);

  const totalWeightOnStreet = useMemo(() => 
    state.resellers.reduce((acc, r) => acc + r.totalGrams, 0)
  , [state.resellers]);

  const estimatedProfit = useMemo(() => {
    const resellerRevenue = totalToReceive;
    const resellerCost = totalWeightOnStreet * state.settings.baseCostPerGram;
    const resellerProfit = resellerRevenue - resellerCost;

    const directSalesProfit = state.directSales.reduce((acc, sale) => {
      const cost = (sale.weight || 0) * state.settings.baseCostPerGram;
      return acc + ((sale.amount || 0) - cost);
    }, 0);

    const personalUseCost = state.personalUse.reduce((acc, use) => {
      return acc + ((use.weight || 0) * state.settings.baseCostPerGram);
    }, 0);

    return resellerProfit + directSalesProfit - personalUseCost;
  }, [totalToReceive, totalWeightOnStreet, state.directSales, state.personalUse, state.settings.baseCostPerGram]);

  const handleDirectSale = (weight: number, amount: number) => {
    const newSale: Transaction = {
      id: generateId(),
      type: 'DIRECT_SALE',
      amount,
      weight,
      timestamp: Date.now()
    };
    setState(prev => ({
      ...prev,
      currentStock: prev.currentStock - weight,
      directSales: [newSale, ...prev.directSales]
    }));
    setActiveModal({ type: null });
    setView('DIRECT_SALES');
  };

  const handlePersonalUse = (weight: number) => {
    const newUse: Transaction = {
      id: generateId(),
      type: 'PERSONAL_USE',
      amount: 0,
      weight,
      timestamp: Date.now()
    };
    setState(prev => ({
      ...prev,
      currentStock: prev.currentStock - weight,
      personalUse: [newUse, ...prev.personalUse]
    }));
    setActiveModal({ type: null });
    setView('DIRECT_SALES');
  };

  const handleRemoveActivity = (item: Transaction) => {
    setActiveModal({
      type: 'CONFIRM_DELETE',
      confirmTitle: 'Apagar Registro',
      confirmMessage: `Deseja realmente apagar este registro de ${formatWeight(item.weight)}? O peso será devolvido ao seu estoque físico.`,
      confirmAction: () => {
        setState(prev => ({
          ...prev,
          currentStock: prev.currentStock + item.weight,
          directSales: item.type === 'DIRECT_SALE' 
            ? prev.directSales.filter(s => s.id !== item.id) 
            : prev.directSales,
          personalUse: item.type === 'PERSONAL_USE' 
            ? prev.personalUse.filter(u => u.id !== item.id) 
            : prev.personalUse
        }));
      }
    });
  };

  const deleteReseller = (id: string) => {
    const reseller = state.resellers.find(r => r.id === id);
    setActiveModal({
      type: 'CONFIRM_DELETE',
      confirmTitle: 'Excluir Parceiro',
      confirmMessage: `Isso apagará permanentemente todos os dados de ${reseller?.name}. Esta ação não pode ser desfeita.`,
      confirmAction: () => {
        setState(prev => ({
          ...prev,
          resellers: prev.resellers.filter(r => r.id !== id)
        }));
      }
    });
  };

  const handleDelivery = (resellerId: string, weight: number, price: number) => {
    const totalAmount = weight * price;
    setState(prev => {
      const newStock = prev.currentStock - weight;
      const newResellers = prev.resellers.map(r => {
        if (r.id === resellerId) {
          const newTransaction: Transaction = {
            id: generateId(),
            type: 'DELIVERY',
            amount: totalAmount,
            weight,
            pricePerGram: price,
            timestamp: Date.now()
          };
          return {
            ...r,
            totalDebt: r.totalDebt + totalAmount,
            totalGrams: r.totalGrams + weight,
            transactions: [newTransaction, ...r.transactions]
          };
        }
        return r;
      });
      return { ...prev, currentStock: newStock, resellers: newResellers };
    });
    setActiveModal({ type: null });
  };

  const handlePayment = (resellerId: string, amount: number) => {
    setState(prev => {
      const newResellers = prev.resellers.map(r => {
        if (r.id === resellerId) {
          const newTransaction: Transaction = {
            id: generateId(),
            type: 'PAYMENT',
            amount,
            weight: 0,
            timestamp: Date.now()
          };
          return {
            ...r,
            totalDebt: r.totalDebt - amount,
            transactions: [newTransaction, ...r.transactions]
          };
        }
        return r;
      });
      return { ...prev, resellers: newResellers };
    });
    setActiveModal({ type: null });
  };

  const handleAddDebt = (resellerId: string, amount: number, description: string) => {
    setState(prev => {
      const newResellers = prev.resellers.map(r => {
        if (r.id === resellerId) {
          const newTransaction: Transaction = {
            id: generateId(),
            type: 'DEBT_ADJUSTMENT',
            amount,
            weight: 0,
            timestamp: Date.now(),
            description: description || 'Ajuste Manual'
          };
          return {
            ...r,
            totalDebt: r.totalDebt + amount,
            transactions: [newTransaction, ...r.transactions]
          };
        }
        return r;
      });
      return { ...prev, resellers: newResellers };
    });
    setActiveModal({ type: null });
  };

  const addReseller = (name: string) => {
    const newReseller: Reseller = {
      id: generateId(),
      name,
      totalDebt: 0,
      totalGrams: 0,
      transactions: []
    };
    setState(prev => ({
      ...prev,
      resellers: [...prev.resellers, newReseller]
    }));
  };

  const handleBackup = () => exportToJsonFile(state);

  const handleRestore = (data: AppState) => {
    setActiveModal({
      type: 'CONFIRM_DELETE',
      confirmTitle: 'Restaurar Backup',
      confirmMessage: 'Isso substituirá todos os seus dados atuais pelo backup selecionado. Continuar?',
      isDanger: false,
      confirmText: 'Restaurar Agora',
      confirmAction: () => setState(data)
    });
  };

  const myActivities = useMemo(() => {
    return [...state.directSales, ...state.personalUse].sort((a, b) => b.timestamp - a.timestamp);
  }, [state.directSales, state.personalUse]);

  const activeReseller = state.resellers.find(r => r.id === activeModal.resellerId);

  return (
    <div className="min-h-screen flex flex-col pb-32">
      <Dashboard 
        currentStock={state.currentStock}
        totalToReceive={totalToReceive}
        estimatedProfit={estimatedProfit}
        onAdjustStock={() => setActiveModal({ type: 'ADJUST_STOCK' })}
        onOpenSettings={() => setActiveModal({ type: 'SETTINGS' })}
        onDirectSale={() => setActiveModal({ type: 'DIRECT_SALE' })}
      />

      <div className="px-6 mt-6 flex gap-2">
        <button onClick={() => setView('RESELLERS')} className={`flex-1 py-4 rounded-3xl font-black text-[10px] uppercase tracking-wider transition-all ${view === 'RESELLERS' ? 'bg-gray-900 text-white shadow-xl shadow-gray-200' : 'bg-white text-gray-400 border border-gray-100'}`}>
          Revendedores
        </button>
        <button onClick={() => setView('DIRECT_SALES')} className={`flex-1 py-4 rounded-3xl font-black text-[10px] uppercase tracking-wider transition-all ${view === 'DIRECT_SALES' ? 'bg-gray-900 text-white shadow-xl shadow-gray-200' : 'bg-white text-gray-400 border border-gray-100'}`}>
          Meu Histórico
        </button>
      </div>

      <main className="px-4 mt-6 space-y-4 flex-grow">
        {view === 'RESELLERS' ? (
          <>
            <div className="flex justify-between items-center mb-2 px-2">
              <h2 className="text-gray-400 font-bold text-[10px] uppercase tracking-widest">Parceiros</h2>
              <button onClick={() => setActiveModal({ type: 'NEW_RESELLER' })} className="text-blue-600 font-black text-[10px] flex items-center bg-blue-50 px-3 py-2 rounded-xl active:scale-95 transition-all">
                + NOVO PARCEIRO
              </button>
            </div>
            {state.resellers.length === 0 ? (
              <EmptyState title="Sem revendedores" desc="Cadastre um revendedor para começar." action={() => setActiveModal({ type: 'NEW_RESELLER' })} btnText="CADASTRAR" />
            ) : (
              state.resellers.map(r => (
                <ResellerCard 
                  key={r.id} 
                  reseller={r} 
                  onDeliver={() => setActiveModal({ type: 'DELIVERY', resellerId: r.id })} 
                  onPayment={() => setActiveModal({ type: 'PAYMENT', resellerId: r.id })} 
                  onAddDebt={() => setActiveModal({ type: 'ADD_DEBT', resellerId: r.id })} 
                  onHistory={() => setActiveModal({ type: 'HISTORY', resellerId: r.id })} 
                  onDelete={() => deleteReseller(r.id)} 
                />
              ))
            )}
          </>
        ) : (
          <>
            <div className="flex justify-between items-center mb-4 px-2">
              <h2 className="text-gray-400 font-bold text-[10px] uppercase tracking-widest">Minhas Atividades</h2>
              <div className="flex gap-2">
                <button onClick={() => setActiveModal({ type: 'DIRECT_SALE' })} className="text-emerald-600 font-black text-[10px] bg-emerald-50 px-3 py-2 rounded-xl active:scale-95 transition-all">+ VENDA</button>
                <button onClick={() => setActiveModal({ type: 'PERSONAL_USE' })} className="text-gray-600 font-black text-[10px] bg-gray-100 px-3 py-2 rounded-xl active:scale-95 transition-all">+ USO</button>
              </div>
            </div>

            {myActivities.length === 0 ? (
              <EmptyState title="Vazio" desc="Nenhuma venda ou uso registrado." action={() => setActiveModal({ type: 'DIRECT_SALE' })} btnText="REGISTRAR VENDA" color="emerald" />
            ) : (
              <div className="space-y-3 px-1">
                {myActivities.map(item => (
                  <div key={item.id} className="relative bg-white p-5 rounded-[2rem] border border-gray-100 flex justify-between items-center shadow-sm">
                    <div className="flex gap-4 items-center">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${item.type === 'DIRECT_SALE' ? 'bg-emerald-50 text-emerald-500' : 'bg-gray-100 text-gray-400'}`}>
                         <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            {item.type === 'DIRECT_SALE' ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /> : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />}
                         </svg>
                      </div>
                      <div>
                        <p className="text-sm font-black text-gray-800 leading-tight">{item.type === 'DIRECT_SALE' ? 'Venda Direta' : 'Uso Próprio'}</p>
                        <p className="text-[10px] text-gray-400 font-bold uppercase mt-1">{new Date(item.timestamp).toLocaleDateString()} • {formatWeight(item.weight)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <p className={`text-base font-black px-2 ${item.type === 'DIRECT_SALE' ? 'text-gray-800' : 'text-gray-400'}`}>
                        {item.type === 'DIRECT_SALE' ? formatCurrency(item.amount) : 'Uso'}
                      </p>
                      <button 
                        type="button" 
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveActivity(item);
                        }}
                        className="p-4 -mr-2 text-gray-300 hover:text-rose-600 active:text-rose-600 active:scale-125 transition-all z-20"
                      >
                         <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                         </svg>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* MODALS RENDERER */}
      {activeModal.type === 'NEW_RESELLER' && (
        <NewResellerModal onConfirm={(name) => { addReseller(name); setActiveModal({ type: null }); }} onClose={() => setActiveModal({ type: null })} />
      )}
      {activeModal.type === 'ADJUST_STOCK' && (
        <StockAdjustmentModal currentStock={state.currentStock} onConfirm={(total) => { setState(p => ({ ...p, currentStock: total })); setActiveModal({ type: null }); }} onClose={() => setActiveModal({ type: null })} />
      )}
      {activeModal.type === 'DELIVERY' && activeReseller && (
        <DeliveryModal reseller={activeReseller} suggestedPrice={state.settings.suggestedSalePrice} onConfirm={(w, p) => handleDelivery(activeReseller.id, w, p)} onClose={() => setActiveModal({ type: null })} />
      )}
      {activeModal.type === 'PAYMENT' && activeReseller && (
        <PaymentModal reseller={activeReseller} onConfirm={(amt) => handlePayment(activeReseller.id, amt)} onClose={() => setActiveModal({ type: null })} />
      )}
      {activeModal.type === 'ADD_DEBT' && activeReseller && (
        <AddDebtModal reseller={activeReseller} onConfirm={(amt, desc) => handleAddDebt(activeReseller.id, amt, desc)} onClose={() => setActiveModal({ type: null })} />
      )}
      {activeModal.type === 'HISTORY' && activeReseller && (
        <HistoryModal reseller={activeReseller} onClose={() => setActiveModal({ type: null })} />
      )}
      {activeModal.type === 'SETTINGS' && (
        <SettingsModal 
          settings={state.settings} 
          onConfirm={(s) => { setState(p => ({ ...p, settings: s })); setActiveModal({ type: null }); }} 
          onBackup={handleBackup}
          onRestore={handleRestore}
          onClose={() => setActiveModal({ type: null })} 
        />
      )}
      {activeModal.type === 'DIRECT_SALE' && (
        <DirectSaleModal onConfirm={handleDirectSale} onClose={() => setActiveModal({ type: null })} />
      )}
      {activeModal.type === 'PERSONAL_USE' && (
        <PersonalUseModal onConfirm={handlePersonalUse} onClose={() => setActiveModal({ type: null })} />
      )}
      {activeModal.type === 'CONFIRM_DELETE' && (
        <ConfirmModal 
          title={activeModal.confirmTitle || 'Confirmar Exclusão'} 
          message={activeModal.confirmMessage || 'Deseja realmente excluir?'} 
          onConfirm={activeModal.confirmAction || (() => {})} 
          onClose={() => setActiveModal({ type: null })}
          confirmText={activeModal.confirmText}
          isDanger={activeModal.isDanger}
        />
      )}

      <footer className="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-gray-100 p-4 safe-bottom z-10 flex flex-col items-center">
        {isSyncing && <p className="text-[8px] font-black text-blue-500 uppercase tracking-widest mb-1 animate-pulse">Sincronizando Nuvem...</p>}
        <p className="text-[9px] font-black text-gray-300 uppercase tracking-widest">PesoFácil Cloud v2.0 • Proteção Ativa</p>
      </footer>
    </div>
  );
};

export default App;
