import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { trpc } from "@/lib/trpc";
import { Users, Plus, Search, Eye, Edit2, Trash2, Award } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";

export default function RH() {
  const { user } = useAuth();
  const [busca, setBusca] = useState("");
  const [modalAberto, setModalAberto] = useState(false);
  const [perfilSelecionado, setPerfilSelecionado] = useState<any>(null);

  // Listar todos os usuários
  const { data: usuarios = [] } = trpc.usuarios.listar.useQuery();

  // Listar cargos
  const { data: cargos = [] } = trpc.cargos.listar.useQuery();

  // Filtrar usuários por busca
  const usuariosFiltrados = usuarios.filter(
    (u) =>
      u.nick?.toLowerCase().includes(busca.toLowerCase()) ||
      u.habboId?.toString().includes(busca)
  );

  const obterNomeCargo = (cargoId: number) => {
    return cargos.find((c) => c.id === cargoId)?.nome || "Desconhecido";
  };

  const abrirPerfil = (usuario: any) => {
    setPerfilSelecionado(usuario);
    setModalAberto(true);
  };

  // Verificar se usuário é admin
  const isAdmin = user?.role === "admin";

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <Users className="w-8 h-8 text-primary" />
              <h1 className="text-3xl font-bold text-primary">Sistema de RH</h1>
            </div>
            {isAdmin && (
              <Button className="bg-primary hover:bg-primary/90 gap-2">
                <Plus className="w-4 h-4" />
                Novo Servidor
              </Button>
            )}
          </div>
          <p className="text-foreground/70">Gestão de servidores do Tribunal de Justiça Habbo</p>
        </div>

        {/* Barra de Busca */}
        <Card className="mb-6 p-4">
          <div className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/50" />
              <Input
                placeholder="Buscar por nick ou ID do Habbo..."
                value={busca}
                onChange={(e) => setBusca(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </Card>

        {/* Listagem de Servidores */}
        <div className="grid gap-4">
          {usuariosFiltrados.length === 0 ? (
            <Card className="p-8 text-center">
              <Users className="w-12 h-12 text-foreground/30 mx-auto mb-4" />
              <p className="text-foreground/70">Nenhum servidor encontrado</p>
            </Card>
          ) : (
            usuariosFiltrados.map((usuario) => (
              <Card key={usuario.id} className="p-4 hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <img
                    src={usuario.avatarUrl || ""}
                    alt={usuario.nick || "Servidor"}
                    className="w-16 h-16 rounded-lg border-2 border-primary/20"
                  />

                  {/* Informações */}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-bold text-primary">{usuario.nick || "Servidor"}</h3>
                      <span className="text-sm text-foreground/60">ID: {usuario.habboId || "N/A"}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Award className="w-4 h-4 text-accent" />
                      <span className="font-semibold text-foreground">
                        {obterNomeCargo(usuario.cargoId || 1)}
                      </span>
                    </div>
                    <p className="text-xs text-foreground/50 mt-1">
                      Cadastrado em {new Date(usuario.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>

                  {/* Ações */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => abrirPerfil(usuario)}
                      className="gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      Perfil
                    </Button>
                    {isAdmin && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2"
                        >
                          <Edit2 className="w-4 h-4" />
                          Editar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-2 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                          Deletar
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Modal de Perfil */}
        <Dialog open={modalAberto} onOpenChange={setModalAberto}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Perfil do Servidor</DialogTitle>
            </DialogHeader>

            {perfilSelecionado && (
              <div className="space-y-6">
                {/* Header do Perfil */}
                <div className="flex items-center gap-4 pb-4 border-b">
                  <img
                    src={perfilSelecionado.avatarUrl || ""}
                    alt={perfilSelecionado.nick || "Servidor"}
                    className="w-24 h-24 rounded-lg border-2 border-primary/20"
                  />
                  <div>
                    <h2 className="text-2xl font-bold text-primary">{perfilSelecionado.nick || "Servidor"}</h2>
                    <p className="text-sm text-foreground/60">ID Habbo: {perfilSelecionado.habboId || "N/A"}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <Award className="w-4 h-4 text-accent" />
                      <span className="font-semibold">{obterNomeCargo(perfilSelecionado.cargoId || 1)}</span>
                    </div>
                  </div>
                </div>

                {/* Informações */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-foreground/60">Data de Cadastro</p>
                    <p className="font-semibold">
                      {new Date(perfilSelecionado.createdAt).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-foreground/60">Último Acesso</p>
                    <p className="font-semibold">
                      {new Date(perfilSelecionado.lastSignedIn).toLocaleDateString("pt-BR")}
                    </p>
                  </div>
                </div>

                {/* Histórico de Promoções */}
                <div>
                  <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                    <Award className="w-5 h-5 text-accent" />
                    Histórico de Promoções
                  </h3>
                  <HistoricoPromocoesTimeline usuarioId={perfilSelecionado.id} />
                </div>

                {/* Ações */}
                {isAdmin && (
                  <div className="flex gap-2 pt-4 border-t">
                    <Button className="flex-1 bg-primary hover:bg-primary/90">
                      Promover/Rebaixar
                    </Button>
                    <Button variant="outline" className="flex-1">
                      Editar Informações
                    </Button>
                  </div>
                )}
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}

// Componente para exibir histórico de promoções
function HistoricoPromocoesTimeline({ usuarioId }: { usuarioId: number }) {
  const { data: historico = [] } = trpc.cargos.obterHistorico.useQuery({ usuarioId });
  const { data: cargos = [] } = trpc.cargos.listar.useQuery();

  const obterNomeCargo = (cargoId: number) => {
    return cargos.find((c) => c.id === cargoId)?.nome || "Desconhecido";
  };

  if (historico.length === 0) {
    return (
      <div className="text-center py-8 text-foreground/60">
        <p>Sem histórico de promoções ainda</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {historico.map((item: any, index: number) => (
        <div key={index} className="flex gap-4">
          {/* Linha vertical */}
          {index < historico.length - 1 && (
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 rounded-full bg-accent border-2 border-background"></div>
              <div className="w-0.5 h-12 bg-accent/30 my-1"></div>
            </div>
          )}
          {index === historico.length - 1 && (
            <div className="flex flex-col items-center">
              <div className="w-3 h-3 rounded-full bg-accent border-2 border-background"></div>
            </div>
          )}

          {/* Conteúdo */}
          <div className="pb-4">
            <div className="bg-accent/10 rounded-lg p-3 border border-accent/20">
              <p className="font-semibold text-sm">
                {obterNomeCargo(item.cargoAnteriorId)} → {obterNomeCargo(item.cargoNovoId)}
              </p>
              <p className="text-xs text-foreground/60 mt-1">
                {new Date(item.dataMudanca).toLocaleDateString("pt-BR", {
                  weekday: "long",
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
              {item.motivo && (
                <p className="text-xs text-foreground/70 mt-2 italic">"{item.motivo}"</p>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
