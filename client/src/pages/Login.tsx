import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { Gavel, AlertCircle } from "lucide-react";
import { useLocation } from "wouter";

export default function Login() {
  const [, setLocation] = useLocation();
  const [nick, setNick] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");

  const login = trpc.auth.login.useMutation({
    onSuccess: () => {
      setErro("");
      setLocation("/");
    },
    onError: (error) => {
      setErro(error.message);
    },
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nick.trim()) {
      setErro("Digite seu nickname");
      return;
    }

    if (!senha.trim()) {
      setErro("Digite sua senha");
      return;
    }

    await login.mutateAsync({ nick, senha });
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
          <p className="text-foreground/70">Tribunal de Justiça Habbo</p>
        </div>

        {/* Formulário */}
        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-2">Nickname do Habbo</label>
            <Input
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              placeholder="Digite seu nickname"
              disabled={login.isPending}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Senha</label>
            <Input
              type="password"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              placeholder="Digite sua senha"
              disabled={login.isPending}
            />
          </div>

          <Button
            type="submit"
            disabled={login.isPending}
            className="w-full bg-primary hover:bg-primary/90"
          >
            {login.isPending ? "Entrando..." : "Entrar"}
          </Button>
        </form>

        {/* Erro */}
        {erro && (
          <div className="mt-4 bg-red-50 border border-red-200 rounded-lg p-4 flex gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-900">{erro}</p>
          </div>
        )}

        {/* Divider */}
        <div className="my-6 flex items-center gap-4">
          <div className="flex-1 h-px bg-border" />
          <span className="text-sm text-foreground/50">ou</span>
          <div className="flex-1 h-px bg-border" />
        </div>

        {/* Cadastro */}
        <div className="text-center">
          <p className="text-sm text-foreground/70 mb-4">Ainda não tem conta?</p>
          <Button
            onClick={() => setLocation("/cadastro")}
            variant="outline"
            className="w-full"
          >
            Criar Nova Conta
          </Button>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-6 border-t border-border text-center">
          <p className="text-xs text-foreground/50">
            © 2026 Portal do Tribunal de Justiça Habbo
          </p>
        </div>
      </Card>
    </div>
  );
}
