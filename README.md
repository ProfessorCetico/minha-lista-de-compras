# MiauList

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

## Dados locais e sincronização Google Drive

As listas continuam sendo salvas no armazenamento local do navegador e funcionam offline. Ao conectar uma conta Google, o aplicativo também salva uma cópia JSON na pasta privada `appDataFolder` do Google Drive, acessível somente ao MiauList. O QR code contém apenas o endereço público do site; não inclui os dados nem um link público de arquivo. Ao abrir o site em outro aparelho e conectar a mesma conta, o app carrega e sincroniza o backup.

A sincronização Google está disponível no site e na PWA instalada pelo Chrome. Por enquanto, o APK Capacitor mantém os dados localmente e offline; o login Google foi desabilitado nele porque o Google pode bloquear OAuth dentro de WebViews. O QR é mostrado nas versões web/PWA e serve para abrir o site no outro dispositivo.

Para habilitar o Google Drive:

1. No Google Cloud Console, crie um projeto e habilite a **Google Drive API**.
2. Configure a tela de consentimento OAuth e crie um **OAuth Client ID do tipo Web application**.
3. Adicione `https://professorcetico.github.io` e `http://localhost:5173` como origens JavaScript autorizadas.
4. Copie `.env.example` para `.env` e informe `VITE_GOOGLE_CLIENT_ID`.
5. Configure o secret `VITE_GOOGLE_CLIENT_ID` no repositório GitHub para os builds.

Sem esse Client ID, o histórico continua local e funcional; a sincronização Google permanece desativada. O app não envia dados para um banco de terceiros; a sincronização usa somente o Drive privado após autorização. O token Google fica apenas na memória durante a sessão. Se duas versões alterarem a mesma lista, o app pergunta qual manter; listas diferentes são combinadas.

## Licença provisória

Enquanto o modelo comercial é definido, todos os recursos ficam liberados localmente. Não há chave de licença, validação externa nem bloqueio no modo provisório. Esse modo é apenas temporário e não constitui controle de licença adequado para comercialização.

## Publicação web

O workflow `.github/workflows/deploy.yml` publica o projeto no GitHub Pages a cada push na branch `main`. Após o primeiro push, habilite **Settings > Pages > Source: GitHub Actions**.

## Instalador Android

O projeto nativo fica em `android/`. O workflow `.github/workflows/android.yml` gera um APK de teste a cada push na branch `main`. Baixe-o em **Actions > Build Android APK > miaulist-debug-apk**.

Para gerar localmente no Windows:
```bash
npm run android:sync
npm run android:apk
```

## Limites e próximos passos
- Os dados locais permanecem no navegador/dispositivo; limpar os dados do navegador pode apagá-los. A cópia do Google Drive é opcional.
- O token de acesso é mantido em memória; após recarregar ou fechar, conecte novamente para retomar a sincronização.
- O QR code abre o site e não carrega a lista. A leitura do Drive acontece somente após o usuário autorizar a conta Google.
- A licença atual libera tudo localmente e não valida compras.
- A imagem oficial `icone.png` foi usada como mascote, ícone PWA, launcher Android e splash Android.
- Produtos podem receber uma foto opcional, comprimida localmente antes do armazenamento.
- O preço informado é por unidade selecionada; valores são armazenados em centavos e subtotais com quantidade fracionária são arredondados ao centavo.
