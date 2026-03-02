import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  boolean,
  longtext,
  bigint,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow and TJH system.
 * Extend this file with additional tables as your product grows.
 * Columns use camelCase to match both database fields and generated types.
 */
export const users = mysqlTable("users", {
  /**
   * Surrogate primary key. Auto-incremented numeric value managed by the database.
   * Use this for relations between tables.
   */
  id: int("id").autoincrement().primaryKey(),
  /** Manus OAuth identifier (openId) returned from the OAuth callback. Unique per user. */
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  /** Nickname do Habbo */
  nick: varchar("nick", { length: 64 }).notNull().unique(),
  /** Habbo unique ID */
  habboId: varchar("habboId", { length: 64 }).notNull().unique(),
  /** URL do avatar do Habbo */
  avatarUrl: text("avatarUrl"),
  /** Email do usuário */
  email: varchar("email", { length: 320 }),
  /** Hash da senha */
  senhaHash: varchar("senhaHash", { length: 255 }),
  /** Cargo atual do usuário */
  cargoId: int("cargoId"),
  /** Se o usuário está ativo */
  isActive: boolean("isActive").default(true).notNull(),
  /** Método de login */
  loginMethod: varchar("loginMethod", { length: 64 }),
  /** Role para compatibilidade com template */
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Tabela de cargos do tribunal
 * Níveis: 1 = Estagiário, 2 = Advogado Júnior, 3 = Advogado Pleno, 4 = Advogado Sênior,
 *         5 = Juiz, 6 = Desembargador, 7 = Ministro, 8 = Presidente
 */
export const cargos = mysqlTable("cargos", {
  id: int("id").autoincrement().primaryKey(),
  nome: varchar("nome", { length: 128 }).notNull().unique(),
  nivel: int("nivel").notNull(), // 1-8
  descricao: text("descricao"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type Cargo = typeof cargos.$inferSelect;
export type InsertCargo = typeof cargos.$inferInsert;

/**
 * Histórico de mudanças de cargo
 */
export const historicoCargos = mysqlTable("historico_cargos", {
  id: int("id").autoincrement().primaryKey(),
  userId: int("user_id").notNull(),
  cargoAnteriorId: int("cargo_anterior_id"),
  cargoNovoId: int("cargo_novo_id").notNull(),
  dataMudanca: timestamp("data_mudanca").defaultNow().notNull(),
  responsavelId: int("responsavel_id"),
  motivo: text("motivo"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type HistoricoCargo = typeof historicoCargos.$inferSelect;
export type InsertHistoricoCargo = typeof historicoCargos.$inferInsert;

/**
 * Tópicos do fórum interno
 */
export const forumTopicos = mysqlTable("forum_topicos", {
  id: int("id").autoincrement().primaryKey(),
  titulo: varchar("titulo", { length: 255 }).notNull(),
  descricao: text("descricao"),
  categoria: mysqlEnum("categoria", [
    "anuncios",
    "discussoes_gerais",
    "casos_juridicos",
    "suporte",
  ]).notNull(),
  userId: int("user_id").notNull(),
  viewsCount: int("views_count").default(0).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ForumTopico = typeof forumTopicos.$inferSelect;
export type InsertForumTopico = typeof forumTopicos.$inferInsert;

/**
 * Posts do fórum interno
 */
export const forumPosts = mysqlTable("forum_posts", {
  id: int("id").autoincrement().primaryKey(),
  topicoId: int("topico_id").notNull(),
  userId: int("user_id").notNull(),
  conteudo: longtext("conteudo").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type ForumPost = typeof forumPosts.$inferSelect;
export type InsertForumPost = typeof forumPosts.$inferInsert;

/**
 * Mensagens privadas entre membros
 */
export const mensagensPrivadas = mysqlTable("mensagens_privadas", {
  id: int("id").autoincrement().primaryKey(),
  remetenteId: int("remetente_id").notNull(),
  destinatarioId: int("destinatario_id").notNull(),
  conteudo: longtext("conteudo").notNull(),
  lido: boolean("lido").default(false).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type MensagemPrivada = typeof mensagensPrivadas.$inferSelect;
export type InsertMensagemPrivada = typeof mensagensPrivadas.$inferInsert;
