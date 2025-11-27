# Deploy em Produção - DIRETRIX PWA

## Checklist Pré-Deploy

Antes de fazer deploy em produção, verifique:

### 1. HTTPS Obrigatório
- [ ] Domínio com certificado SSL válido
- [ ] Todas as URLs usando `https://`
- [ ] Service Worker só funciona com HTTPS

### 2. VAPID Keys (Web Push)

Atualmente usando **chave placeholder**. Para produção:

```bash
# Gerar VAPID keys reais
npm install -g web-push
web-push generate-vapid-keys

# Resultado exemplo:
# Public Key: BM7xQ...
# Private Key: 8Jf4k...
```

**Onde atualizar:**

1. **Frontend** (`src/lib/pushNotifications.ts`):
```typescript
const VAPID_PUBLIC_KEY = 'SUA_CHAVE_PUBLICA_AQUI';
```

2. **Backend** (Edge Function `send-notification`):
```typescript
const VAPID_PRIVATE_KEY = Deno.env.get('VAPID_PRIVATE_KEY');
// Adicionar nas variáveis de ambiente do Supabase
```

---

## Deploy Step-by-Step

### Passo 1: Build

```bash
npm run build
```

Verifica:
- ✅ Build sem erros
- ✅ Arquivos em `/dist`
- ✅ Tamanho do bundle razoável (<500KB)

### Passo 2: Verificar Arquivos Públicos

Confirme que `/dist` contém:

```
dist/
├── icons/
│   ├── icon-512.png
│   ├── icon-192.png
│   ├── icon-512-maskable.png
│   ├── apple-touch-180.png
│   ├── apple-touch-152.png
│   └── apple-touch-120.png
├── site.webmanifest
├── sw.js
└── index.html
```

### Passo 3: Deploy no Vercel/Netlify

#### Vercel:
```bash
npm install -g vercel
vercel --prod
```

#### Netlify:
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

### Passo 4: Configurar Headers

Adicione no `netlify.toml` ou `vercel.json`:

**Netlify (`netlify.toml`):**
```toml
[[headers]]
  for = "/sw.js"
  [headers.values]
    Cache-Control = "public, max-age=0, must-revalidate"
    Service-Worker-Allowed = "/"

[[headers]]
  for = "/site.webmanifest"
  [headers.values]
    Content-Type = "application/manifest+json"
    Cache-Control = "public, max-age=3600"

[[headers]]
  for = "/icons/*"
  [headers.values]
    Cache-Control = "public, max-age=31536000, immutable"
```

**Vercel (`vercel.json`):**
```json
{
  "headers": [
    {
      "source": "/sw.js",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=0, must-revalidate"
        },
        {
          "key": "Service-Worker-Allowed",
          "value": "/"
        }
      ]
    },
    {
      "source": "/site.webmanifest",
      "headers": [
        {
          "key": "Content-Type",
          "value": "application/manifest+json"
        }
      ]
    }
  ]
}
```

### Passo 5: Testar PWA

Após deploy, teste:

#### Lighthouse (Chrome DevTools):
1. Abra DevTools (F12)
2. Aba **Lighthouse**
3. Selecione **Progressive Web App**
4. Clique em **Generate Report**

**Score esperado:** 90+ (idealmente 100)

#### Checklist Manual:
- [ ] Service Worker registrado (DevTools → Application → Service Workers)
- [ ] Manifest válido (DevTools → Application → Manifest)
- [ ] Ícones carregam (DevTools → Network → filtrar "icon")
- [ ] HTTPS funcionando
- [ ] Notificações solicitam permissão
- [ ] "Adicionar à tela inicial" disponível

---

## Configuração Firebase (para FCM)

Se quiser push nativo no Android:

### 1. Criar Projeto Firebase

```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Criar projeto
firebase init
```

### 2. Obter Server Key (FCM)

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Projeto → Configurações → Cloud Messaging
3. Copie **Server Key**

### 3. Adicionar ao Backend

Edge Function `send-notification`:

```typescript
const FCM_SERVER_KEY = Deno.env.get('FCM_SERVER_KEY');

async function sendFCM(token: string, payload: any) {
  const response = await fetch('https://fcm.googleapis.com/fcm/send', {
    method: 'POST',
    headers: {
      'Authorization': `key=${FCM_SERVER_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      to: token,
      notification: payload
    })
  });
  return response.ok;
}
```

---

## Configuração APNs (para iOS)

Para notificações push no iOS (mais complexo):

### 1. Apple Developer Account

Requer **conta paga** ($99/ano):
- [Apple Developer Program](https://developer.apple.com/programs/)

### 2. Criar Push Certificate

1. Acesse [Apple Developer Console](https://developer.apple.com/account/)
2. Certificates, Identifiers & Profiles
3. Keys → Create a Key
4. Selecione **Apple Push Notifications service (APNs)**
5. Download `.p8` file

### 3. Configurar no Backend

```typescript
import apn from 'npm:apn@2.2.0';

const provider = new apn.Provider({
  token: {
    key: Deno.env.get('APNS_KEY_P8'),
    keyId: Deno.env.get('APNS_KEY_ID'),
    teamId: Deno.env.get('APNS_TEAM_ID')
  },
  production: true
});

async function sendAPNs(token: string, payload: any) {
  const notification = new apn.Notification();
  notification.alert = payload.body;
  notification.sound = 'default';
  notification.badge = 1;

  const result = await provider.send(notification, token);
  return result.sent.length > 0;
}
```

---

## Variáveis de Ambiente

Configure no Supabase/Vercel/Netlify:

```env
# Web Push (obrigatório)
VAPID_PUBLIC_KEY=BM7xQ...
VAPID_PRIVATE_KEY=8Jf4k...

# FCM (opcional - Android nativo)
FCM_SERVER_KEY=AAAA1234...
FCM_PROJECT_ID=diretrix-prod

# APNs (opcional - iOS nativo)
APNS_KEY_P8=-----BEGIN PRIVATE KEY-----...
APNS_KEY_ID=ABC123XYZ
APNS_TEAM_ID=TEAM123

# Supabase (já configurado)
VITE_SUPABASE_URL=https://...
VITE_SUPABASE_ANON_KEY=eyJ...
```

---

## Monitoramento Pós-Deploy

### 1. Analytics

Configure no `index.html`:

```html
<!-- Google Analytics -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-XXXXXXXXXX');
</script>
```

### 2. Service Worker Updates

Adicione versionamento no `sw.js`:

```javascript
const CACHE_VERSION = 'v1.0.0';
const CACHE_NAME = `diretrix-${CACHE_VERSION}`;

// Notificar usuários sobre updates
self.addEventListener('activate', (event) => {
  self.clients.matchAll().then(clients => {
    clients.forEach(client => {
      client.postMessage({
        type: 'SW_UPDATE',
        version: CACHE_VERSION
      });
    });
  });
});
```

### 3. Error Tracking

Configure Sentry (opcional):

```bash
npm install @sentry/react
```

```typescript
import * as Sentry from "@sentry/react";

Sentry.init({
  dsn: "https://...@sentry.io/...",
  integrations: [new Sentry.BrowserTracing()],
  tracesSampleRate: 1.0,
});
```

---

## Testes em Dispositivos Reais

### Android (Chrome):
1. Deploy em URL pública (https)
2. Abra no Chrome do Android
3. Menu → "Adicionar à tela inicial"
4. Verifique ícone, notificações, offline

### iOS (Safari):
1. Deploy em URL pública (https)
2. Abra no Safari do iPhone
3. Compartilhar → "Adicionar à Tela de Início"
4. Verifique ícone, tela cheia, tema

### Ferramentas de Teste:
- **BrowserStack** - Teste em múltiplos dispositivos
- **LambdaTest** - Teste remoto
- **Chrome DevTools** - Device mode
- **Safari Web Inspector** - Debug iOS

---

## Troubleshooting Comum

### Service Worker não registra:
- ✅ Verificar HTTPS
- ✅ Verificar console (F12)
- ✅ Limpar cache (DevTools → Application → Clear storage)

### Ícones não aparecem:
- ✅ Verificar caminhos (`/icons/icon-192.png`)
- ✅ Verificar tamanhos corretos
- ✅ Verificar Content-Type (image/png)

### Notificações não funcionam:
- ✅ Verificar permissões concedidas
- ✅ Verificar VAPID keys
- ✅ Verificar Service Worker ativo
- ✅ Testar no console: `Notification.requestPermission()`

### PWA não instala:
- ✅ Verificar manifest válido
- ✅ Verificar HTTPS
- ✅ Verificar ícones 192x192 e 512x512
- ✅ Verificar start_url

---

## Manutenção Contínua

### Atualizações:
- Incrementar `CACHE_VERSION` em `sw.js`
- Testar em staging antes de produção
- Notificar usuários sobre updates

### Monitoramento:
- Verificar logs de erro (Sentry/Analytics)
- Monitorar taxa de instalação PWA
- Verificar taxa de conversão de notificações

### SEO/PWA:
- Manter Lighthouse score alto (90+)
- Atualizar meta tags conforme necessário
- Otimizar imagens regularmente

---

## Recursos Úteis

### Documentação:
- [Web.dev PWA](https://web.dev/progressive-web-apps/)
- [MDN Service Workers](https://developer.mozilla.org/en-US/docs/Web/API/Service_Worker_API)
- [Apple PWA Guidelines](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/)

### Ferramentas:
- [PWA Builder](https://www.pwabuilder.com/)
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)
- [Workbox](https://developers.google.com/web/tools/workbox) (Service Worker library)

### Comunidade:
- [PWA Slack](https://bit.ly/join-pwa-slack)
- [r/webdev](https://reddit.com/r/webdev)
- [Stack Overflow PWA tag](https://stackoverflow.com/questions/tagged/progressive-web-apps)

---

**Status:** Pronto para deploy em produção ✅

**Próximo passo:** Configurar VAPID keys e fazer deploy!
