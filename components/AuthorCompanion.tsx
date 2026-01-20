
import React, { useState, useEffect, useRef } from 'react';
import { DialogueMessage, InterventionMode, ProjectFile } from '../types';
import { geminiService } from '../services/geminiService';
import { 
  Send, Eye, Edit3, Layers, Flame, Sparkles, X, Bot, Settings, 
  Loader2, User, Globe, ExternalLink, Database, LogOut, Zap, AlertTriangle, RefreshCw,
  Book, FileDigit, FileType, FileText, ChevronDown, ChevronUp, Skull, Lock, Copy, Check
} from 'lucide-react';

interface AuthorCompanionProps {
  currentContent: string;
  onApplyRefinement: (text: string) => void;
  onOpenSantuario?: () => void;
  onClose?: () => void;
  initialMessages?: DialogueMessage[];
  onMessagesUpdate?: (messages: DialogueMessage[]) => void;
  projectContext?: string;
  projectDescription?: string;
  projectName?: string;
  activeProjectFiles?: ProjectFile[];
}

const AuthorCompanion: React.FC<AuthorCompanionProps> = ({ 
  currentContent, onApplyRefinement, onOpenSantuario, onClose, 
  initialMessages, onMessagesUpdate, projectContext, projectDescription, projectName,
  activeProjectFiles = []
}) => {
  // Inicializa o estado já com as mensagens passadas, permitindo "entrar" na conversa
  const [messages, setMessages] = useState<DialogueMessage[]>(() => initialMessages || []);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorState, setErrorState] = useState<string | null>(null);
  const [showKnowledge, setShowKnowledge] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const hasContent = currentContent && currentContent.trim().length > 0;

  // Ao montar o componente, reseta o chat do serviço para forçar a criação de um novo contexto com o histórico carregado
  useEffect(() => {
    geminiService.resetChat();
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (overrideText?: string) => {
    const text = (overrideText || input).trim();
    if (!text || loading) return;

    setErrorState(null);
    const userMsg: DialogueMessage = { role: 'user', text };
    const newHistory = [...messages, userMsg];
    
    // Atualiza localmente e notifica o App.tsx para persistir no localStorage
    setMessages(newHistory);
    if (onMessagesUpdate) onMessagesUpdate(newHistory);
    
    setInput('');
    setLoading(true);
    
    try {
      const response = await geminiService.sendMessageToCompanion(
        text, projectDescription, projectContext, currentContent, newHistory
      );
      const finalHistory = [...newHistory, response];
      setMessages(finalHistory);
      if (onMessagesUpdate) onMessagesUpdate(finalHistory);
    } catch (e: any) {
      setErrorState(e.message);
      const errorMsg: DialogueMessage = { role: 'model', text: `O vácuo permaneceu em silêncio. Motivo: ${e.message}` };
      const finalHistory = [...newHistory, errorMsg];
      setMessages(finalHistory);
      if (onMessagesUpdate) onMessagesUpdate(finalHistory);
    } finally {
      setLoading(false);
    }
  };

  const handleRetryLast = () => {
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMessage) {
      handleSend(lastUserMessage.text);
    }
  };

  const handleInquisition = () => {
    if (!hasContent) return;
    const text = `EXECUTE INQUISIÇÃO TOTAL: Transmute este manuscrito para o alvo de ${geminiService.config.wordCountTarget} palavras. Aplique o Grilhão Literário V40.1. ESTRUTURE O TEXTO RIGOROSAMENTE EM PARTES (PARTE I, PARTE II...).`;
    handleSend(text);
  };

  const getCleanText = (text: string) => {
    const limit = geminiService.config.sacredLockLimit;
    if (limit <= 0) return text;

    const parts = text.split(/PARTE\s+(?:I|II|III|IV|V|VI|VII|VIII|IX|X)/i);
    const matches = text.match(/PARTE\s+(?:I|II|III|IV|V|VI|VII|VIII|IX|X)/gi);
    
    let allowedText = parts[0];
    if (matches) {
      for (let i = 0; i < Math.min(limit, matches.length); i++) {
        allowedText += matches[i] + parts[i+1];
      }
    }
    return allowedText;
  };

  const handleCopyClean = async (text: string, msgIndex: number) => {
    const cleanText = getCleanText(text);
    try {
      await navigator.clipboard.writeText(cleanText);
      setCopiedId(msgIndex);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error("Falha ao extrair texto", err);
    }
  };

  const handleCopySacred = (e: React.ClipboardEvent, text: string) => {
    const limit = geminiService.config.sacredLockLimit;
    if (limit <= 0) return;

    const allowedText = getCleanText(text);
    const selection = window.getSelection()?.toString() || "";
    
    if (selection.length > allowedText.length || !allowedText.includes(selection)) {
      e.preventDefault();
      const sacredWarning = `[BLOQUEIO DO GUARDIÃO]: Limite sagrado Parte ${limit} atingido.`;
      e.clipboardData.setData('text/plain', allowedText + "\n\n" + sacredWarning);
      alert("Cópia limitada à Parte " + limit + " pelo Selo de Inviolabilidade.");
    }
  };

  const renderProtectedRefinement = (text: string) => {
    const limit = geminiService.config.sacredLockLimit;
    const parts = text.split(/(PARTE\s+(?:I|II|III|IV|V|VI|VII|VIII|IX|X))/gi);
    
    let currentPartIndex = 0;
    
    return (
      <div 
        onCopy={(e) => handleCopySacred(e, text)}
        onContextMenu={(e) => e.preventDefault()}
        className="bg-black/60 p-6 rounded-2xl border border-white/5 text-[16px] text-zinc-100 leading-relaxed font-serif-sacred shadow-inner relative"
      >
        {parts.map((segment, idx) => {
          if (segment.match(/PARTE\s+(?:I|II|III|IV|V|VI|VII|VIII|IX|X)/i)) {
            currentPartIndex++;
          }
          const isForbidden = limit > 0 && currentPartIndex > limit;
          return (
            <span key={idx} className={`transition-all duration-1000 ${isForbidden ? 'blur-[4px] opacity-20 select-none pointer-events-none' : ''}`}>
              {segment}
            </span>
          );
        })}
        {limit > 0 && (
          <div className="absolute bottom-4 right-6 flex items-center gap-2 text-[8px] font-black uppercase text-ember animate-pulse">
            <Lock size={10} /> Selo Ativo: Parte {limit}
          </div>
        )}
      </div>
    );
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <FileDigit size={12} />;
      case 'docx': return <Book size={12} />;
      case 'md': return <FileType size={12} />;
      default: return <FileText size={12} />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#000000] border-l border-white/10 shadow-4xl overflow-hidden font-inter">
      <div className="p-5 border-b border-white/5 bg-black/60 backdrop-blur-xl z-[80]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-xl bg-ember/10 flex items-center justify-center border border-ember/30 text-ember shadow-glow">
              <Flame size={18} />
            </div>
            <div>
              <h2 className="text-[11px] font-black tracking-widest uppercase text-white">Guardião do Fogo</h2>
              <div className="flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${errorState ? 'bg-red-500' : 'bg-emerald-500 animate-pulse'}`} />
                <span className="text-[9px] text-zinc-600 uppercase font-black tracking-tighter">
                  {errorState ? 'Canal Instável' : 'Sintonizado ao Oráculo'}
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
             <button onClick={onOpenSantuario} className="p-2 text-zinc-600 hover:text-white transition-all"><Settings size={18}/></button>
             <button onClick={onClose} className="p-2.5 bg-zinc-900 rounded-xl text-zinc-500 hover:text-white border border-white/5 hover:bg-white/10 transition-all"><X size={18}/></button>
          </div>
        </div>

        <div className="mt-2">
          <button 
            onClick={() => setShowKnowledge(!showKnowledge)}
            className="w-full flex items-center justify-between px-3 py-2 bg-white/5 border border-white/5 rounded-lg text-[9px] font-black uppercase tracking-widest text-zinc-500 hover:text-white hover:bg-white/10 transition-all"
          >
            <div className="flex items-center gap-2">
              <Database size={12} className={activeProjectFiles.length > 0 ? 'text-ember' : ''} />
              Fundamentos Ingeridos ({activeProjectFiles.length})
            </div>
            {showKnowledge ? <ChevronUp size={12}/> : <ChevronDown size={12}/>}
          </button>
          
          {showKnowledge && (
            <div className="mt-2 space-y-1 max-h-32 overflow-y-auto custom-scrollbar animate-in slide-in-from-top-2">
              {activeProjectFiles.length === 0 ? (
                <p className="text-[9px] text-zinc-700 italic p-2">Nenhum fundamento consagrado.</p>
              ) : (
                activeProjectFiles.map(file => (
                  <div key={file.id} className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/50 rounded-md border border-white/5 text-[10px] text-zinc-400">
                    <span className="shrink-0">{getFileIcon(file.type)}</span>
                    <span className="truncate flex-1">{file.name}</span>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 custom-scrollbar bg-[#050505]">
        {messages.length === 0 && !loading && (
          <div className="py-20 text-center animate-in fade-in zoom-in duration-700">
            <div className="w-20 h-20 mx-auto mb-8 relative">
              <div className="absolute inset-0 bg-ember/20 blur-3xl rounded-full animate-pulse" />
              <Flame size={80} className="text-ember relative z-10 drop-shadow-glow" />
            </div>
            <h3 className="font-cinzel text-xl font-black text-white uppercase tracking-widest mb-4">Círculo de {projectName || 'Novo Altar'}</h3>
            <p className="text-zinc-500 font-serif-sacred italic text-lg max-w-xs mx-auto mb-10 leading-relaxed">O oráculo aguarda o manuscrito para a extração limpa.</p>
            <button 
              onClick={handleInquisition}
              disabled={!hasContent}
              className={`p-5 border rounded-2xl text-left transition-all group flex items-start gap-4 mx-auto ${hasContent ? 'bg-ember/10 border-ember/30 hover:bg-ember/20 shadow-glow cursor-pointer' : 'bg-zinc-950 border-white/5 opacity-30 cursor-not-allowed'}`}
            >
              <Skull size={20} className={`${hasContent ? 'text-ember animate-pulse' : 'text-zinc-800'} mt-1 shrink-0`} />
              <div>
                <p className={`text-[10px] font-black uppercase tracking-widest mb-1 ${hasContent ? 'text-ember' : 'text-zinc-800'}`}>Inquisição Total</p>
                <p className="text-xs text-zinc-600 font-serif-sacred italic">Transmutação integral com cópia segura.</p>
              </div>
            </button>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex flex-col gap-2 ${msg.role === 'user' ? 'items-end' : 'items-start'} animate-in slide-in-from-bottom-2`}>
            <div className={`flex gap-3 max-w-[92%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`shrink-0 w-8 h-8 rounded-lg flex items-center justify-center border transition-all ${msg.role === 'user' ? 'bg-zinc-900 border-white/10 text-zinc-700' : 'bg-ember/10 border-ember/30 text-ember shadow-glow'}`}>
                {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
              </div>
              <div className={`p-4 rounded-2xl border ${msg.role === 'user' ? 'bg-[#121214] border-white/10 text-zinc-200' : 'bg-[#08080a] border-white/5 text-zinc-300 italic font-serif-sacred'}`}>
                <div className="text-[15px] leading-relaxed whitespace-pre-wrap">{msg.text}</div>
                
                {msg.refinement && (
                  <div className="mt-5 pt-5 border-t border-white/10 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest text-ember">
                        <Sparkles size={12} /> Manuscrito Extraível
                      </div>
                      <button 
                        onClick={() => handleCopyClean(msg.refinement!, i)}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${copiedId === i ? 'bg-emerald-500 text-white shadow-glow' : 'bg-white/5 text-zinc-500 hover:text-white hover:bg-white/10 border border-white/5'}`}
                      >
                        {copiedId === i ? <Check size={12}/> : <Copy size={12}/>}
                        {copiedId === i ? 'Extraído' : 'Cópia Limpa'}
                      </button>
                    </div>
                    {renderProtectedRefinement(msg.refinement)}
                    <button 
                      onClick={() => onApplyRefinement(msg.refinement!)} 
                      className="w-full py-3 bg-ember text-white text-[10px] font-black uppercase tracking-[0.2em] rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all shadow-glow"
                    >
                      Absorver Transmutação
                    </button>
                  </div>
                )}
                
                {msg.sources && (
                  <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap gap-2">
                    {msg.sources.map((s, idx) => (
                      <a key={idx} href={s.uri} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 px-2 py-1 bg-white/5 rounded text-[8px] text-zinc-500 border border-white/5">
                        <Globe size={10} /> {s.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}

        {errorState && (
          <div className="mx-4 p-4 bg-red-500/10 border border-red-500/30 rounded-2xl flex flex-col gap-3">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle size={18} />
              <span className="text-xs font-bold uppercase tracking-widest">Canal Instável</span>
            </div>
            <button onClick={handleRetryLast} className="py-2 bg-red-500/20 text-red-400 text-[10px] font-black uppercase tracking-widest rounded-xl"><RefreshCw size={12} className="inline mr-2"/> Re-invocar</button>
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-3 text-zinc-600 px-4 py-2 animate-pulse">
            <Loader2 size={16} className="animate-spin text-ember"/> 
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Inquisição Total...</span>
          </div>
        )}
      </div>

      <div className="p-5 border-t border-white/10 bg-black">
        <div className="relative flex items-center gap-3">
          <textarea 
            value={input} 
            onChange={e => setInput(e.target.value)} 
            placeholder="Comande o Oráculo..." 
            rows={1} 
            className="flex-1 bg-zinc-900/50 border border-white/10 rounded-2xl px-5 py-4 text-sm text-white focus:outline-none focus:border-ember/40 resize-none max-h-32 custom-scrollbar transition-all"
            onKeyDown={(e) => { if(e.key === 'Enter' && !e.shiftKey) e.preventDefault(); }}
          />
          <div className="flex flex-col gap-2">
            <button onClick={() => handleSend()} disabled={loading || !input.trim()} className="w-14 h-14 rounded-2xl bg-ember text-white flex items-center justify-center shadow-glow disabled:opacity-30"><Send size={20}/></button>
            <button onClick={handleInquisition} disabled={loading || !hasContent} className={`w-14 h-14 rounded-2xl border flex items-center justify-center ${hasContent ? 'bg-zinc-900 border-white/10 text-ember' : 'opacity-20 cursor-not-allowed'}`}><Skull size={20}/></button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthorCompanion;
