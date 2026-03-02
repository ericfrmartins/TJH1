import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { z } from "zod";
import { TRPCError } from "@trpc/server";
import * as db from "./db";
import * as habbo from "./habbo";
import * as auth from "./auth";
import * as permissoes from "./permissoes";
import { sdk } from "./_core/sdk";
import { historicoCargos, cargos, users } from "../drizzle/schema";
import { forumRouter, mensagensRouter, dashboardRouter } from "./forum-routers";
import { eq } from "drizzle-orm";

export const appRouter = router({
  system: systemRouter,

  /**
   * Autenticação própria com API Habbo
   */
  auth: router({
    /**
     * Gerar código de verificação para cadastro
     */
    gerarCodigoVerificacao: publicProcedure
      .input(z.object({ nick: z.string().min(1) }))
      .mutation(async ({ input }) => {
        // Verificar se usuário já existe
        const usuarioExistente = await db.getUserByNick(input.nick);
        if (usuarioExistente) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Usuário já cadastrado",
          });
        }

        // Gerar código aleatório
        const codigo = habbo.gerarCodigoVerificacao();

        // Armazenar código temporariamente (em produção, usar cache com TTL)
        // Por enquanto, retornar o código (em produção seria enviado por email/SMS)
        return {
          codigo,
          instrucoes: `Coloque o código "${codigo}" na missão do Habbo e clique em "Verificar"`,
        };
      }),

    /**
     * Verificar código contra API Habbo
     */
    verificarCodigo: publicProcedure
      .input(
        z.object({
          nick: z.string().min(1),
          codigo: z.string().min(1),
        })
      )
      .mutation(async ({ input }) => {
        // Buscar usuário na API Habbo
        const usuarioHabbo = await habbo.buscarUsuarioHabbo(input.nick);
        if (!usuarioHabbo) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Usuário não encontrado no Habbo",
          });
        }

        // Verificar se código está na missão (motto do Habbo)
        if (!usuarioHabbo.motto || !usuarioHabbo.motto.includes(input.codigo)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Código de verificação inválido. Verifique se colocou corretamente na missão do Habbo.",
          });
        }

        return {
          sucesso: true,
          mensagem: "Código verificado com sucesso!",
        };
      }),

    /**
     * Cadastrar novo usuário com verificação de código
     */
    cadastro: publicProcedure
      .input(
        z.object({
          nick: z.string().min(1),
          senha: z.string().min(6),
          codigo: z.string(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Verificar se usuário já existe
        const usuarioExistente = await db.getUserByNick(input.nick);
        if (usuarioExistente) {
          throw new TRPCError({
            code: "CONFLICT",
            message: "Usuário já cadastrado",
          });
        }

        // Buscar usuário na API Habbo
        const usuarioHabbo = await habbo.buscarUsuarioHabbo(input.nick);
        if (!usuarioHabbo) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Usuário não encontrado no Habbo",
          });
        }

        // Verificar se código está na missão (motto do Habbo)
        if (!usuarioHabbo.motto || !usuarioHabbo.motto.includes(input.codigo)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "Código de verificação inválido. Verifique se colocou na missão do Habbo.",
          });
        }

        // Hash da senha
        const senhaHash = auth.hashSenha(input.senha);

        // Criar usuário
        const database = await db.getDb();
        if (!database) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Database not available",
          });
        }

        // Gerar URL do avatar
        const avatarUrl = `https://www.habbo.com.br/habbo-imaging/avatarimage?figure=${usuarioHabbo.figureString}&size=l`;

        await database.insert(users).values({
          openId: `habbo-${usuarioHabbo.uniqueId}`,
          nick: input.nick,
          habboId: usuarioHabbo.uniqueId,
          avatarUrl,
          senhaHash,
          cargoId: 1,
          isActive: true,
          loginMethod: "habbo",
          role: "user",
          createdAt: new Date(),
          updatedAt: new Date(),
          lastSignedIn: new Date(),
        });

        return {
          sucesso: true,
          mensagem: "Cadastro realizado com sucesso! Faça login para continuar.",
        };
      }),

    /**
     * Login com nickname + senha
     */
    login: publicProcedure
      .input(
        z.object({
          nick: z.string().min(1),
          senha: z.string().min(6),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Buscar usuário
        const usuario = await db.getUserByNick(input.nick);
        if (!usuario) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Nickname ou senha inválidos",
          });
        }

        // Verificar senha
        if (!usuario.senhaHash || !auth.verificarSenha(input.senha, usuario.senhaHash)) {
          throw new TRPCError({
            code: "UNAUTHORIZED",
            message: "Nickname ou senha inválidos",
          });
        }

        // Gerar JWT usando sdk (compatível com authenticateRequest)
        const token = await sdk.createSessionToken(usuario.id, usuario.nick || "");

        // Setar cookie
        const cookieOptions = getSessionCookieOptions(ctx.req);
        ctx.res.cookie(COOKIE_NAME, token, cookieOptions);

        return {
          sucesso: true,
          usuario: {
            id: usuario.id,
            nick: usuario.nick,
            avatarUrl: usuario.avatarUrl,
          },
        };
      }),

    /**
     * Obter usuário atual
     */
    me: protectedProcedure.query(({ ctx }) => {
      return ctx.user;
    }),

    /**
     * Logout
     */
    logout: protectedProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        sucesso: true,
      } as const;
    }),
  }),

  /**
   * Rotas de fórum
   */
  forum: forumRouter,

  /**
   * Rotas de mensagens privadas
   */
  mensagens: mensagensRouter,

  /**
   * Rotas de dashboard
   */
  dashboard: dashboardRouter,

  /**
   * Rotas de usuários
   */
  usuarios: router({
    /**
     * Obter perfil do usuário atual
     */
    perfil: protectedProcedure.query(async ({ ctx }) => {
      const database = await db.getDb();
      if (!database) {
        throw new TRPCError({
          code: "INTERNAL_SERVER_ERROR",
          message: "Database not available",
        });
      }

      const usuario = await database
        .select()
        .from(users)
        .where(eq(users.id, ctx.user.id))
        .limit(1);

      if (usuario.length === 0) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Usuário não encontrado",
        });
      }

      return usuario[0];
    }),

    /**
     * Listar todos os usuários
     */
    listar: protectedProcedure.query(async () => {
      return await db.getAllUsers();
    }),
  }),

  /**
   * Rotas de cargos
   */
  cargos: router({
    /**
     * Listar todos os cargos
     */
    listar: publicProcedure.query(async () => {
      return await db.getAllCargos();
    }),

    /**
     * Alterar cargo de usuário (apenas Presidente/Ministros)
     */
    alterarCargo: protectedProcedure
      .input(
        z.object({
          usuarioId: z.number(),
          cargoNovoId: z.number(),
          motivo: z.string().optional(),
        })
      )
      .mutation(async ({ input, ctx }) => {
        // Verificar permissão
        const temPermissao = await permissoes.temPermissaoAdmin(ctx.user.id);
        if (!temPermissao) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "Sem permissão para alterar cargos",
          });
        }

        const database = await db.getDb();
        if (!database) {
          throw new TRPCError({
            code: "INTERNAL_SERVER_ERROR",
            message: "Database not available",
          });
        }

        // Buscar usuário
        const usuario = await db.getUserById(input.usuarioId);
        if (!usuario) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "Usuário não encontrado",
          });
        }

        // Registrar mudança de cargo
        await database.insert(historicoCargos).values({
          userId: input.usuarioId,
          cargoAnteriorId: usuario.cargoId,
          cargoNovoId: input.cargoNovoId,
          dataMudanca: new Date(),
          responsavelId: ctx.user.id,
          motivo: input.motivo,
        });

        // Atualizar cargo do usuário
        await database
          .update(users)
          .set({ cargoId: input.cargoNovoId, updatedAt: new Date() })
          .where(eq(users.id, input.usuarioId));

        return {
          sucesso: true,
          mensagem: "Cargo alterado com sucesso",
        };
      }),

    /**
     * Obter histórico de cargos de um usuário
     */
    obterHistorico: protectedProcedure
      .input(z.object({ usuarioId: z.number() }))
      .query(async ({ input }) => {
        return await db.getHistoricoCargosUsuario(input.usuarioId);
      }),
  }),
});

export type AppRouter = typeof appRouter;
