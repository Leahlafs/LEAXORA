# 14 · Cuentas y copias de progreso

Primer flujo de Fase 2: RF-09 y RF-23 parciales, RNF-05/08/09/10. El curso y los talleres siguen disponibles sin cuenta. La ruta `#/cuenta` permite iniciar sesión y transferir copias manualmente entre dispositivos. No hay sincronización automática ni acreditación del progreso importado.

## Desarrollo

`npm.cmd run dev` inicia Vite en 127.0.0.1:5180 y la API en 127.0.0.1:5182. Para la vista compilada, ejecuta `npm.cmd run build`, `npm.cmd run dev:api` y, en otra terminal, `npm.cmd run preview` (4180). El proxy `/api` mantiene las solicitudes en el mismo origen. Sin configuración, la API informa que las cuentas no están disponibles y el curso funciona localmente.

El servidor admite `LEAXORA_SUPABASE_URL` y `LEAXORA_SUPABASE_PUBLISHABLE_KEY` mediante el entorno del proceso o el archivo local ignorado `.local/account-server.json`, con propiedades `url` y `publishableKey`. Obtén la clave publicable desde el panel del proyecto y configúrala localmente sin pegarla en documentación, capturas ni chat. No uses service_role. No crees archivos `.env`. La configuración local no se sirve desde Vite ni se incluye en la compilación.

El proyecto independiente LEAXORA tiene aplicada `supabase/migrations/20261219135354_account_snapshots.sql`. No vuelvas a aplicarla sobre ese proyecto. En otro destino, revisa y autoriza la migración antes de ejecutarla. ALFEX no es el destino de estas cuentas.

## Recorrido de aceptación

1. Abrir Mi cuenta. Ver estado de carga y aviso de registro público pendiente; si la API no está configurada, seguir usando el curso local.
2. Iniciar sesión con una cuenta confirmada. No se transfiere progreso al entrar. Contraseña de 12 a 128 caracteres; errores no conservan el campo.
3. Consultar la copia remota. Si no existe, se muestra el estado vacío. Preparar subida, revisar cantidades, descargar respaldos y confirmar. Un reintento conserva su identificador; una revisión obsoleta exige consultar de nuevo.
4. En otro navegador con la misma cuenta, consultar y preparar restauración. Confirmar reemplazo únicamente después de revisar la vista previa. Se preserva la copia anterior en `leaxora.account.previous.v1`; también se ofrecen descargas compatibles con los restauradores de curso y talleres.
5. Cerrar sesión. El progreso local permanece. Otra cuenta no puede consultar la copia remota ajena; el navegador sigue siendo un espacio local compartido, advertido en pantalla.

La API expone `/api/v1/status`, `/auth/login`, `/auth/register`, `/auth/logout`, `/me` y `/me/snapshot` bajo `/api/v1`. Los fallos llevan ID de correlación sin datos privados. Las sesiones residen en memoria y caducan como máximo en una hora; reiniciar la API obliga a entrar otra vez.

## Activación pendiente

El correo predeterminado de Supabase restringe destinatarios al equipo del proyecto. Para registro público, configurar SMTP y dominio remitente en el proveedor, comprobar entrega y confirmación reales, y ajustar Site URL y redirects al origen autorizado. Después establecer `LEAXORA_REGISTRATION_READY=true`; esta variable solo cambia el aviso y no configura el proveedor. Mantener la confirmación de correo activa. No se ha verificado entrega de correo a usuarios finales.

La aplicación no está desplegada públicamente. Un despliegue requiere HTTPS, proxy al servidor, `LEAXORA_ORIGINS` exactos, gestión de secretos, revisión de cuotas y operación de sesiones. No exponer directamente el servidor de desarrollo. Recuperación de contraseña, eliminación de cuenta desde la interfaz, retención operativa y calificación en servidor siguen pendientes.

## Pruebas

`npm.cmd run check`, `npm.cmd run test:e2e` y `npm.cmd run test:dev` verifican el código y los flujos locales. Las pruebas de navegador de cuentas usan fixtures claramente identificadas. `supabase/tests/account_snapshots.sql` comprueba acceso cruzado, revisión e idempotencia dentro de una transacción revertida. `scripts/verify-live-account.ts` es una comprobación manual optativa con cuenta temporal `@fixture.invalid`, nunca parte de las pruebas unitarias ni una cuenta real de alumno. Requiere `LEAXORA_LIVE_TEST=1`, `LEAXORA_FIXTURE_EMAIL` y `LEAXORA_FIXTURE_PASSWORD` en el entorno; eliminar sesiones y cuenta temporal al terminar.
