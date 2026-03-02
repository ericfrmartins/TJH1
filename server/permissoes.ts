import { getDb, getCargoById, getUserById } from "./db";

/**
 * Níveis de cargo do TJH
 * 1 = Estagiário, 2 = Advogado Júnior, 3 = Advogado Pleno, 4 = Advogado Sênior,
 * 5 = Juiz, 6 = Desembargador, 7 = Ministro, 8 = Presidente
 */
export const NIVEIS_CARGO = {
  ESTAGIARIO: 1,
  ADVOGADO_JUNIOR: 2,
  ADVOGADO_PLENO: 3,
  ADVOGADO_SENIOR: 4,
  JUIZ: 5,
  DESEMBARGADOR: 6,
  MINISTRO: 7,
  PRESIDENTE: 8,
} as const;

/**
 * Limites de acesso por cargo
 */
export const LIMITES_CARGO = {
  [NIVEIS_CARGO.ESTAGIARIO]: { leitura: true, escrita: false, admin: false },
  [NIVEIS_CARGO.ADVOGADO_JUNIOR]: { leitura: true, escrita: true, admin: false },
  [NIVEIS_CARGO.ADVOGADO_PLENO]: { leitura: true, escrita: true, admin: false },
  [NIVEIS_CARGO.ADVOGADO_SENIOR]: { leitura: true, escrita: true, admin: false },
  [NIVEIS_CARGO.JUIZ]: { leitura: true, escrita: true, admin: false },
  [NIVEIS_CARGO.DESEMBARGADOR]: { leitura: true, escrita: true, admin: true },
  [NIVEIS_CARGO.MINISTRO]: { leitura: true, escrita: true, admin: true },
  [NIVEIS_CARGO.PRESIDENTE]: { leitura: true, escrita: true, admin: true },
} as const;

/**
 * Verifica se um usuário tem permissão de leitura
 */
export async function temPermissaoLeitura(userId: number): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user || !user.cargoId) return false;

  const cargo = await getCargoById(user.cargoId);
  if (!cargo) return false;

  const limite = LIMITES_CARGO[cargo.nivel as keyof typeof LIMITES_CARGO];
  return limite?.leitura ?? false;
}

/**
 * Verifica se um usuário tem permissão de escrita
 */
export async function temPermissaoEscrita(userId: number): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user || !user.cargoId) return false;

  const cargo = await getCargoById(user.cargoId);
  if (!cargo) return false;

  const limite = LIMITES_CARGO[cargo.nivel as keyof typeof LIMITES_CARGO];
  return limite?.escrita ?? false;
}

/**
 * Verifica se um usuário tem permissão de admin
 */
export async function temPermissaoAdmin(userId: number): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user || !user.cargoId) return false;

  const cargo = await getCargoById(user.cargoId);
  if (!cargo) return false;

  const limite = LIMITES_CARGO[cargo.nivel as keyof typeof LIMITES_CARGO];
  return limite?.admin ?? false;
}

/**
 * Verifica se um usuário é Presidente
 */
export async function ehPresidente(userId: number): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user || !user.cargoId) return false;

  const cargo = await getCargoById(user.cargoId);
  return cargo?.nivel === NIVEIS_CARGO.PRESIDENTE;
}

/**
 * Verifica se um usuário é Ministro ou superior
 */
export async function ehMinistroOuSuperior(userId: number): Promise<boolean> {
  const user = await getUserById(userId);
  if (!user || !user.cargoId) return false;

  const cargo = await getCargoById(user.cargoId);
  return (cargo?.nivel ?? 0) >= NIVEIS_CARGO.MINISTRO;
}

/**
 * Obtém o nível de cargo do usuário
 */
export async function getNivelCargo(userId: number): Promise<number> {
  const user = await getUserById(userId);
  if (!user || !user.cargoId) return 0;

  const cargo = await getCargoById(user.cargoId);
  return cargo?.nivel ?? 0;
}

/**
 * Inicializa os cargos padrão do tribunal
 */
export async function inicializarCargos(): Promise<void> {
  const db = await getDb();
  if (!db) return;

  const cargosExistentes = await db.select().from(require("../drizzle/schema").cargos);
  if (cargosExistentes.length > 0) return;

  const cargosDefault = [
    { nome: "Estagiário", nivel: 1, descricao: "Acesso limitado a leitura" },
    { nome: "Advogado Júnior", nivel: 2, descricao: "Advogado em início de carreira" },
    { nome: "Advogado Pleno", nivel: 3, descricao: "Advogado experiente" },
    { nome: "Advogado Sênior", nivel: 4, descricao: "Advogado sênior com experiência" },
    { nome: "Juiz", nivel: 5, descricao: "Magistrado" },
    { nome: "Desembargador", nivel: 6, descricao: "Desembargador com poderes administrativos" },
    { nome: "Ministro", nivel: 7, descricao: "Ministro com poderes administrativos" },
    { nome: "Presidente", nivel: 8, descricao: "Presidente do Tribunal com controle total" },
  ];

  for (const cargo of cargosDefault) {
    try {
      await db.insert(require("../drizzle/schema").cargos).values(cargo);
    } catch (error) {
      console.error(`[Cargos] Erro ao criar cargo ${cargo.nome}:`, error);
    }
  }
}
