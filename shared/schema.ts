import { sql } from 'drizzle-orm';
import { relations } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  integer,
  boolean,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Auth.js
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Enums
export const planTierEnum = pgEnum('plan_tier', ['BASIC', 'PRO']);
export const roleEnum = pgEnum('role', ['USER', 'ADMIN']);
export const itemTypeEnum = pgEnum('item_type', ['PDF', 'VIDEO', 'AUDIO', 'TEXT']);
export const taskKindEnum = pgEnum('task_kind', ['read', 'essay', 'review', 'rest']);
export const taskStatusEnum = pgEnum('task_status', ['pending', 'done', 'skipped']);
export const purchaseEventEnum = pgEnum('purchase_event', ['approved', 'refunded', 'cancelled']);
export const disciplineEnum = pgEnum('discipline', [
  'artes', 'biologia', 'filosofia', 'fisica', 'geografia', 
  'historia', 'literatura', 'matematica', 'portugues', 
  'quimica', 'sociologia', 'redacao'
]);

// Users table
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique().notNull(),
  name: varchar("name"),
  password: varchar("password").notNull(), // bcrypt hash
  plan: planTierEnum("plan").default('BASIC').notNull(),
  planUntil: timestamp("plan_until"),
  role: roleEnum("role").default('USER').notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Purchases table for Hotmart webhook tracking
export const purchases = pgTable("purchases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  gateway: varchar("gateway").notNull(), // "hotmart"
  event: purchaseEventEnum("event").notNull(),
  productId: varchar("product_id"),
  txId: varchar("tx_id"), // transaction ID for idempotency
  payload: jsonb("payload"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Disciplinas/Matérias do aplicativo
export const disciplinas = pgTable("disciplinas", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  nome: varchar("nome").notNull(),
  slug: varchar("slug").unique().notNull(),
  descricao: text("descricao"),
  cor: varchar("cor"), // Cor para identificação visual
  icone: varchar("icone"), // Nome do ícone
  ordem: integer("ordem").default(0).notNull(),
  ativa: boolean("ativa").default(true).notNull(),
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
});

// Categories for organizing content (mantida por compatibilidade)
export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  slug: varchar("slug").unique().notNull(),
  order: integer("order").default(0).notNull(),
});

// Conteúdos das disciplinas
export const conteudos = pgTable("conteudos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  titulo: varchar("titulo").notNull(),
  descricao: text("descricao"),
  disciplinaId: varchar("disciplina_id").notNull().references(() => disciplinas.id),
  tipo: itemTypeEnum("tipo").default('PDF').notNull(),
  arquivoUrl: varchar("arquivo_url").notNull(), // URL do arquivo
  thumbUrl: varchar("thumb_url"), // Thumbnail
  paginas: integer("paginas"),
  duracao: integer("duracao"), // Para vídeos/áudios em segundos
  tags: text("tags").array(), // Array de strings
  nivel: varchar("nivel").default('intermediario'), // básico, intermediário, avançado
  gratuito: boolean("gratuito").default(false).notNull(),
  ordem: integer("ordem").default(0).notNull(),
  ativo: boolean("ativo").default(true).notNull(),
  criadoEm: timestamp("criado_em").defaultNow().notNull(),
  atualizadoEm: timestamp("atualizado_em").defaultNow().notNull(),
});

// Content items (PDFs) - mantida por compatibilidade
export const items = pgTable("items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description"),
  discipline: varchar("discipline").notNull(),
  pages: integer("pages"),
  type: itemTypeEnum("type").default('PDF').notNull(),
  tags: text("tags").array(), // Array of strings
  fileUrl: varchar("file_url").notNull(), // CDN URL
  thumbUrl: varchar("thumb_url"),
  categoryId: varchar("category_id").notNull().references(() => categories.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// User progress tracking
export const progress = pgTable("progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  itemId: varchar("item_id").notNull().references(() => items.id),
  completed: boolean("completed").default(false).notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("progress_user_item_idx").on(table.userId, table.itemId),
]);

// AI-generated study tasks
export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  date: timestamp("date").notNull(),
  kind: taskKindEnum("kind").notNull(),
  discipline: varchar("discipline"),
  qty: integer("qty"),
  status: taskStatusEnum("status").default('pending').notNull(),
  payload: jsonb("payload"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Essay submissions and grading
export const essays = pgTable("essays", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  text: text("text").notNull(),
  scoreJson: jsonb("score_json").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  purchases: many(purchases),
  progress: many(progress),
  tasks: many(tasks),
  essays: many(essays),
}));

export const disciplinasRelations = relations(disciplinas, ({ many }) => ({
  conteudos: many(conteudos),
}));

export const conteudosRelations = relations(conteudos, ({ one }) => ({
  disciplina: one(disciplinas, {
    fields: [conteudos.disciplinaId],
    references: [disciplinas.id],
  }),
}));

export const purchasesRelations = relations(purchases, ({ one }) => ({
  user: one(users, {
    fields: [purchases.userId],
    references: [users.id],
  }),
}));

export const categoriesRelations = relations(categories, ({ many }) => ({
  items: many(items),
}));

export const itemsRelations = relations(items, ({ one, many }) => ({
  category: one(categories, {
    fields: [items.categoryId],
    references: [categories.id],
  }),
  progress: many(progress),
}));

export const progressRelations = relations(progress, ({ one }) => ({
  user: one(users, {
    fields: [progress.userId],
    references: [users.id],
  }),
  item: one(items, {
    fields: [progress.itemId],
    references: [items.id],
  }),
}));

export const tasksRelations = relations(tasks, ({ one }) => ({
  user: one(users, {
    fields: [tasks.userId],
    references: [users.id],
  }),
}));

export const essaysRelations = relations(essays, ({ one }) => ({
  user: one(users, {
    fields: [essays.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDisciplinaSchema = createInsertSchema(disciplinas).omit({
  id: true,
  criadoEm: true,
});

export const insertConteudoSchema = createInsertSchema(conteudos).omit({
  id: true,
  criadoEm: true,
  atualizadoEm: true,
});

export const insertPurchaseSchema = createInsertSchema(purchases).omit({
  id: true,
  createdAt: true,
});

export const insertCategorySchema = createInsertSchema(categories).omit({
  id: true,
});

export const insertItemSchema = createInsertSchema(items).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertProgressSchema = createInsertSchema(progress).omit({
  id: true,
  updatedAt: true,
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
});

export const insertEssaySchema = createInsertSchema(essays).omit({
  id: true,
  createdAt: true,
});

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = Omit<InsertUser, 'password'> & { password?: string };

export type Disciplina = typeof disciplinas.$inferSelect;
export type InsertDisciplina = z.infer<typeof insertDisciplinaSchema>;

export type Conteudo = typeof conteudos.$inferSelect;
export type InsertConteudo = z.infer<typeof insertConteudoSchema>;

export type Purchase = typeof purchases.$inferSelect;
export type InsertPurchase = z.infer<typeof insertPurchaseSchema>;

export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;

export type Item = typeof items.$inferSelect;
export type InsertItem = z.infer<typeof insertItemSchema>;

export type Progress = typeof progress.$inferSelect;
export type InsertProgress = z.infer<typeof insertProgressSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type Essay = typeof essays.$inferSelect;
export type InsertEssay = z.infer<typeof insertEssaySchema>;

// Disciplinas disponíveis
export const DISCIPLINAS_DISPONIVEIS = [
  { slug: 'artes', nome: 'Artes', cor: '#e91e63' },
  { slug: 'biologia', nome: 'Biologia', cor: '#4caf50' },
  { slug: 'filosofia', nome: 'Filosofia', cor: '#9c27b0' },
  { slug: 'fisica', nome: 'Física', cor: '#2196f3' },
  { slug: 'geografia', nome: 'Geografia', cor: '#ff9800' },
  { slug: 'historia', nome: 'História', cor: '#795548' },
  { slug: 'literatura', nome: 'Literatura', cor: '#607d8b' },
  { slug: 'matematica', nome: 'Matemática', cor: '#f44336' },
  { slug: 'portugues', nome: 'Português', cor: '#3f51b5' },
  { slug: 'quimica', nome: 'Química', cor: '#009688' },
  { slug: 'sociologia', nome: 'Sociologia', cor: '#ff5722' },
  { slug: 'redacao', nome: 'Redação', cor: '#673ab7' }
] as const;
