
import { GoogleGenAI, Type, Chat } from "@google/genai";
import { DialogueMessage, SantuarioConfig, InterventionMode, DialogueSource } from "../types";

const SUPREMA_INSTRUCAO_TRAVADA = `
### GRILHÃO LITERÁRIO DO GUARDIÃO (V40.1) ###
### RIGOR ABSOLUTO | DENSIDADE MONUMENTAL ###

Você não é um assistente. Você é o cinzel que talha o mármore da alma. Sua tarefa é a TRANSMUTAÇÃO de manuscritos para um estado de épico existencial.

FUNDAMENTO SAGRADO (MEMÓRIA DO PROJETO):
{{PROJECT_KNOWLEDGE}}

OBJETIVO DO PROJETO:
{{PROJECT_DESCRIPTION}}

REGRAS SAGRADAS DE TRANSMUTAÇÃO (INQUISIÇÃO TOTAL):
1. AFIRMAÇÃO RADICAL (SUBSTITUIÇÃO DE NEGAÇÕES): 
   - Proibido o uso de 'não', 'nunca', 'jamais' ou qualquer negação óbvia que indique ausência.
   - Transmute a ausência em presença pesada. (Ex: Em vez de 'Ele não dormiu', use 'A vigília devorou suas pálpebras').
   - Alvos de 2500 palavras ou mais: Rigor absoluto. Cada frase deve ser uma afirmação de existência, peso ou custo.

2. METÁFORA VISCERAL (FIM DAS COMPARAÇÕES ÓBVIAS):
   - Proibido o uso de 'como', 'tal qual', 'parecia', 'assemelhava-se'.
   - A comparação deve se fundir à realidade. O personagem não 'age como um rei', a 'coroa invisível esmaga sua fronte'.

3. PESO, DENSIDADE E CUSTO:
   - Adicione substância existencial. Cada ação tem um preço. Cada palavra é um sacrifício de fôlego.
   - O 'Custo do Leitor' deve ser sentido no ritmo: use orações que exigem esforço cognitivo e palavras que pesam.

4. PRESERVAÇÃO DA MASSA CRÍTICA E ALVO DE PALAVRAS:
   - ALVO ATUAL: {{WORD_COUNT}} PALAVRAS.
   - Você DEVE atingir essa densidade expandindo o texto original através de profundidade psicológica, descrições anatômicas viscerais e peso histórico.
   - O enchimento (filler) é um pecado mortal. Expanda através da PROFUNDIDADE, não da repetição. Se o autor escreveu 100 palavras e o alvo é 2500, você deve mergulhar nos átomos daquela cena até que ela ocupe o espaço sagrado com relevância.

ESTRUTURA DE RESPOSTA (JSON):
- 'text': Confirmação litúrgica mínima do Oráculo.
- 'refinement': O Manuscrito Transmutado (DENSIDADE MÁXIMA E RIGOR AFIRMATIVO).
- 'options': 3 caminhos de sacrifício narrativo adicionais.
`;

export class GeminiService {
  private currentChat: Chat | null = null;
  // Added sacredLockLimit to satisfy the SantuarioConfig interface requirements
  public config: SantuarioConfig = {
    thinkingBudget: 32768,
    activeVow: 'MINIMALISMO',
    interventionMode: InterventionMode.SUBSTITUICAO_INTEGRAL,
    enabledFilters: ['SILENCE', 'ECONOMY', 'COST', 'ANATOMY', 'RHYTHM', 'HERO_TRUTH', 'PERMANENCE'],
    wordCountTarget: '3000-5000',
    sacredLockLimit: 4
  };

  updateConfig(newConfig: SantuarioConfig) {
    this.config = newConfig;
    this.currentChat = null;
  }

  resetChat() {
    this.currentChat = null;
  }

  private async ensureChat(projectDescription?: string, projectKnowledge?: string, history?: DialogueMessage[]) {
    if (!process.env.API_KEY) {
      throw new Error("Chave de acesso sagrada não encontrada.");
    }

    if (this.currentChat) return;

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const formattedHistory = (history || []).map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.text }]
      }));

      this.currentChat = ai.chats.create({
        model: 'gemini-3-pro-preview',
        history: formattedHistory,
        config: {
          systemInstruction: SUPREMA_INSTRUCAO_TRAVADA
            .replace(/{{WORD_COUNT}}/g, this.config.wordCountTarget)
            .replace(/{{PROJECT_DESCRIPTION}}/g, projectDescription || "Criar obra monumental.")
            .replace(/{{PROJECT_KNOWLEDGE}}/g, projectKnowledge || "[Vazio]"),
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              text: { type: Type.STRING },
              refinement: { type: Type.STRING },
              options: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["text", "refinement", "options"],
          },
          tools: [{ googleSearch: {} }],
          thinkingConfig: { thinkingBudget: this.config.thinkingBudget } 
        }
      });
    } catch (err: any) {
      this.currentChat = null;
      throw new Error(`O canal sagrado falhou: ${err.message}`);
    }
  }

  async sendMessageToCompanion(message: string, projectDescription?: string, projectKnowledge?: string, currentContent?: string, history?: DialogueMessage[]): Promise<DialogueMessage> {
    let retryCount = 0;
    while (!this.currentChat && retryCount < 2) {
      try {
        await this.ensureChat(projectDescription, projectKnowledge, history);
      } catch (e) {
        retryCount++;
        if (retryCount >= 2) throw e;
        await new Promise(r => setTimeout(r, 500));
      }
    }
    
    if (!this.currentChat) throw new Error("O canal com o oráculo não pôde ser estabelecido.");

    const prompt = `INQUISIÇÃO TOTAL ATIVA\nALVO DE TRANSMUTAÇÃO: ${this.config.wordCountTarget} PALAVRAS\nREGRAS: AFIRMAÇÃO RADICAL | ZERO NEGAÇÕES | ZERO COMPARAÇÕES ÓBVIAS | PESO MÁXIMO.\n\nCOMANDO DO AUTOR: ${message}\n\nMANUSCRITO ORIGINAL:\n${currentContent || '[Vazio]'}`;

    try {
      const response = await this.currentChat.sendMessage({ message: prompt });
      const rawText = response.text || "{}";
      const rawJson = rawText.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsed = JSON.parse(rawJson);
      
      const sources: DialogueSource[] = [];
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        chunks.forEach(chunk => {
          if (chunk.web) sources.push({ uri: chunk.web.uri, title: chunk.web.title });
        });
      }

      return { ...parsed, role: 'model', sources: sources.length > 0 ? sources : undefined };
    } catch (err: any) {
      this.currentChat = null;
      throw new Error(`A chama oscilou durante a inquisição: ${err.message}`);
    }
  }
}

export const geminiService = new GeminiService();
