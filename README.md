# ICM Mensagens Bíblicas

Aplicação web para armazenar, buscar e curar mensagens bíblicas da ICM, com login Google (Supabase), aprovação manual de acesso, anonimato do autor para usuários comuns, vínculo obrigatório com igreja, registro de uso por igreja/data e painel administrativo.

## Stack

- Next.js 15 (App Router) + TypeScript + Tailwind CSS
- Supabase (Auth Google, Postgres, RLS)
- Zod para validação

## Planilha de referência (somente documentação)

A planilha Google [**ICM Mensagens Bíblicas — Modelo de Dados**](https://docs.google.com/spreadsheets/d/1M-QgsDhSUZh36VlsoeBIyIN4n16z1yIfjk6ueMVkQ6c/edit) é um espelho legível do esquema para pessoas. **Não** é fonte de dados da aplicação: não há importação, sync ou leitura em tempo de execução. O banco é definido pelas migrations em `supabase/migrations/`. A aba `igrejas` da planilha corresponde à tabela `igrejas`, com as igrejas pré-cadastradas **ICM Santa Efigênia** e **ICM Paraíso** (seed na migration).

## Configuração do Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **SQL Editor**, execute os arquivos em `supabase/migrations/` na ordem do nome.
3. Em **Authentication → Providers**, habilite **Google** e configure Client ID, Client Secret e a URL de redirect:
   - Desenvolvimento: `http://localhost:3000/auth/callback`
   - Produção: `https://seu-dominio/auth/callback`
4. Copie `.env.example` para `.env.local` e preencha:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (apenas servidor; script de export)
   - `NEXT_PUBLIC_SITE_URL`

## Primeiro acesso

O **primeiro** usuário que entrar com Google vira administrador aprovado automaticamente (trigger `handle_new_user`). Os demais ficam em **pendente** até aprovação em `/admin/usuarios`. Depois da aprovação, cada usuário deve escolher a igreja em `/selecionar-igreja` antes de usar o app.

## Desenvolvimento

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Backup export

Com as variáveis de ambiente configuradas:

```bash
npm run export
```

Gera `./backups/AAAA-MM-DD.json` com usuários, igrejas, temas, mensagens, usos, denúncias etc.

## Texto bíblico local

A seleção de versículos usa JSON empacotado em build (`src/data/bible/`). O repositório inclui **amostra** (João 3) para demonstração. Antes de produção, inclua um texto em domínio público ou com licença adequada e documente a tradução no README do time. Não use API remota de Bíblia em runtime.

## Estrutura

| Caminho | Uso |
|---------|-----|
| `src/app` | Rotas, Server Actions, API |
| `supabase/migrations` | Esquema, RLS, view `messages_visible`, seeds |
| `public/icon-*.png` | Ícones PWA |
| `apps-script/Code.gs` | Legado (não usado por esta versão Next.js) |

## Deploy

Recomendado: [Vercel](https://vercel.com) com as mesmas variáveis de ambiente e redirect OAuth apontando para o domínio publicado.