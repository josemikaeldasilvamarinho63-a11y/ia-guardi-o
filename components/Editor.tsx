import React, { useState } from 'react';
import { Flame, CheckCircle2, ShieldCheck, AlertTriangle, Sparkles, Save, ShieldAlert, Copy, Check } from 'lucide-react';

interface EditorProps {
  value: string;
  onChange: (val: string) => void;
  title: string;
  onTitleChange: (val: string) => void;
  isReading?: boolean;
  isDirty?: boolean;
}

const Editor: React.FC<EditorProps> = ({ value, onChange, title, onTitleChange, isReading, isDirty }) => {
  const [copied, setCopied] = useState(false);
  const safeValue = value || '';
  const safeTitle = title || '';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(safeValue);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error("Erro ao copiar manuscrito", err);
    }
  };

  if (isReading) {
    const firstLetter = safeValue.charAt(0);
    const restOfText = safeValue.slice(1);

    return (
      <div className="fade-in max-w-4xl mx-auto w-full pb-96 px-8 md:px-0">
        <header className="mb-48 text-center animate-in fade-in slide-in-from-top-20 duration-1000">
          <h1 className="font-cinzel text-5xl md:text-8xl tracking-[0.4em] text-white font-black drop-shadow-glow leading-tight mb-16 selection:bg-ember uppercase">
            {safeTitle || 'Fragmento Inominado'}
          </h1>
          <div className="w-32 h-1 bg-ember mx-auto rounded-full shadow-[0_0_30px_rgba(255,106,26,0.6)]" />
        </header>
        
        <div className="relative text-zinc-200 text-3xl md:text-[2.6rem] leading-[2.6] font-serif-sacred whitespace-pre-wrap font-normal text-justify tracking-wide selection:bg-ember/30 animate-in fade-in slide-in-from-bottom-10 duration-1000 delay-300">
          {safeValue ? (
            <>
              <span className="float-left text-[12rem] md:text-[16rem] leading-[0.8] font-cinzel font-black text-ember mr-8 mt-4 select-none drop-shadow-[0_10px_30px_rgba(255,106,26,0.3)]">
                {firstLetter}
              </span>
              {restOfText}
            </>
          ) : (
            <p className="text-zinc-800 italic text-center text-2xl pt-20">O silêncio absoluto domina este panteão. As palavras aguardam o sopro da vida.</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full bg-[#050505] selection:bg-ember/40 overflow-hidden relative">
      {/* Barra de Escrutínio Superior com Animação de Fluxo */}
      <div className={`h-2.5 w-full absolute top-0 left-0 z-[60] transition-all duration-1000 overflow-hidden ${isDirty ? 'bg-ember/20' : 'bg-white/5 opacity-10'}`}>
        {isDirty && <div className="h-full w-1/3 bg-ember shadow-[0_0_40px_rgba(255,106,26,1)] animate-[flow_2s_infinite_linear]" />}
      </div>

      <style>{`
        @keyframes flow {
          from { transform: translateX(-100%); }
          to { transform: translateX(300%); }
        }
        @keyframes aura-glow {
          0%, 100% { filter: drop-shadow(0 0 10px rgba(255,106,26,0.5)); transform: scale(1); }
          50% { filter: drop-shadow(0 0 25px rgba(255,106,26,0.9)); transform: scale(1.05); }
        }
      `}</style>

      <div className="flex-1 overflow-y-auto custom-scrollbar px-12 md:px-32 pt-28 pb-80">
        <div className="max-w-4xl mx-auto">
          {/* Header de Título Estilizado */}
          <div className="mb-40 relative group">
            <div className="flex flex-col md:flex-row md:items-end gap-10 relative z-10">
              
              {/* Ícone de Chama Sagrada */}
              <div className="relative shrink-0 mb-2 md:mb-0">
                <div className={`w-24 h-24 rounded-3xl border-2 transition-all duration-1000 flex items-center justify-center ${isDirty ? 'bg-ember/15 border-ember shadow-glow animate-[aura-glow_3s_infinite]' : 'bg-zinc-900 border-white/5 opacity-30'}`}>
                   <Flame size={48} className={`transition-all duration-1000 ${isDirty ? 'text-ember drop-shadow-glow' : 'text-zinc-700'}`} />
                </div>
                {isDirty && <Sparkles size={20} className="absolute -top-3 -right-3 text-ember-bright animate-pulse" />}
              </div>

              {/* Campo de Título Sagrado */}
              <div className="flex-1 relative">
                <div className="flex items-center justify-between mb-4">
                  <span className={`text-[10px] font-black uppercase tracking-[0.5em] transition-colors duration-1000 ${isDirty ? 'text-ember' : 'text-zinc-800'}`}>
                    Identidade do Fragmento
                  </span>
                  {isDirty && <span className="text-[9px] font-bold text-ember animate-pulse tracking-[0.2em] uppercase">Vulnerável à Mudança</span>}
                </div>
                <input
                  type="text"
                  value={safeTitle}
                  onChange={(e) => onTitleChange(e.target.value)}
                  placeholder="NOMEIE SEU DESTINO..."
                  className="w-full bg-transparent font-cinzel text-5xl md:text-8xl tracking-[0.2em] text-white placeholder:text-zinc-900 focus:outline-none py-4 uppercase font-black transition-all duration-1000 selection:bg-white/10"
                />
                <div className={`w-full h-[4px] mt-4 transition-all duration-1000 rounded-full ${isDirty ? 'bg-ember shadow-[0_0_30px_rgba(255,106,26,0.6)]' : 'bg-white/5'}`} />
              </div>

              {/* Selo de Conservação Lateral */}
              <div className={`hidden lg:flex flex-col items-center justify-center gap-4 px-10 py-8 rounded-[3rem] border-2 transition-all duration-1000 min-w-[180px] ${
                isDirty 
                ? 'bg-ember/5 border-ember/60 shadow-[0_30px_60px_rgba(0,0,0,0.4)]' 
                : 'bg-zinc-900/40 border-white/5 text-zinc-800 opacity-20'
              }`}>
                {isDirty ? (
                  <ShieldAlert size={40} className="text-ember animate-pulse" />
                ) : (
                  <ShieldCheck size={40} className="text-emerald-500" />
                )}
                <div className="text-center">
                  <span className={`text-[11px] font-black uppercase tracking-[0.4em] transition-colors ${isDirty ? 'text-ember' : 'text-zinc-600'}`}>
                    {isDirty ? 'EFÊMERO' : 'CONSERVADO'}
                  </span>
                  <div className="w-12 h-0.5 bg-current mx-auto mt-2 opacity-20" />
                </div>
              </div>
            </div>
          </div>

          {/* Editor Body */}
          <div className="relative">
            <textarea
              value={safeValue}
              onChange={(e) => onChange(e.target.value)}
              className="w-full min-h-[75vh] bg-transparent text-zinc-100 font-serif-sacred text-2xl md:text-[2.75rem] leading-[2.4] focus:outline-none resize-none placeholder:italic placeholder:text-zinc-900 caret-ember transition-colors duration-700 font-normal tracking-wide selection:bg-ember/25"
              placeholder="Inicie o sacrifício das palavras..."
              spellCheck={false}
            />
          </div>
        </div>
      </div>

      {/* Floating Status Bar - Reforço visual do estado dirty */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex items-center z-30 scale-125 transition-transform hover:scale-[1.3]">
        <div className={`px-10 md:px-14 py-6 bg-[#0c0c0e]/95 border-2 rounded-full backdrop-blur-3xl shadow-[0_40px_100px_rgba(0,0,0,0.9)] flex items-center gap-8 md:gap-12 group transition-all duration-700 ${
          isDirty 
          ? 'border-ember shadow-[0_0_70px_rgba(255,106,26,0.45)] ring-4 ring-ember/20' 
          : 'border-white/10'
        }`}>
          <div className="flex items-center gap-5 pr-8 md:pr-10 border-r border-white/5">
            <div className={`transition-all duration-500 ${isDirty ? 'text-ember animate-pulse' : 'text-emerald-500'}`}>
              {isDirty ? <Save size={20} className="animate-bounce" /> : <ShieldCheck size={20} />}
            </div>
            <span className={`text-[11px] font-black tracking-[0.5em] uppercase transition-colors ${isDirty ? 'text-ember drop-shadow-glow' : 'text-emerald-500/80'}`}>
              {isDirty ? 'INSALVO' : 'LITÚRGICO'}
            </span>
          </div>
          
          <div className="flex items-center gap-5 pr-8 md:pr-10 border-r border-white/5">
            <span className={`font-black text-4xl tabular-nums tracking-tighter transition-all group-hover:scale-110 ${isDirty ? 'text-ember drop-shadow-glow' : 'text-white'}`}>
              {safeValue.trim() ? safeValue.trim().split(/\s+/).length : 0}
            </span>
            <span className="text-[10px] font-black tracking-[0.5em] uppercase text-zinc-600 group-hover:text-zinc-400 transition-colors">Fragmentos</span>
          </div>

          <button 
            onClick={handleCopy}
            className={`p-4 rounded-2xl transition-all active:scale-90 ${copied ? 'bg-emerald-500 text-white shadow-[0_0_20px_rgba(16,185,129,0.5)]' : 'bg-white/5 text-zinc-500 hover:text-white hover:bg-white/10'}`}
            title="Copiar Manuscrito Completo"
          >
            {copied ? <Check size={20} /> : <Copy size={20} />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Editor;