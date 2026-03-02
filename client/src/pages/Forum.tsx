import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { BookOpen, Plus, MessageCircle, Eye } from "lucide-react";
import { useLocation } from "wouter";

type Categoria = "anuncios" | "discussoes_gerais" | "casos_juridicos" | "suporte";

const CATEGORIAS: { value: Categoria; label: string; descricao: string }[] = [
  { value: "anuncios", label: "Anúncios", descricao: "Anúncios oficiais do tribunal" },
  { value: "discussoes_gerais", label: "Discussões Gerais", descricao: "Discussões gerais da comunidade" },
  { value: "casos_juridicos", label: "Casos Jurídicos", descricao: "Discussão de casos e jurisprudência" },
  { value: "suporte", label: "Suporte", descricao: "Suporte e dúvidas do sistema" },
];

export default function Forum() {
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const [categoriaSelecionada, setCategoriaSelecionada] = useState<Categoria>("anuncios");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");

  const { data: topicos, isLoading } = trpc.forum.listarTopicos.useQuery({
    categoria: categoriaSelecionada,
    limite: 20,
    pagina: 1,
  });

  const criarTopico = trpc.forum.criarTopico.useMutation({
    onSuccess: () => {
      setTitulo("");
      setDescricao("");
      setMostrarFormulario(false);
    },
  });

  const handleCriarTopico = async () => {
    if (!titulo.trim() || !descricao.trim()) {
      alert("Preencha todos os campos");
      return;
    }

    await criarTopico.mutateAsync({
      titulo,
      descricao,
      categoria: categoriaSelecionada,
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Você precisa estar autenticado para acessar o fórum.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-primary text-primary-foreground shadow-lg border-b-4 border-accent sticky top-0 z-40">
        <div className="container py-4 flex items-center gap-3">
          <BookOpen className="w-8 h-8" />
          <h1 className="text-2xl font-bold">Fórum Interno</h1>
        </div>
      </header>

      <main className="container py-8">
        {/* Categorias */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {CATEGORIAS.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategoriaSelecionada(cat.value)}
              className={`p-4 rounded-lg border-l-4 transition-all ${
                categoriaSelecionada === cat.value
                  ? "bg-primary/10 border-primary shadow-md"
                  : "bg-card border-accent hover:shadow-sm"
              }`}
            >
              <h3 className="font-bold text-primary mb-1">{cat.label}</h3>
              <p className="text-sm text-foreground/70">{cat.descricao}</p>
            </button>
          ))}
        </div>

        {/* Botão Criar Tópico */}
        <div className="mb-8">
          <Button
            onClick={() => setMostrarFormulario(!mostrarFormulario)}
            className="bg-primary hover:bg-primary/90 text-primary-foreground"
          >
            <Plus className="w-4 h-4 mr-2" />
            Criar Novo Tópico
          </Button>
        </div>

        {/* Formulário Criar Tópico */}
        {mostrarFormulario && (
          <Card className="p-6 mb-8 border-l-4 border-accent">
            <h3 className="text-lg font-bold mb-4 text-primary">Novo Tópico</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Título</label>
                <Input
                  value={titulo}
                  onChange={(e) => setTitulo(e.target.value)}
                  placeholder="Digite o título do tópico"
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Descrição</label>
                <Textarea
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Digite a descrição do tópico"
                  className="w-full"
                  rows={5}
                />
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleCriarTopico}
                  disabled={criarTopico.isPending}
                  className="bg-primary hover:bg-primary/90"
                >
                  {criarTopico.isPending ? "Criando..." : "Criar Tópico"}
                </Button>
                <Button
                  onClick={() => setMostrarFormulario(false)}
                  variant="outline"
                >
                  Cancelar
                </Button>
              </div>
            </div>
          </Card>
        )}

        {/* Lista de Tópicos */}
        <div className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">
              <p className="text-foreground/70">Carregando tópicos...</p>
            </div>
          ) : topicos?.topicos && topicos.topicos.length > 0 ? (
            topicos.topicos.map((topico) => (
              <Card
                key={topico.id}
                className="p-4 hover:shadow-md transition-shadow cursor-pointer border-l-4 border-accent"
                onClick={() => setLocation(`/forum/${topico.id}`)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-bold text-lg text-primary mb-1">{topico.titulo}</h3>
                    <p className="text-foreground/70 text-sm mb-3">{topico.descricao}</p>
                    <div className="flex items-center gap-4 text-sm text-foreground/60">
                      <span className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        {topico.viewsCount} visualizações
                      </span>
                      <span className="text-xs">
                        {new Date(topico.createdAt).toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                  </div>
                  <MessageCircle className="w-6 h-6 text-accent flex-shrink-0" />
                </div>
              </Card>
            ))
          ) : (
            <Card className="p-8 text-center">
              <BookOpen className="w-12 h-12 mx-auto text-foreground/30 mb-4" />
              <p className="text-foreground/70">Nenhum tópico nesta categoria ainda.</p>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
