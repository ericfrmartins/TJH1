import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Gavel, AlertCircle, CheckCircle } from "lucide-react";
import { useLocation } from "wouter";

type Etapa = "nick" | "codigo" | "senha" | "sucesso";

export default function Cadastro() {
  const [, setLocation] = useLocation();
  const [etapa, setEtapa] = useState<Etapa>("nick");
  const [nick, setNick] = useState("");
  const [codigo, setCodigo] = useState("");
  const [codigoGerado, setCodigoGerado] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [erro, setErro] = useState("");

  const gerarCodigo = trpc.auth.gerarCodigoVerificacao.useMutation({
    onSuccess: (data) => {
      setCodigoGerado(data.codigo);
      setEtapa("codigo");
      setErro("");
    },
    onError: (error) => {
      setErro(error.message);
    },
  });

  const cadastro = trpc.auth.cadastro.useMutation({
    onSuccess: () => {
      setEtapa("sucesso");
      setErro("");
      setTimeout(() => setLocation("/login"), 3000);
    },
    onError: (error) => {
      setErro(error.message);
    },
  });

  const handleGerarCodigo = async () => {
    if (!nick.trim()) {
      setErro("Digite seu nickname do Habbo");
      return;
    }
    await gerarCodigo.mutateAsync({ nick });
  };

  const verificarCodigo = trpc.auth.verificarCodigo.useMutation({
    onSuccess: () => {
      setEtapa("senha");
      setErro("");
    },
    onError: (error: any) => {
      setErro(error.message);
    },
  });

  const handleVerificarCodigo = async () => {
    if (!codigo.trim()) {
      setErro("Digite o código que colocou na missão");
      return;
    }
    await verificarCodigo.mutateAsync({ nick, codigo });
  };

  const handleCadastro = async () => {
    if (senha.length < 6) {
      setErro("Senha deve ter no mínimo 6 caracteres");
      return;
    }
    if (senha !== confirmarSenha) {
      setErro("Senhas não conferem");
      return;
    }
    await cadastro.mutateAsync({ nick, senha, codigo });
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
          <p className="text-foreground/70">Criar Nova Conta</p>
        </div>

        {/* Etapa 1: Nick */}
        {etapa === "nick" && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold mb-2">Nickname do Habbo</label>
              <Input
                value={nick}
                onChange={(e) => setNick(e.target.value)}
                placeholder="Digite seu nickname"
                disabled={gerarCodigo.isPending}
              />
            </div>
            <Button
              onClick={handleGerarCodigo}
              disabled={gerarCodigo.isPending}
              className="w-full bg-primary hover:bg-primary/90"
            >
              {gerarCodigo.isPending ? "Gerando código..." : "Gerar Código"}
            </Button>
          </div>
        )}

        {/* Etapa 2: Código */}
        {etapa === "codigo" && (
          <div className="space-y-4">
            <div className="bg-accent/10 border border-accent/30 rounded-lg p-4">
              <p className="text-sm font-semibold text-accent mb-2">Código Gerado:</p>
              <p className="text-2xl font-bold text-primary font-mono">{codigoGerado}</p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-900">
                <strong>Instruções:</strong>
              </p>
              <ol className="text-sm text-blue-900 mt-2 space-y-1 list-decimal list-inside">
                <li>Abra o Habbo</li>
                <li>Vá para seu perfil</li>
                <li>Edite sua missão (motto)</li>
                <li>Cole o código acima</li>
                <li>Salve e volte aqui</li>
              </ol>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Código da Missão</label>
              <Input
                value={codigo}
                onChange={(e) => setCodigo(e.target.value)}
                placeholder="Cole o código que colocou na missão do Habbo"
                disabled={verificarCodigo.isPending}
              />
            </div>

            <Button
              onClick={handleVerificarCodigo}
              disabled={verificarCodigo.isPending}
              className="w-full bg-primary hover:bg-primary/90"
            >
              {verificarCodigo.isPending ? "Verificando..." : "Verificar Código"}
            </Button>

            <Button
              onClick={() => {
                setEtapa("nick");
                setNick("");
                setCodigo("");
                setCodigoGerado("");
              }}
              variant="outline"
              className="w-full"
            >
              Voltar
            </Button>
          </div>
        )}

        {/* Etapa 3: Senha */}
        {etapa === "senha" && (
          <div className="space-y-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex gap-2">
              <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-green-900">Código verificado com sucesso!</p>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Senha</label>
              <Input
                type="password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Mínimo 6 caracteres"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-2">Confirmar Senha</label>
              <Input
                type="password"
                value={confirmarSenha}
                onChange={(e) => setConfirmarSenha(e.target.value)}
                placeholder="Confirme sua senha"
              />
            </div>

            <Button
              onClick={handleCadastro}
              disabled={cadastro.isPending}
              className="w-full bg-primary hover:bg-primary/90"
            >
              {cadastro.isPending ? "Criando conta..." : "Criar Conta"}
            </Button>

            <Button
              onClick={() => setEtapa("codigo")}
              variant="outline"
              className="w-full"
            >
              Voltar
            </Button>
          </div>
        )}

        {/* Etapa 4: Sucesso */}
        {etapa === "sucesso" && (
          <div className="text-center space-y-4">
            <CheckCircle className="w-16 h-16 text-green-600 mx-auto" />
            <div>
              <h2 className="text-xl font-bold text-primary mb-2">Conta Criada!</h2>
              <p className="text-foreground/70">
                Bem-vindo ao Portal TJH! Você será redirecionado para o login em breve.
              </p>
            </div>
          </div>
        )}

        {/* Erro */}
        {erro && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 flex gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-900">{erro}</p>
          </div>
        )}

        {/* Footer */}
        <div className="mt-6 text-center">
          <p className="text-sm text-foreground/70">
            Já tem conta?{" "}
            <a href="/login" className="text-primary font-semibold hover:underline">
              Faça login
            </a>
          </p>
        </div>
      </Card>
    </div>
  );
}
