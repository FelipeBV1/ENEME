import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { gradeEssay } from "./gemini";
import { insertEssaySchema, insertUserSchema, insertConteudoSchema, insertTaskSchema } from "@shared/schema";
import { z } from "zod";
import bcrypt from "bcrypt";
import { Client } from "@replit/object-storage";
import multer from "multer";

export async function registerRoutes(app: Express): Promise<Server> {
  // Configure multer for file uploads
  const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
      fileSize: 50 * 1024 * 1024, // 50MB limit
    },
    fileFilter: (req, file, cb) => {
      if (file.mimetype === 'application/pdf') {
        cb(null, true);
      } else {
        cb(new Error('Apenas arquivos PDF são permitidos'));
      }
    }
  });

  // Initialize Replit Object Storage client (lazy initialization)
  let objectStorageClient: Client | null = null;
  
  const initObjectStorage = () => {
    if (!objectStorageClient) {
      try {
        objectStorageClient = new Client();
      } catch (error) {
        console.error('Failed to initialize Object Storage:', error);
        throw new Error('Object Storage não está configurado. Configure um bucket no App Storage primeiro.');
      }
    }
    return objectStorageClient;
  };

  // PDF Upload endpoint
  app.post("/api/upload/pdf", upload.single('file'), async (req, res) => {
    try {
      const file = req.file;
      const { disciplinaId } = req.body;

      if (!file) {
        return res.status(400).json({ error: "Nenhum arquivo enviado" });
      }

      if (!disciplinaId) {
        return res.status(400).json({ error: "ID da disciplina é obrigatório" });
      }

      // Verify disciplina exists
      const disciplina = await storage.getDisciplinaById(disciplinaId);
      if (!disciplina) {
        return res.status(400).json({ error: "Disciplina não encontrada" });
      }

      // Generate unique filename
      const fileExtension = '.pdf';
      const timestamp = Date.now();
      const random = Math.random().toString(36).substring(7);
      const fileName = `pdfs/${disciplina.slug}/${timestamp}-${random}${fileExtension}`;

      // Upload to Replit Object Storage
      const client = initObjectStorage();
      await client.uploadFromBytes(fileName, file.buffer);
      
      // Generate internal file URL (served through our API)
      const fileUrl = `/api/files/${encodeURIComponent(fileName)}`;

      // Create content entry in database
      const conteudoData = insertConteudoSchema.parse({
        titulo: file.originalname.replace('.pdf', ''),
        descricao: `PDF upload: ${file.originalname}`,
        disciplinaId: disciplinaId,
        tipo: 'PDF',
        arquivoUrl: fileUrl,
        paginas: null, // Could be determined later if needed
        tags: [],
        nivel: 'intermediario',
        ordem: 0,
        ativo: true
      });

      const novoConteudo = await storage.createConteudo(conteudoData);

      res.json({
        success: true,
        message: "Arquivo enviado com sucesso",
        url: fileUrl,
        conteudo: novoConteudo
      });

    } catch (error) {
      console.error('Erro no upload:', error);
      res.status(500).json({ 
        error: "Erro interno do servidor no upload do arquivo" 
      });
    }
  });

  // Get disciplinas endpoint
  app.get("/api/disciplinas", async (req, res) => {
    try {
      const disciplinas = await storage.getAllDisciplinas();
      res.json(disciplinas);
    } catch (error) {
      console.error('Erro ao buscar disciplinas:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // Get conteudos by disciplina
  app.get("/api/disciplinas/:id/conteudos", async (req, res) => {
    try {
      const { id } = req.params;
      const conteudos = await storage.getConteudosByDisciplina(id);
      res.json(conteudos);
    } catch (error) {
      console.error('Erro ao buscar conteúdos:', error);
      res.status(500).json({ error: "Erro interno do servidor" });
    }
  });

  // File download endpoint
  app.get("/api/files/:filename(*)", async (req, res) => {
    try {
      const fileName = decodeURIComponent(req.params.filename);
      
      // Download file from Object Storage
      const client = initObjectStorage();
      const fileBytes = await client.downloadAsBytes(fileName);
      
      // Set appropriate headers for PDF
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `inline; filename="${fileName.split('/').pop()}"`);
      
      // Send the file
      res.send(fileBytes);
      
    } catch (error) {
      console.error('Erro ao servir arquivo:', error);
      res.status(404).json({ error: "Arquivo não encontrado" });
    }
  });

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

      // Check if user exists by email, create temporary user if not
      const tempEmail = `${userId}@temp.local`;
      let user = await storage.getUserByEmail(tempEmail);
      if (!user) {
        console.log(`Usuario ${userId} não encontrado, criando usuario temporário...`);
        try {
          user = await storage.createUser({
            email: tempEmail,
            name: `Usuário Temporário (${userId})`,
            password: "temp-password-hash"
          });
          console.log(`Usuario temporário criado: ${user.id} para email: ${tempEmail}`);
        } catch (createError) {
          console.error('Erro ao criar usuário temporário:', createError);
          return res.status(500).json({ 
            error: "Erro ao criar usuário temporário" 
          });
        }
      } else {
        console.log(`Usuario encontrado: ${user.id} para email: ${tempEmail}`);
      }

      // Grade the essay with Gemini AI
      console.log(`Iniciando correção da redação para usuário: ${user.id}`);
      const scoreData = await gradeEssay(text);
      console.log(`Correção concluída, salvando no banco com userId: ${user.id}`);
      
      // Save essay to database
      const essayData = insertEssaySchema.parse({
        userId: user.id,
        text,
        scoreJson: scoreData
      });
      console.log(`Dados para salvar:`, { userId: essayData.userId, textLength: essayData.text.length });
      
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

  // Validation schemas for task endpoints
  const taskParamsSchema = z.object({
    userId: z.string().uuid("ID do usuário deve ser um UUID válido"),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Data deve estar no formato YYYY-MM-DD")
  });

  const updateTaskSchema = z.object({
    status: z.enum(['pending', 'done', 'skipped'], {
      errorMap: () => ({ message: "Status deve ser: pending, done ou skipped" })
    })
  });

  // Get user tasks for a specific date
  app.get("/api/tasks/user/:userId/date/:date", async (req, res) => {
    try {
      // TODO: Add authentication check - verify req.user.id === userId
      const validation = taskParamsSchema.safeParse(req.params);
      if (!validation.success) {
        return res.status(400).json({ 
          error: "Parâmetros inválidos",
          details: validation.error.errors 
        });
      }

      const { userId, date } = validation.data;
      const dateObj = new Date(date + 'T00:00:00.000Z'); // Normalize to UTC
      
      const tasks = await storage.getUserTasksForDate(userId, dateObj);
      res.json(tasks);
    } catch (error) {
      console.error('Erro ao buscar tarefas do usuário:', error);
      res.status(500).json({ 
        error: "Erro interno do servidor ao buscar tarefas" 
      });
    }
  });

  // Update task status
  app.patch("/api/tasks/:taskId", async (req, res) => {
    try {
      // TODO: Add authentication and ownership check - verify task belongs to authenticated user
      const { taskId } = req.params;
      
      if (!taskId) {
        return res.status(400).json({ error: "ID da tarefa é obrigatório" });
      }

      const validation = updateTaskSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({ 
          error: "Dados inválidos",
          details: validation.error.errors 
        });
      }

      const { status } = validation.data;
      const updatedTask = await storage.updateTask(taskId, { status });
      
      if (!updatedTask) {
        return res.status(404).json({ error: "Tarefa não encontrada" });
      }
      
      res.json(updatedTask);
    } catch (error) {
      console.error('Erro ao atualizar tarefa:', error);
      res.status(500).json({ 
        error: "Erro interno do servidor ao atualizar tarefa" 
      });
    }
  });

  // Create new task
  app.post("/api/tasks", async (req, res) => {
    try {
      // TODO: Add authentication check and set userId from authenticated user
      const requestData = { ...req.body };
      
      // Convert date string to Date object if it's a string
      if (requestData.date && typeof requestData.date === 'string') {
        requestData.date = new Date(requestData.date);
      }
      
      const taskData = insertTaskSchema.parse(requestData);
      const newTask = await storage.createTask(taskData);
      res.status(201).json(newTask);
    } catch (error) {
      // Handle validation errors separately from server errors
      if (error instanceof z.ZodError) {
        return res.status(400).json({ 
          error: "Dados inválidos",
          details: error.errors 
        });
      }
      console.error('Erro ao criar tarefa:', error);
      res.status(500).json({ 
        error: "Erro interno do servidor ao criar tarefa" 
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
