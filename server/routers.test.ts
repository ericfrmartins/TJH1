import { describe, it, expect, beforeEach, vi } from "vitest";
import * as habbo from "./habbo";
import * as auth from "./auth";
import * as permissoes from "./permissoes";

describe("Habbo API Integration", () => {
  it("deve gerar um código de verificação aleatório", () => {
    const codigo1 = habbo.gerarCodigoVerificacao();
    const codigo2 = habbo.gerarCodigoVerificacao();

    expect(codigo1).toHaveLength(8);
    expect(codigo2).toHaveLength(8);
    expect(codigo1).not.toBe(codigo2);
    expect(/^[A-Z0-9]+$/.test(codigo1)).toBe(true);
  });

  it("deve retornar null para usuário Habbo inexistente", async () => {
    const resultado = await habbo.buscarUsuarioHabbo("UsuarioInexistente123456789");
    // Pode ser null ou um erro dependendo da API
    expect(resultado === null || resultado === undefined).toBe(true);
  });
});

describe("Autenticação - Hash de Senha", () => {
  it("deve criar hash diferente para mesma senha", () => {
    const senha = "SenhaSegura123";
    const hash1 = auth.hashSenha(senha);
    const hash2 = auth.hashSenha(senha);

    expect(hash1).not.toBe(hash2);
    expect(hash1).toContain(":");
    expect(hash2).toContain(":");
  });

  it("deve verificar senha corretamente", () => {
    const senha = "SenhaSegura123";
    const hash = auth.hashSenha(senha);

    expect(auth.verificarSenha(senha, hash)).toBe(true);
    expect(auth.verificarSenha("SenhaErrada", hash)).toBe(false);
  });

  it("deve rejeitar hash inválido", () => {
    expect(auth.verificarSenha("qualquer_senha", "hash_invalido")).toBe(false);
    expect(auth.verificarSenha("qualquer_senha", "")).toBe(false);
  });
});

describe("JWT Token", () => {
  const secret = "test_secret_key";

  it("deve gerar um token JWT válido", () => {
    const payload = { userId: 1, nick: "TestUser" };
    const token = auth.gerarTokenJWT(payload, secret);

    expect(token).toContain(".");
    const partes = token.split(".");
    expect(partes).toHaveLength(3);
  });

  it("deve verificar token JWT válido", () => {
    const payload = { userId: 1, nick: "TestUser" };
    const token = auth.gerarTokenJWT(payload, secret, 60000); // 1 minuto

    const verificado = auth.verificarTokenJWT(token, secret);
    expect(verificado).not.toBeNull();
    expect(verificado?.userId).toBe(1);
    expect(verificado?.nick).toBe("TestUser");
  });

  it("deve rejeitar token com secret inválido", () => {
    const payload = { userId: 1, nick: "TestUser" };
    const token = auth.gerarTokenJWT(payload, secret);

    const verificado = auth.verificarTokenJWT(token, "wrong_secret");
    expect(verificado).toBeNull();
  });

  it("deve rejeitar token expirado", () => {
    const payload = { userId: 1, nick: "TestUser" };
    const token = auth.gerarTokenJWT(payload, secret, -1000); // Expirado

    const verificado = auth.verificarTokenJWT(token, secret);
    expect(verificado).toBeNull();
  });

  it("deve rejeitar token malformado", () => {
    expect(auth.verificarTokenJWT("token_invalido", secret)).toBeNull();
    expect(auth.verificarTokenJWT("", secret)).toBeNull();
    expect(auth.verificarTokenJWT("a.b", secret)).toBeNull();
  });
});

describe("Permissões por Cargo", () => {
  it("deve ter níveis de cargo corretos", () => {
    expect(permissoes.NIVEIS_CARGO.ESTAGIARIO).toBe(1);
    expect(permissoes.NIVEIS_CARGO.ADVOGADO_JUNIOR).toBe(2);
    expect(permissoes.NIVEIS_CARGO.ADVOGADO_PLENO).toBe(3);
    expect(permissoes.NIVEIS_CARGO.ADVOGADO_SENIOR).toBe(4);
    expect(permissoes.NIVEIS_CARGO.JUIZ).toBe(5);
    expect(permissoes.NIVEIS_CARGO.DESEMBARGADOR).toBe(6);
    expect(permissoes.NIVEIS_CARGO.MINISTRO).toBe(7);
    expect(permissoes.NIVEIS_CARGO.PRESIDENTE).toBe(8);
  });

  it("deve ter limites de acesso corretos", () => {
    // Estagiário: apenas leitura
    expect(permissoes.LIMITES_CARGO[1]).toEqual({
      leitura: true,
      escrita: false,
      admin: false,
    });

    // Advogado Júnior: leitura e escrita
    expect(permissoes.LIMITES_CARGO[2]).toEqual({
      leitura: true,
      escrita: true,
      admin: false,
    });

    // Desembargador: admin
    expect(permissoes.LIMITES_CARGO[6]).toEqual({
      leitura: true,
      escrita: true,
      admin: true,
    });

    // Presidente: admin
    expect(permissoes.LIMITES_CARGO[8]).toEqual({
      leitura: true,
      escrita: true,
      admin: true,
    });
  });
});
