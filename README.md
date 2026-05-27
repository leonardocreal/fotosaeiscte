# AEISCTE Fotos

Plataforma web em Next.js para partilha de fotografias de eventos da AEISCTE, com galerias públicas alimentadas por pastas públicas do Google Drive e painel de administração protegido.

## Stack

- Next.js App Router, TypeScript e Tailwind CSS
- Componentes no estilo shadcn/ui
- Prisma ORM com PostgreSQL
- Auth.js/NextAuth com Credentials e Google OAuth opcional
- Google Drive API v3 com API key
- Pronta para deploy na Vercel

## Configuração local

1. Instalar dependências:

```bash
npm install
```

2. Copiar variáveis de ambiente:

```bash
cp .env.example .env
```

3. Preencher `.env`:

```env
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/DATABASE?sslmode=require"
AUTH_SECRET="openssl rand -base64 32"
AUTH_URL="http://localhost:3000"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="password-inicial-opcional"
GOOGLE_DRIVE_API_KEY="api-key-google-drive"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

`GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` são opcionais. Quando configurados, o login Google só aceita emails que existam na tabela `User` ou o email definido em `ADMIN_EMAIL`.

4. Criar base de dados e Prisma Client:

```bash
npm run prisma:migrate
npm run prisma:generate
```

5. Criar o SUPER_ADMIN inicial:

```bash
npm run prisma:seed
```

6. Arrancar o projeto:

```bash
npm run dev
```

A app fica em `http://localhost:3000`.

## Google Drive

Cada evento guarda o ID da pasta Google Drive. A pasta deve estar pública com `Anyone with the link can view`.

A integração usa `files.list` da Google Drive API v3 e pede os campos:

- `id`
- `name`
- `mimeType`
- `thumbnailLink`
- `webContentLink`
- `webViewLink`
- `createdTime`
- `modifiedTime`

São filtrados ficheiros `image/jpeg`, `image/png`, `image/webp` e `image/heic`, ignorando ficheiros no trash. As respostas têm cache/revalidação de 10 minutos.

## Páginas

- `/` lista eventos publicados
- `/eventos/[slug]` mostra a galeria pública
- `/admin/login` login admin
- `/admin` dashboard
- `/admin/eventos` gestão de eventos
- `/admin/eventos/novo` criar evento
- `/admin/eventos/[id]/editar` editar evento
- `/admin/users` gerir administradores

## Avisos por email

Se um evento publicado ainda não tiver link/ID da pasta Google Drive, a homepage mostra o botão `Avisa-me quando disponíveis`.
Os emails ficam guardados na tabela `PhotoNotification`. Quando um admin adiciona o link da pasta ao evento, a app tenta enviar um email com a imagem do evento e botão para a galeria.

Para envio real de emails, configura:

```env
SMTP_HOST=""
SMTP_PORT="587"
SMTP_USER=""
SMTP_PASSWORD=""
SMTP_FROM="AEISCTE Fotos <fotos@aeiscte.pt>"
```

## Deploy na Vercel

1. Criar um projeto Vercel ligado ao repositório.
2. Criar/associar uma base PostgreSQL.
3. Definir as variáveis de ambiente da `.env.example`.
4. Correr migrations no ambiente de produção:

```bash
npx prisma migrate deploy
npm run prisma:seed
```

5. Fazer deploy.

## Notas de permissões

- `SUPER_ADMIN` pode criar/remover admins.
- `ADMIN` gere eventos.
- O admin com email igual a `ADMIN_EMAIL` é sempre `SUPER_ADMIN` e não pode ser removido.
- Novos admins podem entrar por Google OAuth se o email estiver autorizado, ou por credentials se tiverem password definida.
