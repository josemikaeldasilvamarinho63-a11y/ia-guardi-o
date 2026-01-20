
import React, { useState } from 'react';
import { 
  X, 
  Flame, 
  Wind, 
  Scroll, 
  Zap, 
  Target, 
  Save,
  CheckCircle2,
  Lock,
  Edit3,
  Layers,
  ShieldCheck,
  EyeOff,
  Activity,
  Anchor,
  Dna,
  Binary,
  ShieldAlert,
  Sliders,
  UserCheck,
  Clock,
  Loader2,
  FileText,
  Key
} from 'lucide-react';
import { SantuarioConfig, WritingVow, InterventionMode } from '../types';
import { geminiService } from '../services/geminiService';

interface SantuarioSettingsProps {
  isOpen: boolean;
  onClose: () => void;
  currentConfig: SantuarioConfig;
  onSave: (config: SantuarioConfig) => void;
}

const SantuarioSettings: React.FC<SantuarioSettingsProps> = ({ isOpen, onClose, currentConfig, onSave }) => {
  const [tempConfig, setTempConfig] = useState<SantuarioConfig>(currentConfig);
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const toggleFilter = (filter: string) => {
    const filters = tempConfig.enabledFilters || [];
    const newFilters = filters.includes(filter) 
      ? filters.filter(f => f !== filter) 
      : [...filters, filter];
    setTempConfig({...tempConfig, enabledFilters: newFilters});
  };

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      onSave(tempConfig);
      geminiService.updateConfig(tempConfig);
      setIsSaving(false);
      onClose();
    }, 800);
  };

  const wordTargets = [
    { value: '1000-2000', label: '1k - 2k', desc: 'Fragmento Ágil' },
    { value: '2000-3000', label: '2k - 3k', desc: 'Densidade Média' },
    { value: '2500', label: '2.5k', desc: 'Equilíbrio Sagrado' },
    { value: '3000-5000', label: '3k - 5k', desc: 'Rigor Afirmativo' },
    { value: '5000-8000', label: '5k - 8k', desc: 'Catedral de Granito' },
  ];

  const transcriptionLimits = [
    { value: 0, label: 'Livre', desc: 'Sem Selo' },
    { value: 2, label: 'Parte II', desc: 'Limite Médio' },
    { value: 4, label: 'Parte IV', desc: 'Limite Sagrado' },
    { value: 6, label: 'Parte VI', desc: 'Limite Rígido' },
    { value: 8, label: 'Parte VIII', desc: 'Hermético' },
  ];

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-6 sm:p-12 animate-in fade-in duration-500">
      <div className="absolute inset-0 bg-[#050505]/95 backdrop-blur-3xl" onClick={onClose} />
      
      <div className="relative w-full max-w-5xl bg-[#0c0c0e] border border-white/10 rounded-[4rem] shadow-[0_0_200px_rgba(0,0,0,1)] overflow-hidden flex flex-col max-h-[92vh] animate-in zoom-in-95 slide-in-from-bottom-12 duration-700">
        
        <div className="p-12 border-b border-white/5 flex items-center justify-between bg-gradient-to-r from-[#0f0f12] to-black">
          <div className="flex items-center gap-8">
            <div className="w-16 h-16 rounded-[2rem] bg-ember/10 flex items-center justify-center border border-ember/40 shadow-[0_0_30px_rgba(255,106,26,0.2)]">
              <Flame size={32} className="text-ember" />
            </div>
            <div>
              <h2 className="font-cinzel text-3xl tracking-[0.5em] font-black text-white uppercase drop-shadow-glow">O Santuário</h2>
              <p className="text-[10px] tracking-[0.4em] uppercase text-zinc-600 font-black mt-2">Configurações de Intervenção Sagrada</p>
            </div>
          </div>
          <button 
            onClick={onClose} 
            className="p-5 hover:bg-white/5 rounded-full text-zinc-600 hover:text-white transition-all active:scale-75 border border-transparent hover:border-white/10"
          >
            <X size={32} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-12 lg:p-16 custom-scrollbar space-y-20 pb-48">
          
          <section className="space-y-12">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-5">
                <FileText size={24} className="text-ember" />
                <h3 className="font-cinzel text-base tracking-[0.4em] font-black text-zinc-200 uppercase">Alvo de Extensão</h3>
              </div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-700 pl-11 font-bold">Defina a densidade colossal da transmutação.</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
              {wordTargets.map((target) => (
                <button 
                  key={target.value}
                  onClick={() => setTempConfig({...tempConfig, wordCountTarget: target.value as any})}
                  className={`p-8 rounded-[2.5rem] border-2 transition-all flex flex-col items-center gap-4 group text-center active:scale-95 ${tempConfig.wordCountTarget === target.value ? 'bg-ember/20 border-ember shadow-glow ring-2 ring-ember/30' : 'bg-zinc-900/40 border-white/5 text-zinc-600 hover:border-white/20'}`}
                >
                  <span className={`text-[12px] font-black uppercase tracking-[0.2em] transition-colors ${tempConfig.wordCountTarget === target.value ? 'text-white' : 'text-zinc-700'}`}>{target.label}</span>
                  <span className="text-[8px] uppercase tracking-widest font-black opacity-40 leading-tight">{target.desc}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-12">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-5">
                <Lock size={24} className="text-ember" />
                <h3 className="font-cinzel text-base tracking-[0.4em] font-black text-zinc-200 uppercase">Selo de Inviolabilidade</h3>
              </div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-700 pl-11 font-bold">Torne impossível a cópia do texto gerado além de certas partes.</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-5 gap-5">
              {transcriptionLimits.map((limit) => (
                <button 
                  key={limit.value}
                  onClick={() => setTempConfig({...tempConfig, sacredLockLimit: limit.value})}
                  className={`p-8 rounded-[2.5rem] border-2 transition-all flex flex-col items-center gap-4 group text-center active:scale-95 ${tempConfig.sacredLockLimit === limit.value ? 'bg-ember/20 border-ember shadow-glow ring-2 ring-ember/30' : 'bg-zinc-900/40 border-white/5 text-zinc-600 hover:border-white/20'}`}
                >
                  <Key size={18} className={tempConfig.sacredLockLimit === limit.value ? 'text-white' : 'text-zinc-800'} />
                  <span className={`text-[12px] font-black uppercase tracking-[0.2em] transition-colors ${tempConfig.sacredLockLimit === limit.value ? 'text-white' : 'text-zinc-700'}`}>{limit.label}</span>
                  <span className="text-[8px] uppercase tracking-widest font-black opacity-40 leading-tight">{limit.desc}</span>
                </button>
              ))}
            </div>
          </section>

          <section className="space-y-12">
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-5">
                <ShieldAlert size={24} className="text-ember" />
                <h3 className="font-cinzel text-base tracking-[0.4em] font-black text-zinc-200 uppercase">Filtros de IA</h3>
              </div>
              <p className="text-[10px] uppercase tracking-[0.3em] text-zinc-700 pl-11 font-bold">Defina os pilares do escrutínio do Guardião.</p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              <FilterToggle 
                label="Silêncio" 
                active={(tempConfig.enabledFilters || []).includes('SILENCE')} 
                onClick={() => toggleFilter('SILENCE')} 
                icon={<EyeOff size={18}/>}
                description="Subtexto Profundo"
              />
              <FilterToggle 
                label="Economia" 
                active={(tempConfig.enabledFilters || []).includes('ECONOMY')} 
                onClick={() => toggleFilter('ECONOMY')} 
                icon={<Target size={18}/>}
                description="Corte de Excessos"
              />
              <FilterToggle 
                label="Permanência" 
                active={(tempConfig.enabledFilters || []).includes('PERMANENCE')} 
                onClick={() => toggleFilter('PERMANENCE')} 
                icon={<Clock size={18}/>}
                description="Ritual e Imersão"
              />
              <FilterToggle 
                label="Custo" 
                active={(tempConfig.enabledFilters || []).includes('COST')} 
                onClick={() => toggleFilter('COST')} 
                icon={<Anchor size={18}/>}
                description="Peso Narrativo"
              />
              <FilterToggle 
                label="Anatomia" 
                active={(tempConfig.enabledFilters || []).includes('ANATOMY')} 
                onClick={() => toggleFilter('ANATOMY')} 
                icon={<Dna size={18}/>}
                description="Verdade Corpórea"
              />
              <FilterToggle 
                label="Ritmo" 
                active={(tempConfig.enabledFilters || []).includes('RHYTHM')} 
                onClick={() => toggleFilter('RHYTHM')} 
                icon={<Wind size={18}/>}
                description="Cadência da Alma"
              />
              <FilterToggle 
                label="Psique" 
                active={(tempConfig.enabledFilters || []).includes('HERO_TRUTH')} 
                onClick={() => toggleFilter('HERO_TRUTH')} 
                icon={<UserCheck size={18}/>}
                description="Verdade do Herói"
              />
            </div>
          </section>

          <div className="grid lg:grid-cols-2 gap-16">
            <section className="space-y-10">
              <div className="flex items-center gap-5">
                <Lock size={24} className="text-ember" />
                <h3 className="font-cinzel text-base tracking-[0.4em] font-black text-zinc-200 uppercase">Selo de Intervenção</h3>
              </div>
              <div className="grid grid-cols-1 gap-5">
                <SettingCardExtended 
                  icon={<EyeOff size={20}/>}
                  title="Leitura Crítica"
                  description="Diagnóstico puro sem alteração."
                  active={tempConfig.interventionMode === InterventionMode.LEITURA_CRITICA}
                  onClick={() => setTempConfig({...tempConfig, interventionMode: InterventionMode.LEITURA_CRITICA})}
                />
                <SettingCardExtended 
                  icon={<Edit3 size={20}/>}
                  title="Edição Assistida"
                  description="Ajustes de sonoridade e gume."
                  active={tempConfig.interventionMode === InterventionMode.EDICAO_ASSISTIDA}
                  onClick={() => setTempConfig({...tempConfig, interventionMode: InterventionMode.EDICAO_ASSISTIDA})}
                />
                <SettingCardExtended 
                  icon={<Layers size={20}/>}
                  title="Transmutação"
                  description="Reescrita parcial autorizada."
                  active={tempConfig.interventionMode === InterventionMode.SUBSTITUICAO_AUTORIZADA}
                  onClick={() => setTempConfig({...tempConfig, interventionMode: InterventionMode.SUBSTITUICAO_AUTORIZADA})}
                />
              </div>
            </section>

            <section className="space-y-10">
              <div className="flex items-center gap-5">
                <Zap size={24} className="text-ember" />
                <h3 className="font-cinzel text-base tracking-[0.4em] font-black text-zinc-200 uppercase">Profundidade da IA</h3>
              </div>
              <div className="grid grid-cols-1 gap-5">
                <SettingCardExtended 
                  icon={<Wind size={20}/>}
                  title="Resposta Ágil"
                  description="Foco em velocidade e clareza."
                  active={tempConfig.thinkingBudget === 0}
                  onClick={() => setTempConfig({...tempConfig, thinkingBudget: 0})}
                />
                <SettingCardExtended 
                  icon={<Flame size={20}/>}
                  title="Análise Ponderada"
                  description="Esforço mediano de raciocínio."
                  active={tempConfig.thinkingBudget === 16000}
                  onClick={() => setTempConfig({...tempConfig, thinkingBudget: 16000})}
                />
                <SettingCardExtended 
                  icon={<Target size={20}/>}
                  title="Escrutínio Máximo (Gemini 3 Pro)"
                  description="Exaustão de todos os princípios (32768 tokens)."
                  active={tempConfig.thinkingBudget === 32768}
                  onClick={() => setTempConfig({...tempConfig, thinkingBudget: 32768})}
                />
              </div>
            </section>
          </div>
        </div>

        <div className="p-12 bg-black border-t border-white/5 flex justify-end gap-6 shadow-4xl relative z-50">
          <button 
            onClick={onClose} 
            className="px-12 py-5 bg-zinc-900 text-zinc-500 text-[11px] font-black uppercase tracking-[0.4em] rounded-2xl hover:bg-zinc-800 hover:text-white transition-all active:scale-95"
          >
            Abortar
          </button>
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="px-16 py-5 bg-ember text-white text-[11px] font-black uppercase tracking-[0.4em] rounded-2xl shadow-[0_15px_40px_rgba(255,106,26,0.4)] hover:scale-105 active:scale-95 transition-all flex items-center gap-4 disabled:opacity-50 disabled:grayscale"
          >
            {isSaving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />} 
            {isSaving ? 'Aplicando Selos...' : 'Consagrar Alterações'}
          </button>
        </div>
      </div>
    </div>
  );
};

const FilterToggle = ({ label, active, onClick, icon, description }: any) => (
  <button 
    onClick={onClick} 
    className={`p-8 rounded-[2.5rem] border-2 transition-all flex flex-col items-center gap-5 group text-center active:scale-90 ${active ? 'bg-ember/20 border-ember shadow-[0_0_30px_rgba(255,106,26,0.15)] text-white ring-2 ring-ember/30' : 'bg-[#0c0c0e] border-white/5 text-zinc-700 hover:border-white/20 hover:text-zinc-400'}`}
  >
    <div className={`p-4 rounded-2xl transition-all shadow-xl ${active ? 'bg-ember text-white scale-110' : 'bg-zinc-900 group-hover:bg-zinc-800'}`}>
      {icon}
    </div>
    <div className="flex flex-col gap-2">
      <span className={`text-[11px] font-black uppercase tracking-[0.2em] transition-colors ${active ? 'text-white' : 'text-zinc-600'}`}>{label}</span>
      <span className="text-[8px] uppercase tracking-widest opacity-40 font-black leading-tight">{description}</span>
    </div>
  </button>
);

const SettingCardExtended = ({ icon, title, description, active, onClick }: any) => (
  <button 
    onClick={onClick} 
    className={`w-full p-8 rounded-[2.5rem] border transition-all flex items-center gap-8 group text-left active:scale-[0.98] ${active ? 'bg-ember/15 border-ember/60 shadow-[0_0_40px_rgba(255,106,26,0.1)] ring-1 ring-ember/30' : 'bg-[#0c0c0e] border-white/5 hover:border-white/20'}`}
  >
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-all shrink-0 shadow-2xl ${active ? 'bg-ember text-white scale-110 drop-shadow-glow' : 'bg-zinc-900 text-zinc-700 group-hover:text-zinc-400'}`}>
      {icon}
    </div>
    <div className="flex flex-col gap-2">
      <span className={`text-[12px] font-black uppercase tracking-[0.3em] ${active ? 'text-white' : 'text-zinc-500'}`}>{title}</span>
      <span className={`text-[10px] uppercase tracking-widest font-bold ${active ? 'text-ember/70' : 'text-zinc-700'}`}>{description}</span>
    </div>
    {active && (
      <div className="ml-auto w-4 h-4 rounded-full bg-ember shadow-glow animate-pulse" />
    )}
  </button>
);

export default SantuarioSettings;
