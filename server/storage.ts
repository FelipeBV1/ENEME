import {
  users,
  purchases,
  categories,
  items,
  progress,
  tasks,
  essays,
  type User,
  type UpsertUser,
  type InsertUser,
  type Purchase,
  type InsertPurchase,
  type Category,
  type InsertCategory,
  type Item,
  type InsertItem,
  type Progress,
  type InsertProgress,
  type Task,
  type InsertTask,
  type Essay,
  type InsertEssay,
} from "@shared/schema";
import { getDb } from "./db";
import { eq, and, desc, asc, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (mandatory for Auth.js)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Auth operations
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<User>): Promise<User | undefined>;
  
  // Purchase operations
  createPurchase(purchase: InsertPurchase): Promise<Purchase>;
  getPurchaseByTxId(txId: string): Promise<Purchase | undefined>;
  
  // Category operations
  getAllCategories(): Promise<Category[]>;
  getCategoryBySlug(slug: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  
  // Item operations
  getItemsByCategory(categoryId: string, page?: number, limit?: number): Promise<Item[]>;
  getItemById(id: string): Promise<Item | undefined>;
  createItem(item: InsertItem): Promise<Item>;
  searchItems(query: string): Promise<Item[]>;
  
  // Progress operations
  getUserProgress(userId: string, itemId: string): Promise<Progress | undefined>;
  updateProgress(progress: InsertProgress): Promise<Progress>;
  getUserProgressByCategory(userId: string, categoryId: string): Promise<Progress[]>;
  
  // Task operations
  getUserTasksForDate(userId: string, date: Date): Promise<Task[]>;
  createTask(task: InsertTask): Promise<Task>;
  updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined>;
  
  // Essay operations
  insertEssay(essay: InsertEssay): Promise<Essay>;
  getEssaysByUserId(userId: string): Promise<Essay[]>;
  getEssayById(id: string): Promise<Essay | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await getDb().select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await getDb()
      .insert(users)
      .values(userData as InsertUser)
      .onConflictDoUpdate({
        target: users.email,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await getDb().select().from(users).where(eq(users.email, email));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [newUser] = await getDb().insert(users).values(user).returning();
    return newUser;
  }

  async updateUser(id: string, updates: Partial<User>): Promise<User | undefined> {
    const [user] = await getDb()
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user;
  }

  // Purchase operations
  async createPurchase(purchase: InsertPurchase): Promise<Purchase> {
    const [newPurchase] = await getDb().insert(purchases).values(purchase).returning();
    return newPurchase;
  }

  async getPurchaseByTxId(txId: string): Promise<Purchase | undefined> {
    const [purchase] = await getDb()
      .select()
      .from(purchases)
      .where(eq(purchases.txId, txId));
    return purchase;
  }

  // Category operations
  async getAllCategories(): Promise<Category[]> {
    return getDb().select().from(categories).orderBy(asc(categories.order));
  }

  async getCategoryBySlug(slug: string): Promise<Category | undefined> {
    const [category] = await getDb()
      .select()
      .from(categories)
      .where(eq(categories.slug, slug));
    return category;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await getDb().insert(categories).values(category).returning();
    return newCategory;
  }

  // Item operations
  async getItemsByCategory(categoryId: string, page = 1, limit = 20): Promise<Item[]> {
    const offset = (page - 1) * limit;
    return getDb()
      .select()
      .from(items)
      .where(eq(items.categoryId, categoryId))
      .orderBy(asc(items.title))
      .limit(limit)
      .offset(offset);
  }

  async getItemById(id: string): Promise<Item | undefined> {
    const [item] = await getDb().select().from(items).where(eq(items.id, id));
    return item;
  }

  async createItem(item: InsertItem): Promise<Item> {
    const [newItem] = await getDb().insert(items).values(item).returning();
    return newItem;
  }

  async searchItems(query: string): Promise<Item[]> {
    // Simple search implementation - can be enhanced with full-text search
    return getDb()
      .select()
      .from(items)
      .where(sql`${items.title} ILIKE ${`%${query}%`} OR ${items.description} ILIKE ${`%${query}%`}`)
      .orderBy(asc(items.title))
      .limit(50);
  }

  // Progress operations
  async getUserProgress(userId: string, itemId: string): Promise<Progress | undefined> {
    const [userProgress] = await getDb()
      .select()
      .from(progress)
      .where(and(eq(progress.userId, userId), eq(progress.itemId, itemId)));
    return userProgress;
  }

  async updateProgress(progressData: InsertProgress): Promise<Progress> {
    const [existingProgress] = await getDb()
      .select()
      .from(progress)
      .where(and(eq(progress.userId, progressData.userId), eq(progress.itemId, progressData.itemId)));

    if (existingProgress) {
      const [updated] = await getDb()
        .update(progress)
        .set({ ...progressData, updatedAt: new Date() })
        .where(eq(progress.id, existingProgress.id))
        .returning();
      return updated;
    } else {
      const [created] = await getDb().insert(progress).values(progressData).returning();
      return created;
    }
  }

  async getUserProgressByCategory(userId: string, categoryId: string): Promise<Progress[]> {
    return getDb()
      .select({
        id: progress.id,
        userId: progress.userId,
        itemId: progress.itemId,
        completed: progress.completed,
        updatedAt: progress.updatedAt,
      })
      .from(progress)
      .innerJoin(items, eq(progress.itemId, items.id))
      .where(and(eq(progress.userId, userId), eq(items.categoryId, categoryId)));
  }

  // Task operations
  async getUserTasksForDate(userId: string, date: Date): Promise<Task[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return getDb()
      .select()
      .from(tasks)
      .where(
        and(
          eq(tasks.userId, userId),
          sql`${tasks.date} >= ${startOfDay}`,
          sql`${tasks.date} <= ${endOfDay}`
        )
      )
      .orderBy(asc(tasks.createdAt));
  }

  async createTask(task: InsertTask): Promise<Task> {
    const [newTask] = await getDb().insert(tasks).values(task).returning();
    return newTask;
  }

  async updateTask(id: string, updates: Partial<Task>): Promise<Task | undefined> {
    const [task] = await getDb()
      .update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  // Essay operations
  async insertEssay(essay: InsertEssay): Promise<Essay> {
    const [newEssay] = await getDb().insert(essays).values(essay).returning();
    return newEssay;
  }

  async getEssaysByUserId(userId: string): Promise<Essay[]> {
    return getDb()
      .select()
      .from(essays)
      .where(eq(essays.userId, userId))
      .orderBy(desc(essays.createdAt));
  }

  async getEssayById(id: string): Promise<Essay | undefined> {
    const [essay] = await getDb().select().from(essays).where(eq(essays.id, id));
    return essay;
  }
}

export const storage = new DatabaseStorage();
