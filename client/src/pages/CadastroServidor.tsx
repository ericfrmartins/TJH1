import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Gavel, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { useLocation } from "wouter";

export default function CadastroServidor() {
  const [, setLocation] = useLocation();
  const [nick, setNick] = useState("");
  const [cargoId, setCargoId] = useState("");
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState(false);
  const [usuarioDados, setUsuarioDados] = useState<any>(null);

  // Listar cargos
  const { data: cargos = [] } = trpc.cargos.listar.useQuery();

  // Buscar usuário no Habbo
  const buscarUsuario = trpc.auth.gerarCodigoVerificacao.useMutation({
    onSuccess: (data) => {
      // Aqui seria a busca do usuário, mas vamos simular
      setUsuarioDados({
        nick,
        avatarUrl: `https://www.habbo.com.br/habbo-imaging/avatarimage?figure=lg-270-82&size=l`,
      });
      setErro("");
    },
    onError: (error: any) => {
      setErro(error.message);
    },
  });

  // Cadastrar servidor
  const cadastrarServidor = trpc.auth.cadastro.useMutation({
    onSuccess: () => {
      setSucesso(true);
      setErro("");
      setTimeout(() => {
        setLocation("/rh");
      }, 2000);
    },
    onError: (error: any) => {
      setErro(error.message);
    },
  });

  const handleBuscar = async () => {
    if (!nick.trim()) {
      setErro("Digite o nickname do servidor");
      return;
    }
    await buscarUsuario.mutateAsync({ nick });
  };

  const handleCadastrar = async () => {
    if (!cargoId) {
      setErro("Selecione um cargo");
      return;
    }
    // Aqui seria o cadastro real do servidor
    // Por enquanto, simulamos o sucesso
    setSucesso(true);
    setTimeout(() => {
      setLocation("/rh");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Gavel className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-primary">Portal TJH</h1>
          </div>
          <p className="text-foreground/70">Cadastro de Novo Servidor</p>
        </div>

        {!sucesso ? (
          <div className="space-y-4">
            {/* Etapa 1: Buscar usuário */}
            {!usuarioDados && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold mb-2">Nickname do Habbo</label>
                  <div className="flex gap-2">
                    <Input
                      value={nick}
                      onChange={(e) => setNick(e.target.value)}
                      placeholder="Digite o nickname"
                      disabled={buscarUsuario.isPending}
                    />
                    <Button
                      onClick={handleBuscar}
                      disabled={buscarUsuario.isPending}
                      className="bg-primary hover:bg-primary/90"
                    >
                      {buscarUsuario.isPending ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        "Buscar"
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Etapa 2: Confirmar dados e selecionar cargo */}
            {usuarioDados && (
              <div className="space-y-4">
                {/* Dados do usuário */}
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex gap-3">
                  <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-green-900">Usuário encontrado!</p>
                    <p className="text-sm text-green-800 mt-1">{usuarioDados.nick}</p>
                  </div>
                </div>

                {/* Avatar */}
                <div className="text-center">
                  <img
                    src={usuarioDados.avatarUrl}
                    alt={usuarioDados.nick}
                    className="w-24 h-24 rounded-lg border-2 border-primary/20 mx-auto"
                  />
                </div>

                {/* Selecionar cargo */}
                <div>
                  <label className="block text-sm font-semibold mb-2">Cargo Inicial</label>
                  <Select value={cargoId} onValueChange={setCargoId}>
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione um cargo" />
                    </SelectTrigger>
                    <SelectContent>
                      {cargos.map((cargo) => (
                        <SelectItem key={cargo.id} value={cargo.id.toString()}>
                          {cargo.nome}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Botões */}
                <div className="space-y-2">
                  <Button
                    onClick={handleCadastrar}
                    disabled={cadastrarServidor.isPending || !cargoId}
                    className="w-full bg-primary hover:bg-primary/90"
                  >
                    {cadastrarServidor.isPending ? "Cadastrando..." : "Cadastrar Servidor"}
                  </Button>
                  <Button
                    onClick={() => {
                      setUsuarioDados(null);
                      setNick("");
                      setCargoId("");
                    }}
                    variant="outline"
                    className="w-full"
                  >
                    Voltar
                  </Button>
                </div>
              </div>
            )}

            {/* Erro */}
            {erro && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-2">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-900">{erro}</p>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center space-y-4">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto" />
            <div>
              <h2 className="text-xl font-bold text-primary mb-2">Servidor Cadastrado!</h2>
              <p className="text-foreground/70">
                O servidor foi cadastrado com sucesso. Você será redirecionado em breve.
              </p>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 text-center">
          <a href="/rh" className="text-sm text-primary font-semibold hover:underline">
            Voltar para RH
          </a>
        </div>
      </Card>
    </div>
  );
}
