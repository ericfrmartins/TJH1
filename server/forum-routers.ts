import { router, protectedProcedure, publicProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import * as permissoes from "./permissoes";
import { forumTopicos, forumPosts, mensagensPrivadas } from "../drizzle/schema";
import { eq, desc } from "drizzle-orm";

/**
 * Rotas de fórum interno
 */
export const forumRouter = router({
  /**
   * Listar tópicos por categoria
   */
  listarTopicos: publicProcedure
    .input(
      z.object({
        categoria: z.enum(["anuncios", "discussoes_gerais", "casos_juridicos", "suporte"]),
        limite: z.number().default(20),
        pagina: z.number().default(1),
      })
    )
    .query(async ({ input }) => {
      const topicos = await db.getForumTopicosByCategoria(input.categoria);
      const inicio = (input.pagina - 1) * input.limite;
      const fim = inicio + input.limite;

      return {
        topicos: topicos.slice(inicio, fim),
        total: topicos.length,
        pagina: input.pagina,
        limite: input.limite,
      };
    }),

  /**
   * Obter detalhes de um tópico
   */
  obterTopico: publicProcedure
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const database = await db.getDb();
      if (!database) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      const topico = await database
        .select()
        .from(forumTopicos)
        .where(eq(forumTopicos.id, input.id))
        .limit(1);

      if (topico.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Tópico não encontrado",
        });
      }

      // Incrementar views
      await database
        .update(forumTopicos)
        .set({ viewsCount: (topico[0].viewsCount || 0) + 1 })
        .where(eq(forumTopicos.id, input.id));

      return topico[0];
    }),

  /**
   * Criar novo tópico
   */
  criarTopico: protectedProcedure
    .input(
      z.object({
        titulo: z.string().min(5).max(255),
        descricao: z.string().min(10),
        categoria: z.enum(["anuncios", "discussoes_gerais", "casos_juridicos", "suporte"]),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Verificar permissão de escrita
      const temPermissao = await permissoes.temPermissaoEscrita(ctx.user.id);
      if (!temPermissao) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Sem permissão para criar tópicos",
        });
      }

      const database = await db.getDb();
      if (!database) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      const resultado = await database.insert(forumTopicos).values({
        titulo: input.titulo,
        descricao: input.descricao,
        categoria: input.categoria as any,
        userId: ctx.user.id,
        viewsCount: 0,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      return {
        sucesso: true,
        mensagem: "Tópico criado com sucesso",
      };
    }),

  /**
   * Listar posts de um tópico
   */
  listarPosts: publicProcedure
    .input(z.object({ topicoId: z.number() }))
    .query(async ({ input }) => {
      return await db.getForumPostsByTopico(input.topicoId);
    }),

  /**
   * Criar novo post
   */
  criarPost: protectedProcedure
    .input(
      z.object({
        topicoId: z.number(),
        conteudo: z.string().min(1).max(5000),
      })
    )
    .mutation(async ({ input, ctx }) => {
      // Verificar permissão de escrita
      const temPermissao = await permissoes.temPermissaoEscrita(ctx.user.id);
      if (!temPermissao) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Sem permissão para criar posts",
        });
      }

      const database = await db.getDb();
      if (!database) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      // Verificar se tópico existe
      const topico = await database
        .select()
        .from(forumTopicos)
        .where(eq(forumTopicos.id, input.topicoId))
        .limit(1);

      if (topico.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Tópico não encontrado",
        });
      }

      await database.insert(forumPosts).values({
        topicoId: input.topicoId,
        userId: ctx.user.id,
        conteudo: input.conteudo,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      return {
        sucesso: true,
        mensagem: "Post criado com sucesso",
      };
    }),

  /**
   * Deletar post (apenas autor ou admin)
   */
  deletarPost: protectedProcedure
    .input(z.object({ postId: z.number() }))
    .mutation(async ({ input, ctx }) => {
      const database = await db.getDb();
      if (!database) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      const post = await database
        .select()
        .from(forumPosts)
        .where(eq(forumPosts.id, input.postId))
        .limit(1);

      if (post.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Post não encontrado",
        });
      }

      // Verificar se é autor ou admin
      const ehAutor = post[0].userId === ctx.user.id;
      const ehAdmin = await permissoes.temPermissaoAdmin(ctx.user.id);

      if (!ehAutor && !ehAdmin) {
        throw new TRPCError({
          code: "FORBIDDEN",
          message: "Sem permissão para deletar este post",
        });
      }

      await database.delete(forumPosts).where(eq(forumPosts.id, input.postId));

      return {
        sucesso: true,
        mensagem: "Post deletado com sucesso",
      };
    }),
});

/**
 * Rotas de mensagens privadas
 */
export const mensagensRouter = router({
  /**
   * Enviar mensagem privada
   */
  enviar: protectedProcedure
    .input(
      z.object({
        destinatarioId: z.number(),
        conteudo: z.string().min(1).max(5000),
      })
    )
    .mutation(async ({ input, ctx }) => {
      if (input.destinatarioId === ctx.user.id) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "Não é possível enviar mensagem para si mesmo",
        });
      }

      const database = await db.getDb();
      if (!database) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      // Verificar se destinatário existe
      const destinatario = await db.getUserById(input.destinatarioId);
      if (!destinatario) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Usuário destinatário não encontrado",
        });
      }

      await database.insert(mensagensPrivadas).values({
        remetenteId: ctx.user.id,
        destinatarioId: input.destinatarioId,
        conteudo: input.conteudo,
        lido: false,
        createdAt: new Date(),
      });

      return {
        sucesso: true,
        mensagem: "Mensagem enviada com sucesso",
      };
    }),

  /**
   * Listar conversas do usuário
   */
  listarConversas: protectedProcedure.query(async ({ ctx }) => {
    const database = await db.getDb();
    if (!database) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database not available",
      });
    }

    // Buscar mensagens onde o usuário é remetente ou destinatário
    const mensagens = await database
      .select()
      .from(mensagensPrivadas)
      .orderBy(desc(mensagensPrivadas.createdAt));

    // Agrupar por conversa (com outro usuário)
    const conversas = new Map();

    for (const msg of mensagens) {
      const outroUsuarioId =
        msg.remetenteId === ctx.user.id ? msg.destinatarioId : msg.remetenteId;

      if (!conversas.has(outroUsuarioId)) {
        const outroUsuario = await db.getUserById(outroUsuarioId);
        conversas.set(outroUsuarioId, {
          usuarioId: outroUsuarioId,
          nick: outroUsuario?.nick,
          avatarUrl: outroUsuario?.avatarUrl,
          ultimaMensagem: msg.conteudo,
          dataUltimaMensagem: msg.createdAt,
          naoLidas:
            msg.destinatarioId === ctx.user.id && !msg.lido ? 1 : 0,
        });
      }
    }

    return Array.from(conversas.values());
  }),

  /**
   * Obter mensagens de uma conversa
   */
  obterConversa: protectedProcedure
    .input(z.object({ outroUsuarioId: z.number() }))
    .query(async ({ input, ctx }) => {
      const database = await db.getDb();
      if (!database) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      const mensagens = await database
        .select()
        .from(mensagensPrivadas)
        .orderBy(desc(mensagensPrivadas.createdAt));

      // Filtrar mensagens entre os dois usuários
      const conversaMensagens = mensagens.filter(
        (msg) =>
          (msg.remetenteId === ctx.user.id &&
            msg.destinatarioId === input.outroUsuarioId) ||
          (msg.remetenteId === input.outroUsuarioId &&
            msg.destinatarioId === ctx.user.id)
      );

      // Marcar como lidas
      for (const msg of conversaMensagens) {
        if (msg.destinatarioId === ctx.user.id && !msg.lido) {
          await database
            .update(mensagensPrivadas)
            .set({ lido: true })
            .where(eq(mensagensPrivadas.id, msg.id));
        }
      }

      return conversaMensagens.reverse();
    }),

  /**
   * Contar mensagens não lidas
   */
  contarNaoLidas: protectedProcedure.query(async ({ ctx }) => {
    const database = await db.getDb();
    if (!database) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database not available",
      });
    }

    const mensagens = await database
      .select()
      .from(mensagensPrivadas)
      .where(eq(mensagensPrivadas.destinatarioId, ctx.user.id));

    const naoLidas = mensagens.filter((m) => !m.lido).length;
    return { naoLidas };
  }),
});

/**
 * Rotas de dashboard
 */
export const dashboardRouter = router({
  /**
   * Obter estatísticas do tribunal
   */
  obterEstatisticas: publicProcedure.query(async () => {
    const database = await db.getDb();
    if (!database) {
      throw new TRPCError({
        code: "INTERNAL_SERVER_ERROR",
        message: "Database not available",
      });
    }

    const usuarios = await database.select().from(require("../drizzle/schema").users);
    const topicos = await database.select().from(forumTopicos);
    const posts = await database.select().from(forumPosts);

    return {
      totalUsuarios: usuarios.length,
      totalTopicos: topicos.length,
      totalPosts: posts.length,
      usuariosAtivos: usuarios.filter((u) => u.isActive).length,
    };
  }),

  /**
   * Obter últimas atividades
   */
  obterUltimasAtividades: publicProcedure
    .input(z.object({ limite: z.number().default(10) }))
    .query(async ({ input }) => {
      const database = await db.getDb();
      if (!database) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      const topicos = await database
        .select()
        .from(forumTopicos)
        .orderBy(desc(forumTopicos.createdAt))
        .limit(input.limite);

      const posts = await database
        .select()
        .from(forumPosts)
        .orderBy(desc(forumPosts.createdAt))
        .limit(input.limite);

      // Combinar e ordenar por data
      const atividades = [
        ...topicos.map((t) => ({
          tipo: "topico",
          titulo: t.titulo,
          data: t.createdAt,
          usuarioId: t.userId,
        })),
        ...posts.map((p) => ({
          tipo: "post",
          titulo: p.conteudo.substring(0, 50),
          data: p.createdAt,
          usuarioId: p.userId,
        })),
      ]
        .sort((a, b) => b.data.getTime() - a.data.getTime())
        .slice(0, input.limite);

      return atividades;
    }),
});
