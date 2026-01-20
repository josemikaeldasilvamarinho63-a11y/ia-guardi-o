
import React from 'react';
import { ReviewResponse, ReviewMode } from '../types';
import { AlertCircle, CheckCircle2, Quote, Anchor, Zap, Activity, Sparkles, ShieldCheck, Skull } from 'lucide-react';

interface ReviewOutputProps {
  review: ReviewResponse;
  mode: ReviewMode;
  onApplyRefinement?: (newText: string) => void;
}

const ReviewOutput: React.FC<ReviewOutputProps> = ({ review, mode, onApplyRefinement }) => {
  const isApproved = review.verdict === 'APPROVED';

  return (
    <div className="space-y-48 py-32 px-12 fade-in max-w-6xl mx-auto pb-80">
      {/* Verdict Banner - Majestic Contrast */}
      <div className={`relative p-24 md:p-32 border-l-[24px] rounded-[5rem] flex flex-col md:flex-row items-center gap-16 md:gap-24 shadow-4xl overflow-hidden transition-all duration-1000 ${
        isApproved 
          ? 'border-emerald-600 bg-emerald-600/5 shadow-emerald-500/10' 
          : 'border-ember bg-ember/5 shadow-ember/20'
      }`}>
        <div className={`absolute top-0 right-0 p-16 opacity-[0.03] transition-transform duration-1000 hover:scale-110 ${isApproved ? 'text-emerald-500' : 'text-ember'}`}>
           {isApproved ? <ShieldCheck size={400} /> : <Skull size={400} />}
        </div>
        
        <div className={`shrink-0 w-48 h-48 rounded-[2.5rem] flex items-center justify-center border-8 relative z-10 transition-all duration-1000 ${
           isApproved ? 'border-emerald-600/40 text-emerald-500 bg-emerald-500/10' : 'border-ember/40 text-ember bg-ember/10'
        }`}>
          {isApproved ? <CheckCircle2 size={96} /> : <AlertCircle size={96} />}
        </div>
        
        <div className="relative z-10 text-center md:text-left">
          <h3 className="font-cinzel text-5xl md:text-7xl tracking-[0.6em] text-white font-black uppercase mb-10 drop-shadow-4xl">
            {isApproved ? 'Obra Consagrada' : 'Escrutínio de Fogo'}
          </h3>
          <p className="text-3xl md:text-4xl text-zinc-300 font-serif-sacred italic leading-relaxed tracking-wide">
            {isApproved 
              ? 'As chamas purificaram suas linhas. A verdade narrativa reside nestas palavras.' 
              : 'O Guardião encontrou mentiras e supérfluos que obscurecem sua obra. O sacrifício é necessário.'}
          </p>
        </div>
      </div>

      {/* Diagnosis - High Immersive Contrast */}
      <section className="relative group animate-in slide-in-from-bottom-20 duration-1000">
        <div className="flex items-center gap-10 mb-20 px-10">
          <Activity size={48} className="text-ember animate-pulse" />
          <h4 className="font-cinzel text-xl md:text-2xl text-zinc-100 tracking-[0.8em] uppercase font-black border-b-4 border-ember/40 pb-4">Anatomia da Verdade</h4>
        </div>
        
        <div className="relative">
          <div className="absolute -top-16 -left-16 w-32 h-32 bg-[#050505] border-4 border-white/20 rounded-[2.5rem] flex items-center justify-center shadow-4xl z-20 group-hover:scale-110 group-hover:border-ember/60 transition-all duration-700">
            <Quote size={64} className="text-ember" />
          </div>
          
          <div className="font-serif-sacred text-5xl md:text-7xl text-white leading-[2.6] italic p-24 md:p-32 bg-[#0c0c0e] border-2 border-white/10 rounded-[6rem] shadow-[inset_0_40px_100px_rgba(0,0,0,0.9)] selection:bg-ember/40 transition-all duration-1000 group-hover:border-ember/20 tracking-wide">
            {review.analysis}
          </div>
        </div>
      </section>

      {/* Grid: Suggestions & Emotional Cost - Balanced Hierarchy */}
      <div className="grid lg:grid-cols-2 gap-24">
        <div className="bg-[#111114] border-2 border-white/5 p-24 rounded-[6rem] shadow-[0_40px_100px_rgba(0,0,0,0.8)] transition-all duration-700 hover:border-ember/30 group">
           <h5 className="font-cinzel text-xl text-zinc-100 tracking-[0.7em] uppercase font-black flex items-center gap-10 mb-24 border-b-2 border-white/10 pb-8">
             <Zap size={40} className="text-ember group-hover:animate-bounce" /> Cicatrizes Sugeridas
           </h5>
           <ul className="space-y-16">
             {review.suggestions.map((s, i) => (
               <li key={i} className="flex gap-12 text-3xl md:text-4xl text-zinc-300 leading-relaxed group/item items-start">
                 <div className="w-20 h-20 rounded-3xl bg-zinc-900 border-2 border-white/10 flex items-center justify-center shrink-0 group-hover/item:bg-ember group-hover/item:border-ember group-hover/item:text-white transition-all duration-500 shadow-2xl">
                    <span className="font-black text-3xl tabular-nums tracking-tighter">{i+1}</span>
                 </div>
                 <span className="group-hover/item:text-zinc-100 transition-colors pt-3 tracking-wide">{s}</span>
               </li>
             ))}
           </ul>
        </div>

        <div className="p-24 bg-ember/[0.03] border-4 border-ember/10 rounded-[6rem] flex flex-col justify-center items-center shadow-[0_40px_100px_rgba(255,106,26,0.05)] text-center relative overflow-hidden group transition-all duration-1000 hover:border-ember/30 hover:bg-ember/[0.05]">
           <div className="absolute top-0 right-0 p-16 opacity-5 transition-transform duration-1000 group-hover:scale-[1.15] group-hover:rotate-12">
              <Anchor size={360} />
           </div>
           <h5 className="font-cinzel text-xl text-ember tracking-[0.7em] uppercase font-black mb-20 relative z-10 drop-shadow-glow">O Custo do Leitor</h5>
           <p className="font-serif-sacred text-5xl md:text-6xl text-zinc-100 italic leading-[2.2] relative z-10 max-w-lg drop-shadow-[0_20px_60px_rgba(0,0,0,0.8)] tracking-wide">
             {review.readerCost}
           </p>
        </div>
      </div>

      {/* AI Refinement - Transmutation Block */}
      {review.refinement && (
        <section className="bg-gradient-to-br from-[#0c0c0e] to-[#050505] border-[6px] border-white/10 p-32 rounded-[8rem] shadow-[0_60px_150px_rgba(0,0,0,0.95)] relative overflow-hidden group animate-in zoom-in duration-1000">
          <div className="absolute -bottom-80 -right-80 w-[800px] h-[800px] bg-ember/10 blur-[200px] rounded-full opacity-60 transition-all duration-1000 group-hover:scale-110" />
          
          <div className="flex flex-col md:flex-row items-center justify-between mb-24 relative z-10 gap-16">
            <div className="flex items-center gap-10">
               <div className="w-24 h-24 bg-ember/20 rounded-3xl flex items-center justify-center border-2 border-ember/40 shadow-ember/20 animate-pulse">
                  <Sparkles size={48} className="text-ember" />
               </div>
               <h4 className="font-cinzel text-2xl text-zinc-100 tracking-[0.9em] uppercase font-black">Transmutação Sugerida</h4>
            </div>
            {onApplyRefinement && (
              <button 
                onClick={() => onApplyRefinement(review.refinement!)}
                className="px-20 py-10 bg-ember text-white text-xl font-black tracking-[0.5em] uppercase rounded-full hover:scale-110 active:scale-95 transition-all shadow-[0_30px_70px_rgba(255,106,26,0.6)] relative z-20 group"
              >
                <span className="relative z-10">Absorver na Obra</span>
                <div className="absolute inset-0 bg-white/20 rounded-full scale-0 group-hover:scale-100 transition-transform duration-700 opacity-0 group-hover:opacity-100" />
              </button>
            )}
          </div>
          
          <div className="relative z-10">
            <div className="absolute left-0 top-0 bottom-0 w-4 bg-ember/30 rounded-full shadow-ember/20" />
            <p className="font-serif-sacred text-6xl md:text-8xl text-white leading-[2.2] italic pl-24 py-10 drop-shadow-[0_20px_50px_rgba(0,0,0,1)] tracking-wide selection:bg-ember">
              "{review.refinement}"
            </p>
          </div>
        </section>
      )}
    </div>
  );
};

export default ReviewOutput;
