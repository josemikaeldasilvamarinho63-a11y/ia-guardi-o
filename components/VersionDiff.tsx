
import React from 'react';
import { X, History, ArrowRight, Minus, Plus } from 'lucide-react';
import { HistoryItem } from '../types';

interface VersionDiffProps {
  oldVersion: HistoryItem;
  newVersion: HistoryItem;
  onClose: () => void;
}

const VersionDiff: React.FC<VersionDiffProps> = ({ oldVersion, newVersion, onClose }) => {
  // Função simples de diff por palavras para visualização
  const renderDiff = (oldText: string, newText: string) => {
    const safeOld = oldText || '';
    const safeNew = newText || '';
    const oldWords = safeOld.split(/\s+/).filter(Boolean);
    const newWords = safeNew.split(/\s+/).filter(Boolean);
    
    // Mostra o que foi removido no lado esquerdo e adicionado no direito
    return {
      old: oldWords.map((word, i) => {
        const isRemoved = !newWords.includes(word);
        return (
          <span key={i} className={isRemoved ? 'text-red-500/60 line-through decoration-red-900/50 mr-2' : 'mr-2'}>
            {word}
          </span>
        );
      }),
      new: newWords.map((word, i) => {
        const isAdded = !oldWords.includes(word);
        return (
          <span key={i} className={isAdded ? 'text-emerald-400 bg-emerald-500/5 px-1 rounded mr-2' : 'mr-2'}>
            {word}
          </span>
        );
      })
    };
  };

  const diffs = renderDiff(oldVersion?.content, newVersion?.content);

  return (
    <div className="fixed inset-0 z-[300] bg-[#050505] flex flex-col animate-in fade-in duration-500">
      {/* Header */}
      <div className="h-24 bg-[#0c0c0e] border-b border-white/5 flex items-center justify-between px-12">
        <div className="flex items-center gap-8">
          <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-white/10 flex items-center justify-center text-zinc-400 shadow-2xl">
            <History size={24} />
          </div>
          <div>
            <h2 className="font-cinzel text-lg tracking-[0.3em] font-black text-white uppercase">Espelho do Tempo</h2>
            <p className="text-[9px] tracking-[0.4em] uppercase text-zinc-600 mt-1 font-bold">Diferenciação de Transmutações</p>
          </div>
        </div>
        
        <div className="flex items-center gap-12">
           <div className="flex items-center gap-6 px-8 py-4 bg-zinc-900/50 border border-white/5 rounded-full text-[10px] text-zinc-500 uppercase font-black tracking-widest shadow-inner">
              <div className="flex items-center gap-2">
                <Minus size={12} className="text-red-500/50" /> <span>{oldVersion ? new Date(oldVersion.timestamp).toLocaleTimeString() : '--'}</span>
              </div>
              <ArrowRight size={14} className="text-ember mx-2" />
              <div className="flex items-center gap-2">
                <Plus size={12} className="text-emerald-500/50" /> <span className="text-white">{newVersion ? new Date(newVersion.timestamp).toLocaleTimeString() : '--'}</span>
              </div>
           </div>
           <button 
            onClick={onClose}
            className="p-4 hover:bg-white/5 rounded-full text-zinc-500 hover:text-white transition-all active:scale-90"
          >
            <X size={32} />
          </button>
        </div>
      </div>

      {/* Content Grid */}
      <div className="flex-1 flex overflow-hidden">
        {/* Old Version */}
        <div className="flex-1 flex flex-col border-r border-white/5 bg-[#08080a] relative group">
           <div className="p-10 border-b border-white/5 bg-[#0c0c0e]/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black tracking-[0.4em] uppercase text-zinc-600">Ancestral</span>
                  <h3 className="font-cinzel text-lg text-white mt-1 truncate uppercase">{oldVersion?.title || 'FRAGMENTO'}</h3>
                </div>
                <Minus size={20} className="text-red-500/20" />
              </div>
           </div>
           <div className="flex-1 overflow-y-auto p-20 custom-scrollbar font-serif-sacred text-3xl leading-[2.4] italic text-zinc-500 text-justify">
              <div className="max-w-3xl mx-auto">
                {diffs.old}
              </div>
           </div>
        </div>

        {/* New Version */}
        <div className="flex-1 flex flex-col bg-[#050505] relative">
           <div className="p-10 border-b border-white/5 bg-[#0c0c0e]/80 backdrop-blur-md sticky top-0 z-10">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-black tracking-[0.4em] uppercase text-ember">Transmutado</span>
                  <h3 className="font-cinzel text-lg text-white mt-1 truncate uppercase">{newVersion?.title || 'FRAGMENTO'}</h3>
                </div>
                <Plus size={20} className="text-emerald-500/20" />
              </div>
           </div>
           <div className="flex-1 overflow-y-auto p-20 custom-scrollbar font-serif-sacred text-3xl leading-[2.4] text-zinc-200 text-justify">
              <div className="max-w-3xl mx-auto">
                {diffs.new}
              </div>
           </div>
        </div>
      </div>

      {/* Footer Legend */}
      <div className="p-8 bg-[#0c0c0e] border-t border-white/5 flex items-center justify-center gap-16">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-red-500/20 border border-red-500/40 rounded-full" />
          <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-600">Cinzas (Removido)</span>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-emerald-500/20 border border-emerald-500/40 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.2)]" />
          <span className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-600">Sopro (Adicionado)</span>
        </div>
      </div>
    </div>
  );
};

export default VersionDiff;
