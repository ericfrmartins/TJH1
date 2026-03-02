import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getLoginUrl } from "@/const";
import { trpc } from "@/lib/trpc";
import { Gavel, Users, MessageSquare, BookOpen, LogOut } from "lucide-react";

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const { data: stats } = trpc.dashboard.obterEstatisticas.useQuery(undefined, {
    enabled: isAuthenticated,
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5 flex items-center justify-center">
        <div className="text-center">
          <Gavel className="w-16 h-16 mx-auto mb-4 text-primary animate-pulse" />
          <p className="text-primary font-semibold">Carregando Portal TJH...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
        {/* Header */}
        <header className="bg-primary text-primary-foreground shadow-lg border-b-4 border-accent">
          <div className="container py-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Gavel className="w-10 h-10" />
                <div>
                  <h1 className="text-3xl font-bold">Portal TJH</h1>
                  <p className="text-sm text-primary-foreground/80">Tribunal de Justiça Habbo</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Hero Section */}
        <section className="container py-16">
          <div className="text-center mb-12">
            <h2 className="text-4xl font-bold text-primary mb-4">
              Bem-vindo ao Tribunal de Justiça Habbo
            </h2>
            <p className="text-lg text-foreground/70 max-w-2xl mx-auto mb-8">
              Sistema institucional de gestão, comunicação e administração para a comunidade jurídica do Habbo.
            </p>
            <a href={getLoginUrl()}>
              <Button className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 text-lg">
                Entrar no Portal
              </Button>
            </a>
          </div>

          {/* Features Grid */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mt-12">
            <Card className="p-6 border-l-4 border-accent hover:shadow-lg transition-shadow">
              <Users className="w-10 h-10 text-primary mb-4" />
              <h3 className="font-bold text-lg mb-2">Hierarquia de Cargos</h3>
              <p className="text-sm text-foreground/70">
                8 níveis de cargos com permissões progressivas
              </p>
            </Card>

            <Card className="p-6 border-l-4 border-accent hover:shadow-lg transition-shadow">
              <BookOpen className="w-10 h-10 text-primary mb-4" />
              <h3 className="font-bold text-lg mb-2">Fórum Interno</h3>
              <p className="text-sm text-foreground/70">
                Discussões organizadas por categorias
              </p>
            </Card>

            <Card className="p-6 border-l-4 border-accent hover:shadow-lg transition-shadow">
              <MessageSquare className="w-10 h-10 text-primary mb-4" />
              <h3 className="font-bold text-lg mb-2">Mensagens Privadas</h3>
              <p className="text-sm text-foreground/70">
                Comunicação direta entre membros
              </p>
            </Card>

            <Card className="p-6 border-l-4 border-accent hover:shadow-lg transition-shadow">
              <Gavel className="w-10 h-10 text-primary mb-4" />
              <h3 className="font-bold text-lg mb-2">Painel Admin</h3>
              <p className="text-sm text-foreground/70">
                Gestão de usuários e permissões
              </p>
            </Card>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-primary text-primary-foreground mt-16 py-8">
          <div className="container text-center">
            <p className="text-sm">
              © 2026 Portal do Tribunal de Justiça Habbo. Todos os direitos reservados.
            </p>
          </div>
        </footer>
      </div>
    );
  }

  // Página autenticada - Dashboard
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-lg border-b-4 border-accent sticky top-0 z-40">
        <div className="container py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Gavel className="w-8 h-8" />
            <h1 className="text-2xl font-bold">Portal TJH</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="font-semibold">{user?.nick}</p>
              <p className="text-sm text-primary-foreground/80">{user?.email}</p>
            </div>
            <button
              onClick={() => logout()}
              className="p-2 hover:bg-primary/80 rounded-lg transition-colors"
              title="Sair"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground/70">Total de Usuários</p>
                <p className="text-3xl font-bold text-primary">{stats?.totalUsuarios || 0}</p>
              </div>
              <Users className="w-12 h-12 text-accent/50" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground/70">Tópicos do Fórum</p>
                <p className="text-3xl font-bold text-primary">{stats?.totalTopicos || 0}</p>
              </div>
              <BookOpen className="w-12 h-12 text-accent/50" />
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-foreground/70">Posts Publicados</p>
                <p className="text-3xl font-bold text-primary">{stats?.totalPosts || 0}</p>
              </div>
              <MessageSquare className="w-12 h-12 text-accent/50" />
            </div>
          </Card>
        </div>

        {/* Welcome Section */}
        <Card className="p-8 border-l-4 border-accent">
          <h2 className="text-2xl font-bold text-primary mb-4">Bem-vindo ao Portal TJH</h2>
          <p className="text-foreground/70 mb-6">
            Você está logado no sistema institucional do Tribunal de Justiça Habbo. Explore as funcionalidades disponíveis através do menu de navegação.
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <a href="/forum" className="block">
              <Button className="w-full bg-primary hover:bg-primary/90">
                <BookOpen className="w-4 h-4 mr-2" />
                Acessar Fórum
              </Button>
            </a>
            <a href="/mensagens" className="block">
              <Button className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                <MessageSquare className="w-4 h-4 mr-2" />
                Mensagens Privadas
              </Button>
            </a>
          </div>
        </Card>
      </main>
    </div>
  );
}
