import React from 'react';
import { formatCurrency, formatWeight } from '../utils';

interface DashboardProps {
  currentStock: number;
  totalToReceive: number;
  estimatedProfit: number;
  onAdjustStock: () => void;
  onOpenSettings: () => void;
  onDirectSale: () => void;
}

const Dashboard: React.FC<DashboardProps> = ({ 
  currentStock, 
  totalToReceive, 
  estimatedProfit, 
  onAdjustStock,
  onOpenSettings,
  onDirectSale
}) => {
  return (
    <header className="bg-white pt-10 pb-8 px-6 shadow-md rounded-b-[3.5rem] sticky top-0 z-20 border-b border-gray-100">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">PesoFácil</h1>
          <p className="text-[9px] text-gray-300 font-black uppercase tracking-widest">Painel de Gestão</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={onDirectSale}
            className="bg-emerald-500 text-white p-3 rounded-2xl active:scale-90 transition-all shadow-lg shadow-emerald-100"
            title="Venda Direta"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </button>
          <button 
            onClick={onOpenSettings}
            className="p-3 bg-gray-50 rounded-2xl hover:bg-gray-100 transition-all active:scale-90"
          >
            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          </button>
        </div>
      </div>

      <div className="space-y-6">
        <div 
          onClick={onAdjustStock}
          className="relative overflow-hidden bg-gradient-to-br from-emerald-500 to-teal-600 p-6 rounded-[2.5rem] shadow-xl shadow-emerald-100 active:scale-[0.98] transition-all group"
        >
          <div className="relative z-10 flex justify-between items-end">
            <div>
              <p className="text-emerald-100 text-[10px] font-black uppercase mb-1 tracking-wider opacity-80">
                Meu Estoque Físico
              </p>
              <h2 className="text-4xl font-black text-white leading-tight">{formatWeight(currentStock)}</h2>
            </div>
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          </div>
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/10 rounded-full blur-2xl" />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col">
            <span className="text-[9px] font-black text-gray-300 uppercase tracking-wider mb-1">Dívidas na Rua</span>
            <span className="text-lg font-black text-rose-500 leading-tight">{formatCurrency(totalToReceive)}</span>
          </div>
          <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col">
            <span className="text-[9px] font-black text-gray-300 uppercase tracking-wider mb-1">Lucro Estimado</span>
            <span className="text-lg font-black text-blue-600 leading-tight">{formatCurrency(estimatedProfit)}</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Dashboard;