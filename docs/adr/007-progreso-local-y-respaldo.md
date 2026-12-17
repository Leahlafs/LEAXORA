# ADR-007 · Progreso local, conflictos y restauración

Fecha: 2026-12-17. Estado: adoptada para el MVP local.

## Persistencia

`apps/web/src/learning` adapta el dominio al navegador. `leaxora.learning.v1` almacena una instantánea versionada con revisión, progreso por lección/lenguaje, respuestas, intentos, notas y última lección. No se guardan porcentajes ni XP independientes: se calculan desde los intentos aprobados. No se toca `leaxora-demo-v1` ni se importa el prototipo automáticamente.

La lectura valida esquema y consistencia: opciones válidas, IDs conocidos, evidencia para desbloqueo, notas acotadas, pertenencia de respuestas, puntuación recalculada y prerrequisitos. Un formato corrupto o incompatible se conserva sin sobrescribir. El usuario puede continuar en memoria y exportar la sesión; se informa que no está guardada.

Cada cambio intenta guardar contra la revisión leída anteriormente. Si otra pestaña cambió el dato, no se sobrescribe: se avisa y se permite exportar antes de recargar. Esto es detección preventiva de conflictos, no una transacción distribuida: localStorage no ofrece comparación e intercambio atómicos. Se recomienda usar una sola pestaña para estudiar. La sincronización robusta entre usuarios/dispositivos pertenece a Fase 2.

Los errores de cuota, permisos o lectura no se registran como éxito. Las preferencias CHROMA usan otra clave y se mantienen separadas del aprendizaje. Las notas requieren pulsar «Guardar nota» y muestran cuando hay edición pendiente.

## Exportación y restauración explícita

El JSON exportado incluye formato, versión, fecha y origen `local-unverified`. Puede contener notas y debe tratarse como un archivo privado. La importación se limita a respaldos LEAXORA compatibles de hasta 5 MB; primero valida y muestra totales, después exige una confirmación explícita de reemplazo en la interfaz.

Antes de reemplazar, se conserva la sesión visible en `leaxora.learning.previous.v1` y el valor original en `leaxora.learning.original-before-import.v1`. Si no se pueden crear esas copias, no se reemplaza el progreso. No hay migración silenciosa ni asignación de identidad. Esta restauración local adelanta la parte de respaldo de RF-09 P1; no implementa importación a cuentas ni sincronización.

## Privacidad y limitaciones

No hay telemetría, cuentas, transmisión de notas, IA remota ni credenciales. Quien comparte el perfil del navegador puede acceder a sus datos locales. El modo local es manipulable por su propietario y no se usa para certificación. Las pruebas usan únicamente fixtures y perfiles aislados. Eliminar almacenamiento del navegador elimina el progreso si no existe respaldo descargado.
