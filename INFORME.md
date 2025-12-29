# INFORME · Marketing Magnetico

## 1. Arquitectura esencial
- Monorepo `pnpm` + Turbo que agrupa:
  - `apps/web`: Next.js 15 + React 19 + Tailwind. Incluye guardas de sesión/membresía, hub de contenido con pestañas, reproductor personalizado, foro en tiempo real y panel admin con carga directa a Firebase Storage.
  - `apps/api`: Express 4 + Firebase Admin. Expone rutas REST autenticadas para usuarios, contenido, eventos, lives, foro, historial, notificaciones y webhooks Memberstack.
  - `packages/types`: Tipos TypeScript compartidos para mantener esquemas consistentes entre frontend y backend.
- Scripts de soporte: `scripts/setup-env.ps1` (genera `.env`), `scripts/seed-emulator.ts` (datos demo), `seed-data.ps1`.
- Configuración de Firebase (auth/firestore/storage + reglas) en la raíz; `firebase.json` y `storage.rules` listos para desplegar.

## 2. Servicios críticos e integraciones
| Servicio | Uso | Variables clave | Estado |
| --- | --- | --- | --- |
| Firebase (Auth/Firestore/Storage) | Inicio de sesión, base de datos, biblioteca de medios | `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`, `NEXT_PUBLIC_FIREBASE_*`, `USE_FIREBASE_EMULATORS` | En local usa emuladores; para producción solo falta cargar credenciales reales y desactivar emuladores. |
| Memberstack | Membresías y sincronización de planes | `NEXT_PUBLIC_MEMBERSTACK_PUBLIC_KEY`, `NEXT_PUBLIC_MEMBERSTACK_PLAN_BASICO/PRO/ELITE`, `MEMBERSTACK_SECRET_KEY` | SDK listo; webhook `/api/memberstack/webhook` actualiza Firestore. Requiere llaves reales. |
| Twilio (WhatsApp/SMS) | Canal opcional de alertas/2FA | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM` | Código integrado; si faltan credenciales las notificaciones se omiten y se deja log. |
| SendGrid | Emails transaccionales/notificaciones | `SENDGRID_API_KEY`, `SENDGRID_FROM_EMAIL` | Igual que Twilio: se omite envío si no hay llaves. |
| Cloudflare Stream / CDN externo | Hosting de videos, imágenes, respaldos | `CLOUDFLARE_STREAM_TOKEN`, `CDN_BASE_URL`, `NEXT_PUBLIC_CDN_BASE_URL` | Reproductor acepta múltiples calidades; actualmente usa URLs de ejemplo. |
| Sentry | Monitoreo frontend/backend | `NEXT_PUBLIC_SENTRY_DSN`, `SENTRY_DSN` | Inicialización condicional; activar antes del release. |
| Google Analytics 4 | Métricas de uso | `NEXT_PUBLIC_GA_MEASUREMENT_ID` | El script solo se monta si existe el ID. |
| Web/API origins | CORS y descubrimiento dinámico | `WEB_ORIGIN`, `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_API_PORT` | En local autodetecta IP para uso en móviles; definir dominios finales en producción. |

## 3. Flujos funcionales clave
- **Autenticación y membresías**: Firebase Auth gestiona el login; `SessionProvider` persiste tokens y sincroniza usuarios/notifications con la API. `MembershipGuard` otorga acceso total a DEV/ADMIN sin plan y valida membresías activas del resto. Memberstack alimenta el campo `membresia` por webhook.
- **Panel DEV/ADMIN (`/admin`)**: Pestañas para Contenido, Eventos y Lives. Permite subir medios a Storage, publicar metadatos vía API, actualizar estados e iniciar/finalizar transmisiones. Cada publicación dispara `notifyAudience`.
- **Hub de Contenido (`/contenido`)**: Navegación unificada con pestañas “Lives en vivo”, “Clases”, “Relatos/Imágenes” y “Respaldos”. Desde las notificaciones se marca `leida` al visitar el recurso.
- **Lives y eventos**: API expone `/lives` y `/events` con estados `scheduled/on_air/ended` y `programado/activo/finalizado`. Los usuarios solo pueden ingresar cuando el estado lo permite; DEV/ADMIN pueden adjuntar replays.
- **Foro y actividades**: El foro usa `onSnapshot` para renderizar mensajes en tiempo real; los posts se guardan vía API. Likes/historial se registran con `/interactions` y `/history` para nutrir recomendaciones.
- **Notificaciones multicanal**: `notifyAudience` genera registros en Firestore y delega a `dispatchNotificationChannels`, que intenta email (SendGrid) y WhatsApp (Twilio) solo si los canales están verificados. El badge del navbar se alimenta de `use-notifications-store`.
- **Reproductor multimedia**: `MediaPlayer` ofrece controles de brillo, volumen, calidad, fullscreen y barra de progreso, más menú de contenidos relacionados en la vista de detalle.

## 4. Variables de entorno mínimas
**Raíz / comunes**
```
WEB_ORIGIN=https://app.marketinetahub.com,https://marketineta.com
USE_FIREBASE_EMULATORS=false        # Solo true en local
NEXT_PUBLIC_API_URL=https://api.marketinetahub.com
NEXT_PUBLIC_API_PORT=4000           # Solo necesario en desarrollo
```

**Frontend `apps/web/.env.production`**
```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
NEXT_PUBLIC_USE_EMULATORS=false
NEXT_PUBLIC_MEMBERSTACK_PUBLIC_KEY=
NEXT_PUBLIC_MEMBERSTACK_PLAN_BASICO=
NEXT_PUBLIC_MEMBERSTACK_PLAN_PRO=
NEXT_PUBLIC_MEMBERSTACK_PLAN_ELITE=
NEXT_PUBLIC_GA_MEASUREMENT_ID=
NEXT_PUBLIC_SENTRY_DSN=
NEXT_PUBLIC_CDN_BASE_URL=
```

**Backend `apps/api/.env.production`**
```
NODE_ENV=production
FIREBASE_PROJECT_ID=
FIREBASE_CLIENT_EMAIL=
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
MEMBERSTACK_SECRET_KEY=
WEB_ORIGIN=https://app.marketinetahub.com,https://marketineta.com
SENDGRID_API_KEY=
SENDGRID_FROM_EMAIL=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_WHATSAPP_FROM=
CLOUDFLARE_STREAM_TOKEN=
CDN_BASE_URL=
SENTRY_DSN=
```

## 5. Despliegue recomendado
- **Frontend**: Vercel (soporta Next.js 15, ISR y edge). Configurar variables `NEXT_PUBLIC_*` y dominios personalizados.
- **Backend**: Render, Railway o Cloud Run con Node 20+. Exponer `PORT=4000`, activar HTTPS y definir `WEB_ORIGIN` con los dominios del frontend.
- **Firebase**: Proyecto productivo con Auth (email/password), Firestore y Storage. Importar reglas de `firestore.rules` y `storage.rules`. Desactivar `USE_FIREBASE_EMULATORS` en los envs de producción.
- **CDN/Medios**: Subir archivos al proveedor definitivo (Cloudflare Stream/Vimeo) y actualizar las URLs en la API o al publicar desde el panel admin.

## 6. Operación y scripts útiles
- Instalar dependencias: `pnpm install`
- Desarrollo local:
  1. `firebase emulators:start --import=.emulator-data --export-on-exit`
  2. `cd apps/api && pnpm dev`
  3. `cd apps/web && pnpm dev`
- Lint/build: `pnpm lint`, `pnpm build`, `pnpm test`
- Datos demo: `npx ts-node scripts/seed-emulator.ts`
- Setup rápido de `.env`: `pwsh ./scripts/setup-env.ps1 -target local|production`

## 7. QA y monitoreo sugeridos
- Validar guardas de acceso (`/dashboard`, `/contenido`, `/foro`, `/admin`) con cuentas USUARIO y DEV/ADMIN.
- Probar login/registro desde móvil usando la IP local para asegurar que las resoluciones dinámicas funcionen.
- Confirmar que notificaciones (in-app + email + WhatsApp) se generen al publicar contenido/eventos/lives.
- Recorrer foro, interacciones y reproductor en dispositivos táctiles.
- Ejecutar `GET /health` tras desplegar el backend y revisar logs/métricas (Sentry, GA4) con credenciales reales.

## 8. Credenciales demo (solo emulador)
| Rol | Email | Contraseña |
| --- | --- | --- |
| ADMIN | admin@marketineta.com | Admin123! |
| DEV | dev@marketineta.com | Dev123! |
| USUARIO | usuario@marketineta.com | User123! |

## 9. Estado actual
- UI y UX completos (modo claro/oscuro, navegación móvil/desktop, reproductor, tabs, foro).
- API consolidada con CRUD de contenido, eventos, lives, historial y notificaciones ACID (transacciones para usernames, filtros por rol/membresía).
- Panel DEV/ADMIN totalmente funcional para publicar y gestionar contenidos sin depender de herramientas externas.
- Pendientes para salir a producción: conectar las credenciales reales (Firebase, Memberstack, Twilio, SendGrid, CDN, Sentry, GA4), cargar medios definitivos y ejecutar pruebas E2E con los dominios finales.

