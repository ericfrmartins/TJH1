import axios from "axios";

const HABBO_API_BASE = "https://www.habbo.com.br/api/public";

export interface HabboUserData {
  uniqueId: string;
  name: string;
  motto: string;
  figureString: string;
}

export interface ValidacaoHabboResult {
  valid: boolean;
  habboId?: string;
  nick?: string;
  avatarUrl?: string;
  error?: string;
}

/**
 * Busca dados do usuário Habbo pela API pública
 */
export async function buscarUsuarioHabbo(nick: string): Promise<HabboUserData | null> {
  try {
    const response = await axios.get(`${HABBO_API_BASE}/users?name=${encodeURIComponent(nick)}`);
    const data = response.data;

    if (!data || !data.uniqueId) {
      return null;
    }

    return {
      uniqueId: data.uniqueId,
      name: data.name,
      motto: data.motto || "",
      figureString: data.figureString,
    };
  } catch (error) {
    console.error("[Habbo API] Erro ao buscar usuário:", error);
    return null;
  }
}

/**
 * Valida se o código de verificação está na missão do usuário Habbo
 */
export async function validarCodigoMissao(
  nick: string,
  codigo: string
): Promise<ValidacaoHabboResult> {
  try {
    const habboUser = await buscarUsuarioHabbo(nick);

    if (!habboUser) {
      return {
        valid: false,
        error: "Usuário Habbo não encontrado",
      };
    }

    const missao = habboUser.motto || "";

    if (!missao.includes(codigo)) {
      return {
        valid: false,
        error: "Código não encontrado na missão do Habbo",
      };
    }

    // Gerar URL do avatar
    const avatarUrl = `https://www.habbo.com.br/habbo-imaging/avatarimage?figure=${habboUser.figureString}&size=l`;

    return {
      valid: true,
      habboId: habboUser.uniqueId,
      nick: habboUser.name,
      avatarUrl,
    };
  } catch (error) {
    console.error("[Habbo API] Erro na validação:", error);
    return {
      valid: false,
      error: "Erro ao validar com Habbo API",
    };
  }
}

/**
 * Gera um código aleatório para verificação
 */
export function gerarCodigoVerificacao(): string {
  return Math.random().toString(36).substring(2, 10).toUpperCase();
}
