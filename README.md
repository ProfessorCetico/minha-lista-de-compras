# Minha Lista de Compras

PWA de lista de compras, com React + TypeScript + Vite + Tailwind CSS, armazenamento local e funcionamento offline depois do primeiro carregamento online.

## Requisitos
Node.js 20.19+ (recomendado Node 22 ou 24) e npm.

## Rodar
```bash
npm install
npm run dev
```
Abra o endereço local exibido pelo Vite.

## Testes e produção
```bash
npm test
npm run build
npm run preview
```
Publique o conteúdo de `dist/` em hospedagem estática HTTPS, com redirecionamento de rotas para `index.html` se necessário. No Android, abra o endereço HTTPS no Chrome e use o menu **Instalar app** ou **Adicionar à tela inicial** (conforme navegador). O navegador decide a disponibilidade da instalação. Para testar offline, abra a versão publicada uma vez conectado, depois desative a conexão e reabra.

## Sincronização com Supabase

1. Crie um projeto gratuito em https://supabase.com.
2. Em **SQL Editor**, execute `supabase/schema.sql`.
3. Em **Authentication > Providers**, habilite Google e configure o OAuth no Google Cloud.
4. Em **Authentication > URL Configuration**, adicione a URL do GitHub Pages e o endereço `http://localhost:5173`.
5. Copie `.env.example` para `.env` e informe a URL e a chave pública `anon` do Supabase.
6. Configure os secrets `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY` no repositório GitHub.

Nunca coloque `service_role`, senha do banco ou qualquer segredo no aplicativo web ou Android.

## Publicação web

O workflow `.github/workflows/deploy.yml` publica o projeto no GitHub Pages a cada push na branch `main`. Após o primeiro push, habilite **Settings > Pages > Source: GitHub Actions**.

## Instalador Android

O projeto nativo fica em `android/`. O workflow `.github/workflows/android.yml` gera um APK de teste a cada push na branch `main`. Baixe-o em **Actions > Build Android APK > minha-lista-debug-apk**.

Para gerar localmente no Windows:
```bash
npm run android:sync
npm run android:apk
```

## Limites e próximos passos
- Os dados ficam apenas no navegador/dispositivo. Limpar dados do navegador pode apagá-los.
- Sem o projeto Supabase configurado, os dados ficam apenas no navegador/dispositivo.
- Com o Supabase configurado, o Google permite sincronizar as listas entre web e Android.
- O ícone SVG é provisório. Para maior compatibilidade com instaladores Android, exportar versões PNG 192x192 e 512x512 e adicioná-las ao manifesto.
- O visual é provisório até a Olivia escolher cores, ícone, fundo e botões.
- O preço informado é por unidade selecionada; valores são armazenados em centavos e subtotais com quantidade fracionária são arredondados ao centavo.
