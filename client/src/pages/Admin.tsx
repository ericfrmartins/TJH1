import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { Shield, Users, TrendingUp, AlertCircle } from "lucide-react";

export default function Admin() {
  const { user, isAuthenticated } = useAuth();
  const [usuarioSelecionado, setUsuarioSelecionado] = useState<number | null>(null);
  const [cargoNovoId, setCargoNovoId] = useState<number | null>(null);
  const [motivo, setMotivo] = useState("");

  const { data: usuarios, isLoading: loadingUsuarios } = trpc.usuarios.listar.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const { data: cargos } = trpc.cargos.listar.useQuery();

  const { data: historico } = trpc.cargos.obterHistorico.useQuery(
    { usuarioId: usuarioSelecionado! },
    { enabled: usuarioSelecionado !== null }
  );

  const alterarCargo = trpc.cargos.alterarCargo.useMutation({
    onSuccess: () => {
      setCargoNovoId(null);
      setMotivo("");
      setUsuarioSelecionado(null);
    },
  });

  const handleAlterarCargo = async () => {
    if (!usuarioSelecionado || !cargoNovoId) {
      alert("Selecione um usuário e um cargo");
      return;
    }

    await alterarCargo.mutateAsync({
      usuarioId: usuarioSelecionado,
      cargoNovoId,
      motivo: motivo || undefined,
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Você precisa estar autenticado para acessar o painel administrativo.</p>
      </div>
    );
  }

  const usuarioAtual = usuarios?.find((u) => u.id === user?.id);
  const cargoAtual = cargos?.find((c) => c.id === usuarioAtual?.cargoId);

  // Verificar se tem permissão (Presidente ou Ministro)
  const temPermissao = cargoAtual && cargoAtual.nivel >= 7;

  if (!temPermissao) {
    return (
      <div className="min-h-screen bg-background">
        <header className="bg-primary text-primary-foreground shadow-lg border-b-4 border-accent">
          <div className="container py-4 flex items-center gap-3">
            <Shield className="w-8 h-8" />
            <h1 className="text-2xl font-bold">Painel Administrativo</h1>
          </div>
        </header>

        <main className="container py-8">
          <Card className="p-8 border-l-4 border-accent bg-accent/5">
            <div className="flex items-center gap-4">
              <AlertCircle className="w-12 h-12 text-accent flex-shrink-0" />
              <div>
                <h2 className="text-lg font-bold text-primary mb-2">Acesso Restrito</h2>
                <p className="text-foreground/70">
                  Apenas Presidente e Ministros podem acessar o painel administrativo.
                </p>
              </div>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-lg border-b-4 border-accent sticky top-0 z-40">
        <div className="container py-4 flex items-center gap-3">
          <Shield className="w-8 h-8" />
          <h1 className="text-2xl font-bold">Painel Administrativo</h1>
        </div>
      </header>

      <main className="container py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground/70">Total de Usuários</p>
                <p className="text-3xl font-bold text-primary">{usuarios?.length || 0}</p>
              </div>
              <Users className="w-12 h-12 text-accent/50" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground/70">Cargos Disponíveis</p>
                <p className="text-3xl font-bold text-primary">{cargos?.length || 0}</p>
              </div>
              <TrendingUp className="w-12 h-12 text-accent/50" />
            </div>
          </Card>

          <Card className="p-6">
            <div>
              <p className="text-sm text-foreground/70">Seu Cargo</p>
              <p className="text-xl font-bold text-primary">{cargoAtual?.nome}</p>
              <p className="text-xs text-foreground/60 mt-1">Nível {cargoAtual?.nivel}/8</p>
            </div>
          </Card>
        </div>

        {/* Gerenciamento de Cargos */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Lista de Usuários */}
          <Card className="p-6">
            <h2 className="text-lg font-bold mb-4 text-primary">Usuários</h2>
            <div className="space-y-2 max-h-96 overflow-y-auto">
              {loadingUsuarios ? (
                <p className="text-foreground/70">Carregando...</p>
              ) : usuarios && usuarios.length > 0 ? (
                usuarios.map((u) => (
                  <button
                    key={u.id}
                    onClick={() => setUsuarioSelecionado(u.id)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      usuarioSelecionado === u.id
                        ? "bg-primary/20 border-l-4 border-primary"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-sm">{u.nick}</p>
                        <p className="text-xs text-foreground/60">
                          {cargos?.find((c) => c.id === u.cargoId)?.nome || "Sem cargo"}
                        </p>
                      </div>
                      <span className="text-xs bg-accent/20 text-accent px-2 py-1 rounded">
                        ID: {u.id}
                      </span>
                    </div>
                  </button>
                ))
              ) : (
                <p className="text-foreground/70 text-sm">Nenhum usuário encontrado.</p>
              )}
            </div>
          </Card>

          {/* Alterar Cargo */}
          {usuarioSelecionado && (
            <Card className="p-6 border-l-4 border-accent">
              <h2 className="text-lg font-bold mb-4 text-primary">Alterar Cargo</h2>

              {/* Usuário Selecionado */}
              <div className="mb-4 p-3 bg-muted/30 rounded-lg">
                <p className="text-sm text-foreground/70">Usuário Selecionado</p>
                <p className="font-semibold">
                  {usuarios?.find((u) => u.id === usuarioSelecionado)?.nick}
                </p>
                <p className="text-xs text-foreground/60 mt-1">
                  Cargo Atual:{" "}
                  {cargos?.find(
                    (c) => c.id === usuarios?.find((u) => u.id === usuarioSelecionado)?.cargoId
                  )?.nome || "Sem cargo"}
                </p>
              </div>

              {/* Novo Cargo */}
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2">Novo Cargo</label>
                <select
                  value={cargoNovoId || ""}
                  onChange={(e) => setCargoNovoId(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background"
                >
                  <option value="">Selecione um cargo</option>
                  {cargos?.map((cargo) => (
                    <option key={cargo.id} value={cargo.id}>
                      {cargo.nome} (Nível {cargo.nivel})
                    </option>
                  ))}
                </select>
              </div>

              {/* Motivo */}
              <div className="mb-4">
                <label className="block text-sm font-semibold mb-2">Motivo (opcional)</label>
                <Textarea
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Digite o motivo da mudança de cargo"
                  rows={3}
                  className="resize-none"
                />
              </div>

              {/* Histórico */}
              {historico && historico.length > 0 && (
                <div className="mb-4 p-3 bg-muted/20 rounded-lg">
                  <p className="text-sm font-semibold mb-2 text-primary">Histórico de Cargos</p>
                  <div className="space-y-1 text-xs">
                    {historico.slice(0, 3).map((h) => (
                      <div key={h.id} className="text-foreground/70">
                        <p>
                          {new Date(h.dataMudanca).toLocaleDateString("pt-BR")} -{" "}
                          {cargos?.find((c) => c.id === h.cargoNovoId)?.nome}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Botões */}
              <div className="flex gap-2">
                <Button
                  onClick={handleAlterarCargo}
                  disabled={alterarCargo.isPending || !cargoNovoId}
                  className="flex-1 bg-primary hover:bg-primary/90"
                >
                  {alterarCargo.isPending ? "Alterando..." : "Alterar Cargo"}
                </Button>
                <Button
                  onClick={() => setUsuarioSelecionado(null)}
                  variant="outline"
                  className="flex-1"
                >
                  Cancelar
                </Button>
              </div>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
