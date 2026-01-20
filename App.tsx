
import React, { useState, useEffect, useRef } from 'react';
import Editor from './components/Editor';
import AuthorCompanion from './components/AuthorCompanion';
import SantuarioSettings from './components/SantuarioSettings';
import { SantuarioConfig, InterventionMode, Project, ProjectFile, ChatSession, DialogueMessage } from './types';
import { geminiService } from './services/geminiService';
import { 
  Flame, X, Menu, Settings, Sparkles, Plus, Trash2, LogOut, 
  FileText, Database, MessageSquare, ChevronDown, ChevronRight, MessageCirclePlus,
  Upload, Globe, Book, FileDigit, FileType, CheckCircle2, AlertCircle, Loader2
} from 'lucide-react';

declare const mammoth: any;
declare const pdfjsLib: any;

const App: React.FC = () => {
  const [content, setContent] = useState(() => localStorage.getItem('sacred_draft') || '');
  const [chapterTitle, setChapterTitle] = useState(() => localStorage.getItem('sacred_title') || '');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [aiPanelOpen, setAiPanelOpen] = useState(false);
  const [santuarioOpen, setSantuarioOpen] = useState(false);
  const [isDirty, setIsDirty] = useState(false);
  
  const [projects, setProjects] = useState<Project[]>(() => JSON.parse(localStorage.getItem('sacred_projects') || '[]'));
  const [chatSessions, setChatSessions] = useState<ChatSession[]>(() => JSON.parse(localStorage.getItem('sacred_chats') || '[]'));
  
  const [activeProjectId, setActiveProjectId] = useState<string | null>(() => localStorage.getItem('sacred_active_project'));
  const [activeChatId, setActiveChatId] = useState<string | null>(() => localStorage.getItem('sacred_active_chat'));
  
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [showKnowledgeView, setShowKnowledgeView] = useState(false);
  const [newProjectData, setNewProjectData] = useState({ name: '', description: '' });

  const [uploadStatus, setUploadStatus] = useState<{status: 'idle'|'loading'|'success'|'error', name?: string, msg?: string}>({status: 'idle'});

  const [santuarioConfig, setSantuarioConfig] = useState<SantuarioConfig>(() => {
    const saved = localStorage.getItem('sacred_config');
    const config = saved ? JSON.parse(saved) : {
      wordCountTarget: "3000-5000", 
      enabledFilters: ["SILENCE", "ECONOMY"], 
      interventionMode: InterventionMode.SUBSTITUICAO_INTEGRAL, 
      thinkingBudget: 32768,
      sacredLockLimit: 4
    };
    geminiService.updateConfig(config);
    return config;
  });

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    localStorage.setItem('sacred_projects', JSON.stringify(projects));
    localStorage.setItem('sacred_chats', JSON.stringify(chatSessions));
    localStorage.setItem('sacred_active_project', activeProjectId || '');
    localStorage.setItem('sacred_active_chat', activeChatId || '');
  }, [projects, chatSessions, activeProjectId, activeChatId]);

  useEffect(() => {
    localStorage.setItem('sacred_draft', content);
    setIsDirty(true);
    const t = setTimeout(() => setIsDirty(false), 1500);
    return () => clearTimeout(t);
  }, [content]);

  useEffect(() => localStorage.setItem('sacred_title', chapterTitle), [chapterTitle]);

  const activeProject = projects.find(p => p.id === activeProjectId);
  const activeChat = chatSessions.find(c => c.id === activeChatId);

  const handleCreateChat = (projectId: string) => {
    const newChat: ChatSession = {
      id: crypto.randomUUID(),
      projectId,
      title: "Novo Ciclo de Fogo",
      messages: [],
      lastTimestamp: Date.now()
    };
    setChatSessions(prev => [newChat, ...prev]);
    setActiveChatId(newChat.id);
    setActiveProjectId(projectId);
    setAiPanelOpen(true);
    if (window.innerWidth < 1024) setSidebarOpen(false);
  };

  const handleDeleteChat = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm("Deseja extinguir este ciclo permanentemente?")) {
      setChatSessions(prev => prev.filter(c => c.id !== id));
      if (activeChatId === id) setActiveChatId(null);
    }
  };

  const handleUpdateChatMessages = (messages: DialogueMessage[]) => {
    if (!activeChatId) return;
    setChatSessions(prev => prev.map(chat => {
      if (chat.id === activeChatId) {
        let title = chat.title;
        // Atualiza o título apenas se for um chat novo com a primeira mensagem
        if ((chat.title === "Novo Ciclo de Fogo" || chat.messages.length === 0) && messages.length > 0) {
          title = messages[0].text.substring(0, 30) + (messages[0].text.length > 30 ? "..." : "");
        }
        return { ...chat, messages, title, lastTimestamp: Date.now() };
      }
      return chat;
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeProjectId) return;
    setUploadStatus({status: 'loading', name: file.name});
    const fileType = file.name.split('.').pop()?.toLowerCase();
    const reader = new FileReader();

    const saveFile = (content: string) => {
      const newFile: ProjectFile = {
        id: crypto.randomUUID(),
        name: file.name,
        content,
        type: fileType || 'txt',
        date: new Date().toLocaleDateString('pt-BR'),
        size: file.size
      };
      setProjects(prev => prev.map(p => p.id === activeProjectId ? { ...p, files: [...p.files, newFile] } : p));
      setUploadStatus({status: 'success', name: file.name});
      setTimeout(() => setUploadStatus({status: 'idle'}), 3000);
    };

    try {
      if (fileType === 'pdf') {
        reader.onload = async (event) => {
          try {
            const typedarray = new Uint8Array(event.target?.result as ArrayBuffer);
            const pdf = await pdfjsLib.getDocument(typedarray).promise;
            let fullText = "";
            for (let i = 1; i <= pdf.numPages; i++) {
              const page = await pdf.getPage(i);
              const textContent = await page.getTextContent();
              fullText += textContent.items.map((item: any) => item.str).join(" ") + "\n";
            }
            saveFile(fullText);
          } catch (err) {
            setUploadStatus({status: 'error', name: file.name, msg: 'Erro no PDF'});
          }
        };
        reader.readAsArrayBuffer(file);
      } else if (fileType === 'docx') {
        reader.onload = async (event) => {
          try {
            const res = await mammoth.convertToHtml({ arrayBuffer: event.target?.result as ArrayBuffer });
            saveFile(res.value.replace(/<[^>]*>?/gm, ''));
          } catch (err) {
            setUploadStatus({status: 'error', name: file.name, msg: 'Erro no DOCX'});
          }
        };
        reader.readAsArrayBuffer(file);
      } else {
        reader.onload = (event) => saveFile(event.target?.result as string);
        reader.readAsText(file);
      }
    } catch (err) {
      setUploadStatus({status: 'error', name: file.name, msg: 'Erro de leitura'});
    }
  };

  const getFileIcon = (type: string) => {
    switch (type) {
      case 'pdf': return <FileDigit size={20} className="text-red-400" />;
      case 'docx': return <Book size={20} className="text-blue-400" />;
      case 'md': return <FileType size={20} className="text-emerald-400" />;
      default: return <FileText size={20} className="text-zinc-500" />;
    }
  };

  const handleLogout = () => {
    if (confirm("Deseja encerrar o ritual?")) {
      setActiveChatId(null);
      setActiveProjectId(null);
      setAiPanelOpen(false);
      setSidebarOpen(false);
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="flex h-screen bg-[#050505] text-zinc-100 font-inter overflow-hidden">
      <SantuarioSettings isOpen={santuarioOpen} onClose={() => setSantuarioOpen(false)} currentConfig={santuarioConfig} onSave={(c) => {setSantuarioConfig(c); geminiService.updateConfig(c); localStorage.setItem('sacred_config', JSON.stringify(c));}} />

      <aside className={`fixed lg:relative z-[100] h-full transition-all duration-500 ${sidebarOpen ? 'w-full lg:w-80 translate-x-0' : 'w-0 -translate-x-full lg:translate-x-0 lg:w-80'} bg-black border-r border-white/5 flex flex-col shadow-2xl`}>
        <div className="p-6 border-b border-white/5 flex justify-between items-center bg-black/50 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <Flame size={18} className="text-ember shadow-glow"/>
            <h1 className="font-cinzel text-xs font-black tracking-widest uppercase">Santuário</h1>
          </div>
          <button onClick={() => setShowProjectModal(true)} className="p-2 text-zinc-700 hover:text-white transition-all"><Plus size={18}/></button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
          {projects.map(p => (
            <div key={p.id} className="space-y-1">
              <button onClick={() => setActiveProjectId(p.id)} className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between group ${activeProjectId === p.id ? 'bg-zinc-900 border border-white/5 text-white' : 'text-zinc-600 hover:bg-white/5'}`}>
                <div className="flex items-center gap-3 overflow-hidden">
                  <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${activeProjectId === p.id ? 'bg-ember shadow-glow' : 'bg-zinc-800'}`} />
                  <span className="text-sm font-bold truncate">{p.name}</span>
                </div>
                {activeProjectId === p.id ? <ChevronDown size={14}/> : <ChevronRight size={14} className="opacity-0 group-hover:opacity-100"/>}
              </button>
              
              {activeProjectId === p.id && (
                <div className="ml-4 border-l border-white/5 pl-4 py-2 space-y-2 animate-in slide-in-from-left-2">
                  <button onClick={() => setShowKnowledgeView(true)} className="flex items-center gap-2 text-[10px] font-black uppercase text-zinc-700 hover:text-white transition-colors">
                    <Database size={12}/> Fundamento ({p.files.length})
                  </button>
                  <div className="flex items-center justify-between pt-2">
                    <span className="text-[9px] font-black uppercase text-zinc-800 tracking-widest">Círculos</span>
                    <button onClick={() => handleCreateChat(p.id)} className="text-zinc-800 hover:text-ember transition-colors"><MessageCirclePlus size={14}/></button>
                  </div>
                  {chatSessions.filter(c => c.projectId === p.id).map(chat => (
                    <div 
                      key={chat.id} 
                      onClick={() => {setActiveChatId(chat.id); setAiPanelOpen(true);}} 
                      className={`group w-full text-left p-2.5 rounded-lg text-[11px] font-medium truncate flex items-center justify-between cursor-pointer transition-all ${activeChatId === chat.id ? 'bg-ember/10 text-ember border border-ember/20 shadow-glow' : 'text-zinc-600 hover:text-zinc-300 hover:bg-white/5'}`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <MessageSquare size={12} className={activeChatId === chat.id ? 'text-ember' : 'text-zinc-800'}/> {chat.title}
                      </div>
                      <button onClick={(e) => handleDeleteChat(e, chat.id)} className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"><Trash2 size={10}/></button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
        
        <div className="p-6 border-t border-white/5">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 text-zinc-700 hover:text-red-500 text-[10px] font-black uppercase transition-all"><LogOut size={16}/> Encerrar Ritual</button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col relative bg-[#050505] overflow-hidden">
        <div className="h-20 border-b border-white/5 flex items-center justify-between px-10 bg-black/50 z-50 backdrop-blur-md">
           <div className="flex items-center gap-4">
              {!sidebarOpen && <button onClick={() => setSidebarOpen(true)} className="p-2 text-zinc-700 hover:text-white transition-all lg:hidden"><Menu size={20}/></button>}
              <div className="flex flex-col">
                <span className="text-[9px] font-black uppercase text-zinc-800 tracking-widest">Manuscrito</span>
                <span className="text-xs font-bold text-zinc-400">{chapterTitle || 'Inominado'}</span>
              </div>
           </div>
           <div className="flex items-center gap-4">
              <button onClick={() => setSantuarioOpen(true)} className="p-2 text-zinc-700 hover:text-white transition-all"><Settings size={20}/></button>
              <button onClick={() => setAiPanelOpen(!aiPanelOpen)} className={`px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-widest border transition-all flex items-center gap-2 ${aiPanelOpen ? 'bg-ember border-ember text-white shadow-glow' : 'bg-white/5 border-white/10 text-zinc-600 hover:text-white'}`}>
                <Sparkles size={14}/> {activeChat ? activeChat.title : 'Oráculo'}
              </button>
           </div>
        </div>

        <div className="flex-1 flex relative">
           <div className={`flex-1 overflow-y-auto custom-scrollbar transition-all duration-500 ${aiPanelOpen ? 'lg:mr-[450px]' : ''}`}>
              <div className="max-w-4xl mx-auto py-20 px-6">
                 <Editor value={content} onChange={setContent} title={chapterTitle} onTitleChange={setChapterTitle} isDirty={isDirty} />
              </div>
           </div>
           {aiPanelOpen && activeChat && (
             <aside className="fixed right-0 top-0 bottom-0 w-full lg:w-[450px] z-[70] animate-in slide-in-from-right duration-500 shadow-4xl">
                <AuthorCompanion 
                  key={activeChatId} // CRÍTICO: Força o componente a recarregar ao mudar de chat
                  currentContent={content}
                  onApplyRefinement={setContent}
                  onOpenSantuario={() => setSantuarioOpen(true)}
                  onClose={() => setAiPanelOpen(false)}
                  initialMessages={activeChat.messages}
                  onMessagesUpdate={handleUpdateChatMessages}
                  projectContext={activeProject?.files.map(f => `DOC: ${f.name}\n${f.content}`).join("\n\n")}
                  projectDescription={activeProject?.description}
                  projectName={activeProject?.name}
                  activeProjectFiles={activeProject?.files}
                />
             </aside>
           )}
        </div>
      </main>

      {showProjectModal && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="w-full max-w-md bg-[#121214] border border-white/10 rounded-[2.5rem] p-10 shadow-4xl relative overflow-hidden">
            <h2 className="font-cinzel text-xl font-black text-white uppercase mb-8 tracking-widest">Erguer Novo Altar</h2>
            <div className="space-y-6">
              <div>
                <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-700 block mb-2">Identidade do Mundo</label>
                <input type="text" value={newProjectData.name} onChange={e => setNewProjectData({...newProjectData, name: e.target.value})} className="w-full bg-black border border-white/5 rounded-2xl p-4 text-white focus:outline-none focus:border-ember/40"/>
              </div>
              <div>
                <label className="text-[9px] font-black uppercase tracking-[0.3em] text-zinc-700 block mb-2">Fundamento Narrativo</label>
                <textarea rows={4} value={newProjectData.description} onChange={e => setNewProjectData({...newProjectData, description: e.target.value})} className="w-full bg-black border border-white/5 rounded-2xl p-4 text-white focus:outline-none focus:border-ember/40"/>
              </div>
            </div>
            <div className="flex gap-4 mt-10">
              <button onClick={() => setShowProjectModal(false)} className="flex-1 py-4 text-zinc-600 font-black uppercase text-[10px] tracking-widest">Abortar</button>
              <button onClick={() => {
                if(!newProjectData.name) return;
                const n: Project = { id: crypto.randomUUID(), ...newProjectData, files: [], createdAt: Date.now() };
                setProjects([n, ...projects]);
                setActiveProjectId(n.id);
                setShowProjectModal(false);
                setNewProjectData({name:'', description:''});
                handleCreateChat(n.id);
              }} className="flex-1 py-4 bg-ember text-white font-black uppercase text-[10px] tracking-widest rounded-2xl shadow-glow transition-all">Consagrar Altar</button>
            </div>
          </div>
        </div>
      )}

      {showKnowledgeView && activeProject && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/90 backdrop-blur-md animate-in fade-in duration-500">
          <div className="w-full max-w-2xl bg-[#0c0c0e] border border-white/10 rounded-[3rem] overflow-hidden flex flex-col h-[75vh] shadow-4xl">
            <div className="p-10 border-b border-white/5 flex items-center justify-between bg-black/40">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-ember/10 flex items-center justify-center border border-ember/30 text-ember"><Database size={24}/></div>
                <div>
                  <h2 className="font-cinzel text-lg font-black text-white uppercase tracking-widest">Fundamento do Altar</h2>
                  <p className="text-[9px] text-zinc-700 uppercase font-black">{activeProject.name}</p>
                </div>
              </div>
              <button onClick={() => setShowKnowledgeView(false)} className="p-3 text-zinc-600 hover:text-white transition-all"><X size={24}/></button>
            </div>
            <div className="flex-1 overflow-y-auto p-10 space-y-4 custom-scrollbar">
              {activeProject.files.length === 0 ? (
                <div className="py-20 text-center opacity-20"><FileText size={64} className="mx-auto mb-4"/><p className="font-serif-sacred italic text-2xl">O fundamento está vazio.</p></div>
              ) : (
                activeProject.files.map(file => (
                  <div key={file.id} className="p-5 bg-[#121214] border border-white/5 rounded-2xl flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      {getFileIcon(file.type)}
                      <div>
                        <p className="text-sm font-bold text-zinc-300">{file.name}</p>
                        <p className="text-[9px] uppercase font-black text-zinc-700">{file.type} • {file.date}</p>
                      </div>
                    </div>
                    <button onClick={() => setProjects(prev => prev.map(p => p.id === activeProjectId ? {...p, files: p.files.filter(f => f.id !== file.id)} : p))} className="p-2 text-zinc-800 hover:text-red-500 transition-all"><Trash2 size={18}/></button>
                  </div>
                ))
              )}
            </div>
            <div className="p-10 border-t border-white/5 bg-black/40">
              <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileUpload} accept=".pdf,.docx,.txt,.md" />
              <button onClick={() => fileInputRef.current?.click()} className="w-full py-5 border-2 border-dashed border-white/10 rounded-[2rem] text-zinc-500 font-black uppercase text-[11px] tracking-[0.3em] hover:border-ember/40 hover:text-white transition-all flex items-center justify-center gap-3"><Upload size={16}/> Anexar Novo Documento</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
