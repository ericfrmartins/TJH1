import crypto from "crypto";

/**
 * Hash de senha usando PBKDF2 (compatível com Node.js nativo)
 * Nota: Em produção, considere usar bcrypt via npm
 */
export function hashSenha(senha: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto
    .pbkdf2Sync(senha, salt, 100000, 64, "sha512")
    .toString("hex");
  return `${salt}:${hash}`;
}

/**
 * Verifica se a senha corresponde ao hash
 */
export function verificarSenha(senha: string, senhaHash: string): boolean {
  try {
    const [salt, hash] = senhaHash.split(":");
    if (!salt || !hash) {
      return false;
    }

    const verificacao = crypto
      .pbkdf2Sync(senha, salt, 100000, 64, "sha512")
      .toString("hex");
    return verificacao === hash;
  } catch (error) {
    console.error("[Auth] Erro ao verificar senha:", error);
    return false;
  }
}

/**
 * Gera um token JWT simples (sem dependências externas)
 * Nota: Para produção, use jsonwebtoken package
 */
export function gerarTokenJWT(
  payload: Record<string, any>,
  secret: string,
  expiracaoMs: number = 24 * 60 * 60 * 1000 // 24 horas
): string {
  const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64");
  const expiracao = Math.floor(Date.now() / 1000) + Math.floor(expiracaoMs / 1000);
  const payloadComExp = { ...payload, exp: expiracao };
  const encodedPayload = Buffer.from(JSON.stringify(payloadComExp)).toString("base64");

  const assinatura = crypto
    .createHmac("sha256", secret)
    .update(`${header}.${encodedPayload}`)
    .digest("base64");

  return `${header}.${encodedPayload}.${assinatura}`;
}

/**
 * Verifica e decodifica um token JWT
 */
export function verificarTokenJWT(
  token: string,
  secret: string
): Record<string, any> | null {
  try {
    const [header, payload, assinatura] = token.split(".");

    if (!header || !payload || !assinatura) {
      return null;
    }

    // Verificar assinatura
    const assinaturaEsperada = crypto
      .createHmac("sha256", secret)
      .update(`${header}.${payload}`)
      .digest("base64");

    if (assinatura !== assinaturaEsperada) {
      return null;
    }

    // Decodificar payload
    const payloadDecodificado = JSON.parse(
      Buffer.from(payload, "base64").toString()
    );

    // Verificar expiração
    if (payloadDecodificado.exp && payloadDecodificado.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return payloadDecodificado;
  } catch (error) {
    console.error("[Auth] Erro ao verificar token JWT:", error);
    return null;
  }
}
