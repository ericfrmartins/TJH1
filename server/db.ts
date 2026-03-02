import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, cargos, historicoCargos, forumTopicos, forumPosts, mensagensPrivadas } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: Partial<InsertUser>): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: Partial<InsertUser> = {
      openId: user.openId,
    };
    
    const updateSet: Record<string, unknown> = {};
    
    // Adicionar nick e habboId se fornecidos
    if (user.nick) {
      values.nick = user.nick;
      updateSet.nick = user.nick;
    }
    if (user.habboId) {
      values.habboId = user.habboId;
      updateSet.habboId = user.habboId;
    }

    const textFields = ["email", "loginMethod", "avatarUrl", "senhaHash"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field as keyof typeof user];
      if (value === undefined) return;
      const normalized = value ?? null;
      (values as any)[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      (values as any).role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      (values as any).role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      (values as any).lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values as InsertUser).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const { eq } = await import("drizzle-orm");
  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByNick(nick: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const { eq } = await import("drizzle-orm");
  const result = await db.select().from(users).where(eq(users.nick, nick)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const { eq } = await import("drizzle-orm");
  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getAllCargos() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get cargos: database not available");
    return [];
  }

  return await db.select().from(cargos);
}

export async function getCargoById(id: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get cargo: database not available");
    return undefined;
  }

  const result = await db.select().from(cargos).where(eq(cargos.id, id)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getHistoricoCargosUsuario(userId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get historico: database not available");
    return [];
  }

  return await db.select().from(historicoCargos).where(eq(historicoCargos.userId, userId)).orderBy(desc(historicoCargos.dataMudanca));
}

export async function getForumTopicosByCategoria(categoria: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get topicos: database not available");
    return [];
  }

  return await db.select().from(forumTopicos).where(eq(forumTopicos.categoria, categoria as any)).orderBy(desc(forumTopicos.createdAt));
}

export async function getForumPostsByTopico(topicoId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get posts: database not available");
    return [];
  }

  return await db.select().from(forumPosts).where(eq(forumPosts.topicoId, topicoId)).orderBy(forumPosts.createdAt);
}

export async function getMensagensPrivadas(remetenteId: number, destinatarioId: number) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get mensagens: database not available");
    return [];
  }

  return await db.select().from(mensagensPrivadas).where(
    eq(mensagensPrivadas.remetenteId, remetenteId) || eq(mensagensPrivadas.destinatarioId, destinatarioId)
  ).orderBy(desc(mensagensPrivadas.createdAt));
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get users: database not available");
    return [];
  }

  return await db.select().from(users);
}

// TODO: add more feature queries here as your schema grows.
