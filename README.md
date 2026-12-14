# MiauList para Android

Aplicativo Android desenvolvido com React, TypeScript, Vite, Tailwind CSS e Capacitor. Os dados ficam armazenados somente no aparelho.

## Requisitos
Node.js 20.19+ (recomendado Node 22 ou 24) e npm.

## Desenvolvimento
```bash
npm install
npm run android:sync
npm run android:open
```

## Testes e build
```bash
npm test
npm run build
npm run android:apk
```

## Dados locais

As listas ficam armazenadas localmente no Android. Não há sincronização com site, nuvem ou outro aparelho.

## Licença provisória

Enquanto o modelo comercial é definido, todos os recursos ficam liberados localmente. Não há chave de licença, validação externa nem bloqueio no modo provisório. Esse modo é apenas temporário e não constitui controle de licença adequado para comercialização.

## Instalador Android

O projeto nativo fica em `android/`. O workflow `.github/workflows/android.yml` gera um APK de teste a cada push na branch `main`. Baixe-o em **Actions > Build Android APK > miaulist-debug-apk**.

Para gerar localmente no Windows:
```bash
npm run android:sync
npm run android:apk
```

## Limites e próximos passos
- Os dados locais permanecem no aparelho; limpar os dados do aplicativo pode apagá-los.
- A licença atual libera tudo localmente e não valida compras.
- A imagem oficial foi usada como mascote, launcher Android e splash Android.
- Produtos podem receber uma foto opcional, comprimida localmente antes do armazenamento.
- O preço informado é por unidade selecionada; valores são armazenados em centavos e subtotais com quantidade fracionária são arredondados ao centavo.
- O perfil da família pode ser informado em uma entrevista opcional. A pré-lista é recalculada semanalmente a partir desse perfil e pode ser atualizada manualmente.
- A busca de mercados usa a localização do aparelho somente após autorização e consulta dados públicos do OpenStreetMap; a localização não é enviada ao servidor do MiauList.
- Cada produto pode comparar até três combinações de marca e mercado. Quando houver opções preenchidas, o menor preço é usado no total previsto.

## Protótipos locais de consumidor e lojista

- O seletor de perfil alterna entre consumidor e supermercadista neste aparelho.
- O perfil de lojista registra preços e promoções locais; o perfil de consumidor visualiza esse cadastro ao alternar de perfil no mesmo aparelho.
- O consumidor pode acompanhar produtos, habilitar alertas dentro do app, registrar quantidades consumidas e intervalos estimados de reposição, consultar um gráfico dos últimos 30 dias e sugerir produtos em falta.
- As sugestões aparecem no painel de lojista somente neste aparelho. Não há contas, sincronização entre aparelhos, notificações push nem envio dos dados a mercados.
