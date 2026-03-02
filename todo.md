# Portal TJH - TODO

## RECONSTRUÇÃO: Autenticação Própria com API Habbo
- [x] Remover todas as rotas OAuth do Manus
- [x] Remover dependências de OAuth do contexto
- [x] Implementar rota de cadastro com código de missão
- [x] Implementar rota de login com nickname + senha
- [x] Implementar rota de logout
- [x] Criar páginas de cadastro e login no frontend
- [x] Testar fluxo completo de autenticação (13 testes passando)

## Funcionalidades Principais (Já Implementadas)
- [x] Banco de dados com todas as tabelas
- [x] Hierarquia de 8 cargos
- [x] Sistema de permissões por cargo
- [x] Fórum interno com 4 categorias
- [x] Sistema de mensagens privadas
- [x] Dashboard com estatísticas
- [x] Painel administrativo
- [x] Design institucional azul/branco/dourado


## Sistema de RH - Cadastro e Gestão de Servidores
- [x] Criar página de RH com dashboard de servidores
- [x] Implementar formulário de cadastro de servidor
- [x] Criar rota backend para cadastro de servidor
- [x] Implementar perfil do servidor com avatar e histórico
- [x] Criar timeline visual de histórico de promoções
- [x] Implementar gerenciamento de cargos (promover/rebaixar)
- [x] Criar filtros e busca na listagem de servidores
- [x] Adicionar validação de dados do Habbo no cadastro


## BUG FIX: Autenticação
- [x] Corrigir incompatibilidade entre gerarTokenJWT() e sdk.authenticateRequest()
- [x] Usar sdk.createSessionToken() no login para compatibilidade
- [x] Corrigir upsertUser() para adicionar nick ao updateSet
