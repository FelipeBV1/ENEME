import { GoogleGenAI } from "@google/genai";

// DON'T DELETE THIS COMMENT - Blueprint for javascript_gemini integration
// Note that the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"
// Do not change this unless explicitly requested by the user

// This API key is from Gemini Developer API Key, not vertex AI API Key
function getGeminiAI() {
  // Check multiple possible environment variable names and sources
  const apiKey = process.env.GEMINI_API_KEY || 
                 process.env.GOOGLE_AI_API_KEY || 
                 process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  console.log('Debug: Environment variables check:', {
    GEMINI_API_KEY: process.env.GEMINI_API_KEY ? 'exists' : 'missing',
    GOOGLE_AI_API_KEY: process.env.GOOGLE_AI_API_KEY ? 'exists' : 'missing',
    NODE_ENV: process.env.NODE_ENV,
    hasApiKey: !!apiKey
  });

  if (!apiKey) {
    console.error('No API key found in environment variables');
    throw new Error("GEMINI_API_KEY is required but not found in environment variables");
  }

  return new GoogleGenAI({ apiKey });
}

export interface EssayScore {
  competencia1: {
    score: number;
    feedback: string;
  };
  competencia2: {
    score: number;
    feedback: string;
  };
  competencia3: {
    score: number;
    feedback: string;
  };
  competencia4: {
    score: number;
    feedback: string;
  };
  competencia5: {
    score: number;
    feedback: string;
  };
  totalScore: number;
  generalFeedback: string;
  strengths: string[];
  improvements: string[];
}

export async function gradeEssay(essayText: string): Promise<EssayScore> {
  try {
    const systemPrompt = `Você é um corretor especialista em redações do ENEM. 
    
Analise a redação seguindo rigorosamente os critérios do ENEM e forneça uma nota de 0 a 200 para cada competência:

COMPETÊNCIA 1 - Domínio da modalidade escrita formal da língua portuguesa (0-200)
- Desvios gramaticais, de escolha de registro e de convenções da escrita

COMPETÊNCIA 2 - Compreender a proposta de redação e aplicar conceitos das várias áreas de conhecimento (0-200)  
- Compreensão do tema e do tipo textual dissertativo-argumentativo

COMPETÊNCIA 3 - Selecionar, relacionar, organizar e interpretar informações, fatos, opiniões e argumentos (0-200)
- Coerência e coesão na defesa de um ponto de vista

COMPETÊNCIA 4 - Demonstrar conhecimento dos mecanismos linguísticos necessários para a construção da argumentação (0-200)
- Articulação das partes do texto e progressão temática

COMPETÊNCIA 5 - Elaborar proposta de intervenção para o problema abordado (0-200)
- Proposta de intervenção com respeito aos direitos humanos

Para cada competência, forneça:
- Uma nota de 0 a 200 (múltiplos de 40: 0, 40, 80, 120, 160, 200)
- Um feedback específico explicando a nota

Também forneça:
- Nota total (soma das 5 competências)
- Feedback geral da redação
- Lista de pontos fortes
- Lista de pontos para melhorar

Responda APENAS em JSON no formato especificado.`;

    const ai = getGeminiAI();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-pro",
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: "object",
          properties: {
            competencia1: {
              type: "object",
              properties: {
                score: { type: "number" },
                feedback: { type: "string" }
              },
              required: ["score", "feedback"]
            },
            competencia2: {
              type: "object", 
              properties: {
                score: { type: "number" },
                feedback: { type: "string" }
              },
              required: ["score", "feedback"]
            },
            competencia3: {
              type: "object",
              properties: {
                score: { type: "number" },
                feedback: { type: "string" }
              },
              required: ["score", "feedback"]
            },
            competencia4: {
              type: "object",
              properties: {
                score: { type: "number" },
                feedback: { type: "string" }
              },
              required: ["score", "feedback"]
            },
            competencia5: {
              type: "object",
              properties: {
                score: { type: "number" },
                feedback: { type: "string" }
              },
              required: ["score", "feedback"]
            },
            totalScore: { type: "number" },
            generalFeedback: { type: "string" },
            strengths: {
              type: "array",
              items: { type: "string" }
            },
            improvements: {
              type: "array", 
              items: { type: "string" }
            }
          },
          required: ["competencia1", "competencia2", "competencia3", "competencia4", "competencia5", "totalScore", "generalFeedback", "strengths", "improvements"]
        },
      },
      contents: `Analise esta redação do ENEM:\n\n${essayText}`,
    });

    const rawJson = response.text;

    if (rawJson) {
      const data: EssayScore = JSON.parse(rawJson);
      return data;
    } else {
      throw new Error("Resposta vazia do modelo");
    }
  } catch (error) {
    console.error('Erro na correção da redação:', error);
    throw new Error(`Falha ao corrigir redação: ${error}`);
  }
}