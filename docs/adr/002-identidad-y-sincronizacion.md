# ADR-002 · Identidad y copias personales

Estado: aceptado para el primer flujo de Fase 2, diciembre de 2026.

## Decisión

Supabase Auth gestiona identidad por correo y contraseña en un proyecto LEAXORA independiente. Una API Node.js en `apps/api` valida entradas y consulta `auth.getUser()` en solicitudes privadas. El navegador recibe una cookie opaca HttpOnly, SameSite=Strict; los tokens del proveedor permanecen en memoria del servidor. La sesión vence en una hora y se pierde al reiniciar la API. HTTPS exige cookie Secure; HTTP se permite únicamente en loopback. Las mutaciones comprueban origen y cabecera propia, con límites de solicitudes y tamaño.

La base PostgreSQL guarda una instantánea por propietario en `account_snapshots`. RLS restringe lectura y escritura al usuario autenticado no anónimo. La función de guardado usa SECURITY INVOKER, revisión esperada e identificador de solicitud para detectar conflictos y repetir operaciones sin duplicarlas. No se utiliza service_role ni se autorizan decisiones mediante user_metadata. Roles de administración quedan pendientes.

El cliente solicita explícitamente lectura, subida o restauración. Muestra cantidades y exige confirmación antes de sustituir datos; no mezcla registros automáticamente. La API verifica la identidad esperada para impedir transferencias a otra cuenta cuando cambia la cookie en otra pestaña. La restauración valida otra vez revisión remota y estado local, archiva los originales y revierte una escritura parcial cuando el almacenamiento lo permite. Preferencias permanecen intactas.

## Evidencia y privacidad

Las copias llevan `evidenceOrigin: local-unverified`: conservar una aprobación no la convierte en evaluación supervisada. El almacenamiento local sigue siendo compartido por quienes usan ese navegador, incluso después de cerrar sesión; la interfaz lo advierte. Las notas solo se transmiten al confirmar la subida. No se incluyen contraseñas, tokens ni claves de servicio en el repositorio o bundle web.

## Límites y verificación

Este corte satisface parcialmente RF-09 y RF-23 y aborda RNF-05/08/09/10. Faltan recuperación de contraseña, eliminación desde la aplicación, política operativa de retención, perfiles locales separados, calificación en servidor, sesiones distribuidas y despliegue público. El registro público requiere SMTP propio y configuración de URLs; no se desactiva la confirmación del correo.

Pruebas deterministas cubren sesión, validación, aislamiento, CSRF, conflictos, reversión y estados de interfaz. Las pruebas SQL con fixtures en transacción comprobaron RLS e idempotencia en el proyecto real; una cuenta temporal confirmó login, guardado, lectura y logout y se eliminó después junto con sus sesiones. El asesor de seguridad no informó hallazgos; esto no equivale a una auditoría independiente.

Referencias: [getUser](https://supabase.com/docs/reference/javascript/auth-getuser), [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security), [SMTP](https://supabase.com/docs/guides/auth/auth-smtp).
