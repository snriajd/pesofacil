
import React, { useState, useRef } from 'react';
import { Reseller, AppSettings, AppState } from '../types';
import { formatCurrency, formatWeight, readJsonFile } from '../utils';

interface ModalProps {
  onClose: () => void;
  children: React.ReactNode;
  title: string;
}

const BaseModal: React.FC<ModalProps> = ({ onClose, children, title }) => (
  <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4">
    <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-[3px]" onClick={onClose} />
    <div className="bg-white w-full max-w-md rounded-t-[3rem] sm:rounded-[3.5rem] p-8 shadow-2xl relative animate-in slide-in-from-bottom sm:zoom-in duration-300">
      <div className="w-12 h-1.5 bg-gray-100 rounded-full mx-auto mb-6 sm:hidden" />
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-black text-gray-800 tracking-tight">{title}</h2>
        <button onClick={onClose} className="p-2.5 bg-gray-50 rounded-2xl active:scale-90 transition-transform">
          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
      {children}
    </div>
  </div>
);

export const ConfirmModal: React.FC<{
  title: string;
  message: string;
  onConfirm: () => void;
  onClose: () => void;
  confirmText?: string;
  isDanger?: boolean;
}> = ({ title, message, onConfirm, onClose, confirmText = "Confirmar", isDanger = true }) => (
  <BaseModal title={title} onClose={onClose}>
    <div className="space-y-6">
      <p className="text-gray-500 text-sm font-medium leading-relaxed">{message}</p>
      <div className="flex flex-col gap-3">
        <button 
          onClick={() => { onConfirm(); onClose(); }}
          className={`w-full py-5 rounded-[1.8rem] font-black text-white shadow-xl transition-all active:scale-95 ${isDanger ? 'bg-rose-500 shadow-rose-100' : 'bg-blue-600 shadow-blue-100'}`}
        >
          {confirmText}
        </button>
        <button 
          onClick={onClose}
          className="w-full py-5 rounded-[1.8rem] font-black text-gray-400 bg-gray-50 active:scale-95 transition-all"
        >
          Cancelar
        </button>
      </div>
    </div>
  </BaseModal>
);

export const DeliveryModal: React.FC<{
  reseller: Reseller;
  suggestedPrice: number;
  onConfirm: (weight: number, price: number) => void;
  onClose: () => void;
}> = ({ reseller, suggestedPrice, onConfirm, onClose }) => {
  const [weight, setWeight] = useState('');
  const [price, setPrice] = useState(suggestedPrice.toString());
  const total = (parseFloat(weight) || 0) * (parseFloat(price) || 0);

  return (
    <BaseModal title="Consignar Material" onClose={onClose}>
      <p className="text-xs font-bold text-gray-400 uppercase mb-6 ml-1 flex items-center gap-2">
        <span className="w-2 h-2 bg-emerald-500 rounded-full"></span>
        Para: {reseller.name}
      </p>
      
      <div className="space-y-5">
        <div>
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-2 ml-1">Peso (gramas)</label>
          <div className="relative">
            <input autoFocus type="number" step="0.01" inputMode="decimal" placeholder="0,00" value={weight} onChange={(e) => setWeight(e.target.value)}
              className="w-full p-5 bg-gray-50 rounded-[1.8rem] border border-gray-100 text-2xl font-black text-gray-800 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all" />
            <span className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-200 font-black">g</span>
          </div>
        </div>
        
        <div>
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-2 ml-1">Preço/g (R$)</label>
          <div className="relative">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-200 font-black text-sm">R$</span>
            <input type="number" step="0.01" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)}
              className="w-full p-5 pl-14 bg-gray-50 rounded-[1.8rem] border border-gray-100 text-2xl font-black text-gray-800 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all" />
          </div>
        </div>

        <div className="bg-emerald-50 p-6 rounded-[2rem] border border-emerald-100 text-center">
          <p className="text-emerald-600 text-[10px] font-black uppercase mb-1">Total da Nota</p>
          <p className="text-3xl font-black text-emerald-600">{formatCurrency(total)}</p>
        </div>

        <button disabled={!weight || total <= 0} onClick={() => onConfirm(parseFloat(weight), parseFloat(price))}
          className="w-full bg-emerald-500 text-white font-black py-5 rounded-[1.8rem] shadow-xl shadow-emerald-100 active:scale-95 disabled:opacity-50 transition-all">
          Confirmar Entrega
        </button>
      </div>
    </BaseModal>
  );
};

export const DirectSaleModal: React.FC<{
  onConfirm: (weight: number, amount: number) => void;
  onClose: () => void;
}> = ({ onConfirm, onClose }) => {
  const [weight, setWeight] = useState('');
  const [amount, setAmount] = useState('');

  return (
    <BaseModal title="Venda Direta" onClose={onClose}>
      <div className="mb-6 p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
        <p className="text-[10px] font-black text-emerald-600 uppercase mb-1">Cliente Final</p>
        <p className="text-xs text-emerald-700 font-medium leading-relaxed">Registro de venda fora da consignação. Diminui estoque e gera lucro total.</p>
      </div>

      <div className="space-y-5">
        <div>
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-2 ml-1">Peso Vendido (g)</label>
          <div className="relative">
            <input autoFocus type="number" step="0.01" inputMode="decimal" placeholder="0,00" value={weight} onChange={(e) => setWeight(e.target.value)}
              className="w-full p-5 bg-gray-50 rounded-[1.8rem] border border-gray-100 text-2xl font-black text-gray-800 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all" />
            <span className="absolute right-6 top-1/2 -translate-y-1/2 text-gray-200 font-black">g</span>
          </div>
        </div>
        
        <div>
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-2 ml-1">Valor Recebido (R$)</label>
          <div className="relative">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-200 font-black text-sm">R$</span>
            <input type="number" step="0.01" inputMode="decimal" placeholder="0,00" value={amount} onChange={(e) => setAmount(e.target.value)}
              className="w-full p-5 pl-14 bg-gray-50 rounded-[1.8rem] border border-gray-100 text-2xl font-black text-gray-800 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all" />
          </div>
        </div>

        <button disabled={!weight || !amount} onClick={() => onConfirm(parseFloat(weight), parseFloat(amount))}
          className="w-full bg-emerald-600 text-white font-black py-5 rounded-[1.8rem] shadow-xl shadow-emerald-100 active:scale-95 transition-all disabled:opacity-50">
          Registrar Venda
        </button>
      </div>
    </BaseModal>
  );
};

export const PersonalUseModal: React.FC<{
  onConfirm: (weight: number) => void;
  onClose: () => void;
}> = ({ onConfirm, onClose }) => {
  const [weight, setWeight] = useState('');

  return (
    <BaseModal title="Meu Uso Pessoal" onClose={onClose}>
      <div className="mb-6 p-4 bg-gray-50 rounded-2xl border border-gray-100">
        <p className="text-[10px] font-black text-gray-400 uppercase mb-1">Retirada de Estoque</p>
        <p className="text-xs text-gray-500 font-medium leading-relaxed">Use esta opção quando você retirar material para uso próprio. Diminui o estoque.</p>
      </div>

      <div className="space-y-6">
        <div>
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-2 ml-1">Peso Utilizado (g)</label>
          <div className="relative">
            <input autoFocus type="number" step="0.01" inputMode="decimal" placeholder="0,00" value={weight} onChange={(e) => setWeight(e.target.value)}
              className="w-full p-6 bg-gray-50 rounded-[1.8rem] border border-gray-100 text-3xl font-black text-gray-800 focus:outline-none focus:ring-4 focus:ring-gray-200 transition-all text-center" />
            <span className="block text-center mt-2 text-gray-300 font-bold uppercase text-[10px]">Gramas</span>
          </div>
        </div>

        <button disabled={!weight || parseFloat(weight) <= 0} onClick={() => onConfirm(parseFloat(weight))}
          className="w-full bg-gray-800 text-white font-black py-5 rounded-[1.8rem] shadow-xl active:scale-95 transition-all disabled:opacity-50">
          Confirmar Uso
        </button>
      </div>
    </BaseModal>
  );
};

export const PaymentModal: React.FC<{
  reseller: Reseller;
  onConfirm: (amount: number) => void;
  onClose: () => void;
}> = ({ reseller, onConfirm, onClose }) => {
  const [amount, setAmount] = useState('');
  return (
    <BaseModal title="Receber Pagamento" onClose={onClose}>
      <div className="flex justify-between items-center mb-8 px-1">
        <p className="text-sm font-bold text-gray-500">{reseller.name}</p>
        <div className="text-right">
          <p className="text-[9px] font-black text-gray-300 uppercase">A Receber</p>
          <p className="text-lg font-black text-rose-500">{formatCurrency(reseller.totalDebt)}</p>
        </div>
      </div>
      <div className="space-y-6">
        <div>
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-2 ml-1">Valor do Repasse (R$)</label>
          <div className="relative">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-200 font-black text-sm">R$</span>
            <input autoFocus type="number" step="0.01" inputMode="decimal" placeholder="0,00" value={amount} onChange={(e) => setAmount(e.target.value)}
              className="w-full p-6 pl-14 bg-gray-50 rounded-[1.8rem] border border-gray-100 text-3xl font-black text-gray-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all" />
          </div>
        </div>
        <button disabled={!amount || parseFloat(amount) <= 0} onClick={() => onConfirm(parseFloat(amount))}
          className="w-full bg-blue-600 text-white font-black py-5 rounded-[1.8rem] shadow-xl shadow-blue-100 active:scale-95 transition-all disabled:opacity-50">
          Confirmar Pagamento
        </button>
      </div>
    </BaseModal>
  );
};

export const AddDebtModal: React.FC<{
  reseller: Reseller;
  onConfirm: (amount: number, description: string) => void;
  onClose: () => void;
}> = ({ reseller, onConfirm, onClose }) => {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  return (
    <BaseModal title="Débito Manual" onClose={onClose}>
      <p className="text-xs font-bold text-gray-400 uppercase mb-6 ml-1">Ajuste de conta para: {reseller.name}</p>
      <div className="space-y-5">
        <div>
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-2 ml-1">Valor (R$)</label>
          <div className="relative">
            <span className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-200 font-black text-sm">R$</span>
            <input autoFocus type="number" step="0.01" inputMode="decimal" placeholder="0,00" value={amount} onChange={(e) => setAmount(e.target.value)}
              className="w-full p-5 pl-14 bg-gray-50 rounded-[1.8rem] border border-gray-100 text-2xl font-black text-rose-600 focus:outline-none focus:ring-4 focus:ring-rose-500/10 transition-all" />
          </div>
        </div>
        <div>
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-2 ml-1">Motivo/Obs</label>
          <input type="text" placeholder="Ex: Ajuste de peça faltante" value={description} onChange={(e) => setDescription(e.target.value)}
            className="w-full p-4 bg-gray-50 rounded-[1.2rem] border border-gray-100 text-sm font-bold text-gray-700 focus:outline-none focus:ring-4 focus:ring-rose-500/5" />
        </div>
        <button disabled={!amount} onClick={() => onConfirm(parseFloat(amount), description)}
          className="w-full bg-rose-500 text-white font-black py-5 rounded-[1.8rem] shadow-xl shadow-rose-100 active:scale-95 transition-all disabled:opacity-50">
          Lançar Débito
        </button>
      </div>
    </BaseModal>
  );
};

export const HistoryModal: React.FC<{ reseller: Reseller; onClose: () => void; }> = ({ reseller, onClose }) => (
  <BaseModal title="Extrato Financeiro" onClose={onClose}>
    <p className="text-[10px] font-black text-gray-300 uppercase mb-6 tracking-widest">{reseller.name}</p>
    <div className="max-h-[50vh] overflow-y-auto space-y-4 pr-1 custom-scroll">
      {reseller.transactions.length === 0 ? (
        <div className="py-12 text-center opacity-30">Sem histórico</div>
      ) : (
        reseller.transactions.map(t => (
          <div key={t.id} className="p-5 bg-white border border-gray-50 rounded-[2rem] flex justify-between items-center shadow-sm">
            <div className="flex gap-4 items-center">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.type === 'DELIVERY' ? 'bg-emerald-50 text-emerald-500' : t.type === 'DEBT_ADJUSTMENT' ? 'bg-rose-50 text-rose-500' : 'bg-blue-50 text-blue-500'}`}>
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {t.type === 'DELIVERY' ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M7 11l5-5m0 0l5 5m-5-5v12" /> : 
                   t.type === 'DEBT_ADJUSTMENT' ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" /> : 
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M17 13l-5 5m0 0l-5-5m5 5V6" />}
                </svg>
              </div>
              <div>
                <p className="text-sm font-black text-gray-800 leading-tight">
                  {t.type === 'DELIVERY' ? 'Entrega' : t.type === 'DEBT_ADJUSTMENT' ? 'Ajuste' : 'Repasse'}
                </p>
                <p className="text-[9px] text-gray-300 font-black uppercase mt-1">
                  {new Date(t.timestamp).toLocaleDateString()}
                </p>
                {t.type === 'DELIVERY' && <p className="text-[9px] text-emerald-500 font-black mt-1 uppercase">{formatWeight(t.weight)} @ {formatCurrency(t.pricePerGram || 0)}</p>}
              </div>
            </div>
            <p className={`text-base font-black ${t.type === 'PAYMENT' ? 'text-emerald-500' : 'text-rose-500'}`}>
              {t.type === 'PAYMENT' ? `- ${formatCurrency(t.amount)}` : `+ ${formatCurrency(t.amount)}`}
            </p>
          </div>
        ))
      )}
    </div>
  </BaseModal>
);

export const SettingsModal: React.FC<{ 
  settings: AppSettings; 
  onConfirm: (settings: AppSettings) => void; 
  onBackup: () => void;
  onRestore: (data: AppState) => void;
  onClose: () => void; 
}> = ({ settings, onConfirm, onBackup, onRestore, onClose }) => {
  const [baseCost, setBaseCost] = useState(settings.baseCostPerGram.toString());
  const [salePrice, setSalePrice] = useState(settings.suggestedSalePrice.toString());
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      try {
        const data = await readJsonFile(file);
        onRestore(data);
      } catch (err) {
        alert("Erro ao ler backup: " + (err as Error).message);
      }
    }
  };

  return (
    <BaseModal title="Configurações" onClose={onClose}>
      <div className="space-y-6">
        <div>
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-2 ml-1">Custo Médio/g (R$)</label>
          <input type="number" step="0.01" value={baseCost} onChange={(e) => setBaseCost(e.target.value)}
            className="w-full p-5 bg-gray-50 rounded-[1.8rem] border border-gray-100 text-xl font-black focus:outline-none focus:ring-4 focus:ring-gray-100" />
        </div>
        <div>
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-2 ml-1">Venda Sugerida/g (R$)</label>
          <input type="number" step="0.01" value={salePrice} onChange={(e) => setSalePrice(e.target.value)}
            className="w-full p-5 bg-gray-50 rounded-[1.8rem] border border-gray-100 text-xl font-black focus:outline-none focus:ring-4 focus:ring-gray-100" />
        </div>

        <div className="pt-4 border-t border-gray-50">
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-3 ml-1">Banco de Dados</label>
          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={onBackup}
              className="flex items-center justify-center gap-2 p-4 bg-emerald-50 text-emerald-600 rounded-[1.5rem] font-black text-[10px] uppercase tracking-wider active:scale-95 transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              Exportar
            </button>
            <button 
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center justify-center gap-2 p-4 bg-blue-50 text-blue-600 rounded-[1.5rem] font-black text-[10px] uppercase tracking-wider active:scale-95 transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
              Restaurar
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept=".json" 
              onChange={handleFileChange} 
            />
          </div>
        </div>

        <button onClick={() => onConfirm({ baseCostPerGram: parseFloat(baseCost), suggestedSalePrice: parseFloat(salePrice) })}
          className="w-full bg-gray-900 text-white font-black py-5 rounded-[1.8rem] shadow-xl shadow-gray-200 active:scale-95 transition-all">
          Salvar Configurações
        </button>
      </div>
    </BaseModal>
  );
};

export const StockAdjustmentModal: React.FC<{ currentStock: number; onConfirm: (newTotal: number) => void; onClose: () => void; }> = ({ currentStock, onConfirm, onClose }) => {
  const [total, setTotal] = useState(currentStock.toString());
  return (
    <BaseModal title="Ajustar Estoque" onClose={onClose}>
      <div className="space-y-6 text-center">
        <div className="w-20 h-20 bg-emerald-50 rounded-3xl flex items-center justify-center mx-auto text-emerald-500 mb-2">
           <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
        </div>
        <div>
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-3">Saldo Total em Mãos (g)</label>
          <input autoFocus type="number" step="0.01" value={total} onChange={(e) => setTotal(e.target.value)}
            className="w-full p-6 bg-gray-50 rounded-[2.5rem] border border-gray-100 text-4xl font-black text-center text-emerald-600 focus:outline-none focus:ring-4 focus:ring-emerald-500/10 transition-all" />
        </div>
        <button onClick={() => onConfirm(parseFloat(total) || 0)}
          className="w-full bg-emerald-500 text-white font-black py-5 rounded-[1.8rem] shadow-xl shadow-emerald-100 active:scale-95 transition-all">
          Atualizar Saldo
        </button>
      </div>
    </BaseModal>
  );
};

export const NewResellerModal: React.FC<{ onConfirm: (name: string) => void; onClose: () => void; }> = ({ onConfirm, onClose }) => {
  const [name, setName] = useState('');
  return (
    <BaseModal title="Novo Revendedor" onClose={onClose}>
      <div className="space-y-6">
        <div>
          <label className="block text-[10px] font-black text-gray-300 uppercase mb-2 ml-1">Nome Completo</label>
          <input autoFocus type="text" placeholder="Ex: João da Prata" value={name} onChange={(e) => setName(e.target.value)}
            className="w-full p-5 bg-gray-50 rounded-[1.8rem] border border-gray-100 text-xl font-black text-gray-800 focus:outline-none focus:ring-4 focus:ring-blue-500/10 transition-all" />
        </div>
        <button disabled={!name.trim()} onClick={() => onConfirm(name)}
          className="w-full bg-blue-600 text-white font-black py-5 rounded-[1.8rem] shadow-xl shadow-blue-100 active:scale-95 transition-all disabled:opacity-50">
          Criar Cadastro
        </button>
      </div>
    </BaseModal>
  );
};
