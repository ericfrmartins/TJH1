import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { MessageSquare, Send, ArrowLeft } from "lucide-react";

export default function Mensagens() {
  const { user, isAuthenticated } = useAuth();
  const [conversaSelecionada, setConversaSelecionada] = useState<number | null>(null);
  const [mensagem, setMensagem] = useState("");

  const { data: conversas, isLoading: loadingConversas } = trpc.mensagens.listarConversas.useQuery(
    undefined,
    { enabled: isAuthenticated }
  );

  const { data: mensagens, isLoading: loadingMensagens } = trpc.mensagens.obterConversa.useQuery(
    { outroUsuarioId: conversaSelecionada! },
    { enabled: isAuthenticated && conversaSelecionada !== null }
  );

  const enviarMensagem = trpc.mensagens.enviar.useMutation({
    onSuccess: () => {
      setMensagem("");
    },
  });

  const { data: naoLidas } = trpc.mensagens.contarNaoLidas.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  const handleEnviar = async () => {
    if (!mensagem.trim() || !conversaSelecionada) return;

    await enviarMensagem.mutateAsync({
      destinatarioId: conversaSelecionada,
      conteudo: mensagem,
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Você precisa estar autenticado para acessar mensagens.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-lg border-b-4 border-accent sticky top-0 z-40">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <MessageSquare className="w-8 h-8" />
            <h1 className="text-2xl font-bold">Mensagens Privadas</h1>
          </div>
          {naoLidas && naoLidas.naoLidas > 0 && (
            <div className="bg-accent text-accent-foreground px-3 py-1 rounded-full text-sm font-semibold">
              {naoLidas.naoLidas} não lida{naoLidas.naoLidas !== 1 ? "s" : ""}
            </div>
          )}
        </div>
      </header>

      <main className="container py-8">
        <div className="grid md:grid-cols-3 gap-6 h-[600px]">
          {/* Lista de Conversas */}
          <Card className="p-4 overflow-y-auto">
            <h2 className="font-bold text-lg mb-4 text-primary">Conversas</h2>
            {loadingConversas ? (
              <p className="text-foreground/70">Carregando...</p>
            ) : conversas && conversas.length > 0 ? (
              <div className="space-y-2">
                {conversas.map((conversa) => (
                  <button
                    key={conversa.usuarioId}
                    onClick={() => setConversaSelecionada(conversa.usuarioId)}
                    className={`w-full text-left p-3 rounded-lg transition-colors ${
                      conversaSelecionada === conversa.usuarioId
                        ? "bg-primary/20 border-l-4 border-primary"
                        : "hover:bg-muted/50"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{conversa.nick}</p>
                        <p className="text-xs text-foreground/60 truncate">{conversa.ultimaMensagem}</p>
                      </div>
                      {conversa.naoLidas > 0 && (
                        <span className="ml-2 bg-accent text-accent-foreground text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold flex-shrink-0">
                          {conversa.naoLidas}
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-foreground/70 text-sm">Nenhuma conversa ainda.</p>
            )}
          </Card>

          {/* Área de Conversa */}
          {conversaSelecionada ? (
            <Card className="md:col-span-2 p-4 flex flex-col">
              {/* Header da Conversa */}
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <button
                  onClick={() => setConversaSelecionada(null)}
                  className="md:hidden p-2 hover:bg-muted rounded-lg"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h3 className="font-bold text-primary">
                  {conversas?.find((c) => c.usuarioId === conversaSelecionada)?.nick}
                </h3>
              </div>

              {/* Mensagens */}
              <div className="flex-1 overflow-y-auto py-4 space-y-3">
                {loadingMensagens ? (
                  <p className="text-center text-foreground/70">Carregando mensagens...</p>
                ) : mensagens && mensagens.length > 0 ? (
                  mensagens.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex ${msg.remetenteId === user?.id ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-xs px-4 py-2 rounded-lg ${
                          msg.remetenteId === user?.id
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        <p className="text-sm">{msg.conteudo}</p>
                        <p className="text-xs opacity-70 mt-1">
                          {new Date(msg.createdAt).toLocaleTimeString("pt-BR")}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-center text-foreground/70">Nenhuma mensagem nesta conversa.</p>
                )}
              </div>

              {/* Input de Mensagem */}
              <div className="pt-4 border-t border-border space-y-2">
                <Textarea
                  value={mensagem}
                  onChange={(e) => setMensagem(e.target.value)}
                  placeholder="Digite sua mensagem..."
                  className="resize-none"
                  rows={3}
                />
                <Button
                  onClick={handleEnviar}
                  disabled={enviarMensagem.isPending || !mensagem.trim()}
                  className="w-full bg-primary hover:bg-primary/90"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {enviarMensagem.isPending ? "Enviando..." : "Enviar"}
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="md:col-span-2 flex items-center justify-center">
              <div className="text-center">
                <MessageSquare className="w-12 h-12 mx-auto text-foreground/30 mb-4" />
                <p className="text-foreground/70">Selecione uma conversa para começar</p>
              </div>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
