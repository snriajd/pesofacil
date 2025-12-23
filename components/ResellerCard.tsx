
import React from 'react';
import { Reseller } from '../types';
import { formatCurrency, formatWeight } from '../utils';

interface ResellerCardProps {
  reseller: Reseller;
  onDeliver: () => void;
  onPayment: () => void;
  onAddDebt: () => void;
  onHistory: () => void;
  onDelete: () => void;
}

const ResellerCard: React.FC<ResellerCardProps> = ({ 
  reseller, 
  onDeliver, 
  onPayment, 
  onAddDebt,
  onHistory,
  onDelete
}) => {
  return (
    <div className="relative bg-white p-6 rounded-[2.5rem] shadow-sm border border-gray-100 flex flex-col gap-5 mx-2">
      {/* BOTÃO DE EXCLUIR - ÁREA DE TOQUE MÁXIMA (48px+) E Z-INDEX SUPERIOR */}
      <button 
        type="button"
        onPointerDown={(e) => e.stopPropagation()} 
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          onDelete();
        }}
        className="absolute top-2 right-2 z-50 w-14 h-14 flex items-center justify-center text-gray-300 hover:text-rose-600 active:text-rose-600 active:scale-110 transition-all touch-manipulation"
        aria-label="Excluir revendedor"
      >
        <div className="bg-gray-50/50 p-2 rounded-full">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
      </button>

      <div className="flex justify-between items-start pr-10">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-gray-50 rounded-2xl flex items-center justify-center border border-gray-100">
             <span className="text-xl font-black text-gray-400">{reseller.name.charAt(0).toUpperCase()}</span>
          </div>
          <div>
            <h3 className="text-lg font-black text-gray-800 leading-none mb-1">{reseller.name}</h3>
            <p className="text-[10px] text-emerald-500 font-bold uppercase tracking-wider">Revendedor Ativo</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 py-4 border-y border-gray-50">
        <div className="relative">
          <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Dívida Total</p>
          <div className="flex items-baseline gap-2">
            <p className={`text-xl font-black ${reseller.totalDebt > 0 ? 'text-rose-500' : 'text-emerald-500'}`}>
              {formatCurrency(reseller.totalDebt)}
            </p>
            <button 
              onClick={(e) => { e.stopPropagation(); onAddDebt(); }}
              className="bg-rose-50 text-rose-500 p-1.5 rounded-lg active:scale-90 transition-transform"
              title="Adicionar débito manual"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
            </button>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] uppercase font-bold text-gray-400 mb-1">Com o Revendedor</p>
          <p className="text-xl font-black text-gray-700">{formatWeight(reseller.totalGrams)}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button 
          onClick={(e) => { e.stopPropagation(); onDeliver(); }}
          className="bg-emerald-500 text-white font-black py-4 rounded-2xl active:bg-emerald-600 active:scale-95 shadow-lg shadow-emerald-100 transition-all flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
          </svg>
          Material
        </button>
        <button 
          onClick={(e) => { e.stopPropagation(); onPayment(); }}
          className="bg-blue-600 text-white font-black py-4 rounded-2xl active:bg-blue-700 active:scale-95 shadow-lg shadow-blue-100 transition-all flex items-center justify-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          Pagar
        </button>
      </div>

      <button 
        onClick={(e) => { e.stopPropagation(); onHistory(); }}
        className="text-gray-400 text-xs font-bold uppercase py-2 w-full text-center hover:text-blue-500 active:scale-95 transition-all"
      >
        Extrato de Movimentações
      </button>
    </div>
  );
};

export default ResellerCard;
