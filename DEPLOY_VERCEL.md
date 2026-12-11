# Guia de Publicação na Vercel — Bia Luft Imóveis

## 1. Estrutura e Dependências
- **Frontend**: React 19, Vite, Tailwind CSS v4, GSAP, Motion, React Router DOM.
- **Banco de Dados e Auth**: Firebase Firestore + Firebase Authentication (`firebase-applet-config.json` e `firestore.rules` já configurados no projeto dedicado `gen-lang-client-0267734261`).
- **Storage de Mídia (Fotos, Plantas e Vídeos)**: Vercel Blob (`@vercel/blob`) com compressão automática WebP no navegador antes do envio.
- **APIs Serverless para Vercel**: `/api/admin.ts`, `/api/blob/upload.ts`, `/api/sitemap.ts`, `/api/robots.ts` e `vercel.json`.

## 2. Variáveis de Ambiente na Vercel
Em **Project Settings → Environment Variables**, configure:

1. `BLOB_READ_WRITE_TOKEN`: Gerado automaticamente ao conectar um **Vercel Blob Store** ao projeto na aba **Storage** da Vercel (obrigatório para envio de fotos, plantas e vídeos online).
2. `APP_URL`: URL final do domínio publicado (ex: `https://bialuftimoveis.com.br`), usada para geração dinâmica de `sitemap.xml` e `robots.txt`.
3. `ADMIN_EMAIL` *(opcional)*: Por padrão, `juniorwebcode@gmail.com` já tem permissão administrativa. Caso autorize outros e-mails no Firestore (`/admins`), informe-os aqui separados por vírgula para também liberar uploads no Vercel Blob.

## 3. Configuração do Vercel Blob
1. No painel do projeto na Vercel, acesse **Storage → Create Database → Blob**.
2. Conecte o Blob Store ao projeto (isso injeta `BLOB_READ_WRITE_TOKEN` automaticamente).
3. As fotografias e plantas são comprimidas no navegador para WebP (máx. 1920px / 2400px) antes do upload, reduzindo o consumo de banda e armazenamento sem perda perceptível de nitidez.
4. Vídeos grandes (MP4, WebM, MOV até 500 MB) são enviados diretamente do navegador para o CDN do Vercel Blob usando tokens assinados gerados em `/api/blob/upload`, sem passar pelo limite de 4,5 MB das funções serverless.

## 4. Ativação do Login por E-mail e Senha + Domínio da Vercel
O banco Firestore e as regras (`firestore.rules`) já estão provisionados e publicados. Antes de acessar `/admin` online:

1. **Ative o provedor E-mail/senha no Firebase**:
   - Acesse **Firebase Console → Authentication → Sign-in method**.
   - Clique em **Adicionar novo provedor** → **E-mail/senha** → ative a opção **E-mail/senha** e salve.
2. **Autorize o domínio da Vercel**:
   - Acesse **Firebase Console → Authentication → Settings → Authorized domains**.
   - Adicione o domínio gerado pela Vercel (ex: `seu-projeto.vercel.app`) e seu domínio próprio, se houver.

## 5. Como Fazer o Primeiro Acesso em `/admin` (Simples: E-mail e Senha)
1. Acesse `/admin` (ou clique em **Área administrativa** no rodapé).
2. No primeiro acesso rápido, você pode clicar em **Entrar com Google** com a conta autorizada (`juniorwebcode@gmail.com`) e ir em **Configurações → Acesso direto por E-mail e Senha** para definir sua senha.
   - *(Opcional)* Se preferir cadastrar o usuário e senha diretamente em **Firebase Console → Authentication → Users**, ao entrar pela primeira vez no `/admin` basta confirmar o link enviado ao e-mail uma única vez.
3. Depois disso, acesse `/admin` de qualquer computador ou celular usando apenas **E-mail e Senha** normalmente na Vercel.

## 6. Deploy na Vercel
1. Suba o repositório para o GitHub/GitLab/Bitbucket ou rode `vercel --prod`.
2. Configurações automáticas de build (`vercel.json`):
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
