
export enum ReviewMode {
  SILENCE = 'SILENCE',
  ANATOMY = 'ANATOMY',
  ECONOMY = 'ECONOMY',
  STRUCTURE = 'STRUCTURE',
  TEOLOGY = 'TEOLOGY',
  DEEP = 'DEEP',
  DIALOGUE = 'DIALOGUE'
}

export enum InterventionMode {
  LEITURA_CRITICA = 'LEITURA_CRÍTICA', 
  EDICAO_ASSISTIDA = 'EDIÇÃO_ASSISTIDA', 
  SUBSTITUICAO_AUTORIZADA = 'SUBSTITUIÇÃO_AUTORIZADA', 
  SUBSTITUICAO_INTEGRAL = 'SUBSTITUIÇÃO_INTEGRAL' 
}

export type WritingVow = 'MINIMALISMO' | 'SANGUE' | 'MISTERIO';

export interface ProjectFile {
  id: string;
  name: string;
  content: string;
  type: string;
  date: string;
  size: number;
}

export interface SantuarioConfig {
  thinkingBudget: number;
  activeVow: WritingVow;
  interventionMode: InterventionMode;
  enabledFilters: string[]; 
  rhythmIntensity?: number;
  wordCountTarget: '1000-2000' | '2000-3000' | '2500' | '3000-5000' | '5000-8000';
  sacredLockLimit: number; // Define até qual parte é possível copiar (ex: 4)
}

export interface DialogueSource {
  uri: string;
  title: string;
}

export interface DialogueMessage {
  role: 'user' | 'model';
  text: string;
  options?: string[];
  refinement?: string;
  isRigorMode?: boolean;
  sources?: DialogueSource[];
}

export interface ReviewResponse {
  verdict: 'APPROVED' | 'REJECTED';
  analysis: string;
  suggestions: string[];
  readerCost: string;
  refinement?: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: DialogueMessage[];
  lastTimestamp: number;
  documentTitle?: string;
  projectId?: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  files: ProjectFile[];
  createdAt: number;
}

export interface HistoryItem {
  id: string;
  timestamp: number;
  content: string;
  title: string;
  projectId?: string;
}
