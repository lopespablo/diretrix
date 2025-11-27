# Como Adicionar DIRETRIX à Tela Inicial

## iPhone (iOS Safari)

### Passo a Passo:

1. **Abra o Safari** no seu iPhone
2. **Acesse** o site do DIRETRIX (URL do seu app)
3. Toque no **botão Compartilhar** (ícone de quadrado com seta para cima) na barra inferior
4. Role para baixo e toque em **"Adicionar à Tela de Início"**
5. (Opcional) Edite o nome se desejar
6. Toque em **"Adicionar"** no canto superior direito

### Resultado:
- O ícone do DIRETRIX aparecerá na sua tela inicial
- O app abrirá em tela cheia (sem barras do Safari)
- O ícone terá a logo do DIRETRIX com fundo adequado

---

## Android (Chrome)

### Passo a Passo:

1. **Abra o Chrome** no seu Android
2. **Acesse** o site do DIRETRIX (URL do seu app)
3. Toque no **menu** (três pontos verticais) no canto superior direito
4. Toque em **"Adicionar à tela inicial"** ou **"Instalar aplicativo"**
5. (Opcional) Edite o nome se desejar
6. Toque em **"Adicionar"**

### Resultado:
- O ícone do DIRETRIX aparecerá na sua tela inicial
- O app abrirá em modo standalone (sem barra do Chrome)
- Notificações push funcionarão perfeitamente

---

## Verificações de Qualidade

### O que você deve ver:

✅ **Ícone nítido** - Logo do DIRETRIX clara e sem cortes
✅ **Nome correto** - "DIRETRIX" abaixo do ícone
✅ **Abertura em tela cheia** - Sem barras de navegador
✅ **Cor de tema** - Barra superior em ciano (#06b6d4)
✅ **Funcionamento offline** - App carrega mesmo sem internet (cache)

---

## Recursos PWA Disponíveis

Depois de adicionar à tela inicial, você terá:

- 🔔 **Notificações Push** - Receba avisos de comissão na barra do celular
- 📱 **Modo Standalone** - App funciona como aplicativo nativo
- 💾 **Offline** - Algumas funcionalidades disponíveis sem internet
- ⚡ **Rápido** - Carregamento instantâneo com cache
- 🔐 **Seguro** - HTTPS e dados protegidos

---

## Atalhos Rápidos (Android)

No Android, você pode pressionar e segurar o ícone do DIRETRIX para ver atalhos rápidos:

- 📝 **Registrar Venda** - Abre direto na tela de nova venda
- 💰 **Ver Comissões** - Abre direto na tela de comissões

---

## Solução de Problemas

### Ícone não aparece ou está cortado:
- Feche e abra o Safari/Chrome novamente
- Limpe o cache do navegador
- Tente remover e adicionar novamente

### Notificações não funcionam:
1. Vá em **Menu (...)** → **Notificações Push**
2. Clique em **Ativar Notificações**
3. Aceite quando o navegador pedir permissão
4. Teste com o botão **Testar Notificação**

### App não abre em tela cheia (iOS):
- Certifique-se de adicionar via Safari (não Chrome/Firefox)
- Use a opção "Adicionar à Tela de Início" (não favoritos)

---

## Suporte Técnico

Para dúvidas ou problemas:
- Verifique se está usando a versão mais recente do navegador
- Certifique-se de ter espaço suficiente no dispositivo
- Teste em modo anônimo para descartar conflitos de extensões

---

## Especificações Técnicas (para desenvolvedores)

### Ícones Disponíveis:
- `icon-512.png` (512x512) - Alta resolução
- `icon-192.png` (192x192) - Uso geral
- `apple-touch-180.png` (180x180) - iOS principal
- `apple-touch-152.png` (152x152) - iPad
- `apple-touch-120.png` (120x120) - iPhone menor
- `icon-512-maskable.png` (512x512) - Android adaptive

### Manifest:
- Localização: `/site.webmanifest`
- Display: `standalone`
- Orientação: `portrait-primary`
- Theme color: `#06b6d4` (ciano)

### Service Worker:
- Localização: `/sw.js`
- Cache: Assets estáticos + offline
- Push: Web Push API com VAPID
