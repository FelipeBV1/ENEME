import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { gradeEssay } from "./gemini";
import { insertEssaySchema, insertUserSchema } from "@shared/schema";
import bcrypt from "bcrypt";

export async function registerRoutes(app: Express): Promise<Server> {
  // Hotmart webhook endpoint
  app.post("/webhook/hotmart", async (req, res) => {
    try {
      const webhookData = req.body;
      
      console.log('Webhook Hotmart recebido:', JSON.stringify(webhookData, null, 2));
      
      // Validar se é um evento de compra aprovada (aceita formatos português e inglês)
      const evento = webhookData.evento || webhookData.event;
      const isApproved = evento === "COMPRA_APROVADA" || evento === "PURCHASE_APPROVED";
      
      if (!evento || !isApproved) {
        console.log('Evento não é de compra aprovada:', evento);
        return res.status(200).json({ 
          message: "Evento ignorado - não é de compra aprovada" 
        });
      }
      
      // Extrair dados do comprador
      const buyer = webhookData.data?.buyer;
      if (!buyer || !buyer.email) {
        console.error('Dados do comprador não encontrados no webhook');
        return res.status(400).json({ 
          error: "Dados do comprador não encontrados" 
        });
      }
      
      const email = buyer.email;
      const nome = buyer.name || `${buyer.first_name || ''} ${buyer.last_name || ''}`.trim() || 'Usuário';
      
      // Verificar se usuário já existe
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        console.log('Usuário já existe:', email);
        return res.status(200).json({ 
          message: "Usuário já existe",
          userId: existingUser.id 
        });
      }
      
      // Gerar senha temporária
      const tempPassword = Math.random().toString(36).slice(-8);
      const hashedPassword = await bcrypt.hash(tempPassword, 12);
      
      // Criar usuário
      const userData = insertUserSchema.parse({
        email,
        name: nome,
        password: hashedPassword,
        plan: 'BASIC' // Definir plano padrão
      });
      
      const newUser = await storage.createUser(userData);
      
      // Log da criação bem-sucedida
      console.log('Usuário criado com sucesso:', { 
        id: newUser.id, 
        email: newUser.email, 
        name: newUser.name 
      });
      
      res.status(201).json({
        success: true,
        message: "Usuário criado com sucesso",
        user: {
          id: newUser.id,
          email: newUser.email,
          name: newUser.name,
          plan: newUser.plan
        },
        tempPassword // Em produção, enviar por email
      });
      
    } catch (error) {
      console.error('Erro no webhook Hotmart:', error);
      res.status(500).json({ 
        error: "Erro interno do servidor no webhook" 
      });
    }
  });
  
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
