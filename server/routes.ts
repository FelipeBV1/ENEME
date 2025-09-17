import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { gradeEssay } from "./gemini";
import { insertEssaySchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Essay grading endpoint
  app.post("/api/essay/grade", async (req, res) => {
    try {
      const { text, userId } = req.body;
      
      if (!text || !userId) {
        return res.status(400).json({ 
          error: "Texto da redação e ID do usuário são obrigatórios" 
        });
      }

      if (text.trim().length < 100) {
        return res.status(400).json({ 
          error: "A redação deve ter pelo menos 100 caracteres" 
        });
      }

      // Grade the essay with Gemini AI
      const scoreData = await gradeEssay(text);
      
      // Save essay to database
      const essayData = insertEssaySchema.parse({
        userId,
        text,
        scoreJson: scoreData
      });
      
      const savedEssay = await storage.insertEssay(essayData);
      
      res.json({
        success: true,
        essay: savedEssay,
        score: scoreData
      });
      
    } catch (error) {
      console.error('Erro na correção da redação:', error);
      res.status(500).json({ 
        error: "Erro interno do servidor ao corrigir redação" 
      });
    }
  });

  // Get essay history for a user
  app.get("/api/essays/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const essays = await storage.getEssaysByUserId(userId);
      res.json(essays);
    } catch (error) {
      console.error('Erro ao buscar histórico de redações:', error);
      res.status(500).json({ 
        error: "Erro interno do servidor ao buscar redações" 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
