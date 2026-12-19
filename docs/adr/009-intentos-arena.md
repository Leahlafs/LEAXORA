# ADR-009 · Intentos y tiempo opcional en Arena

- Estado: aceptado para el corte local 0.3.1.
- Fecha: 2026-12-19.

## Decisión

Implementar RF-20 (práctica individual con tiempo opcional), RF-09 y RNF-05 en un flujo: iniciar, editar, reanudar, entregar o cerrar, revisar y respaldar. El usuario puede elegir sin límite, cinco o diez minutos. El cierre manual necesita confirmación; vencer conserva la expresión sin calificarla.

El dominio recibe la hora como dato y comprueba el plazo antes de aceptar cualquier edición o entrega. No depende del intervalo visual del navegador. Volver después del vencimiento cierra al instante original del plazo. Si el reloj retrocede respecto al último evento, se rechaza el cambio y la interfaz lo explica. El reloj del dispositivo es modificable: el tiempo es informativo, no evidencia supervisada.

Los intentos conservan identificador secuencial, expresión, contenido/rúbrica v1, modalidad, fechas y estado. Los resultados se derivan de los ocho casos de conversión v1, nunca de una nota importada. Cambiar esos casos requerirá otra versión y conservar el evaluador de la versión anterior. Hasta 100 intentos; sin XP ni ranking.

Añadir `arena` opcional a `leaxora.workshops.v1`: los registros anteriores se leen sin modificación ni migración automática. La antigua expresión del cuaderno se usa como borrador al iniciar el primer intento; no se convierte en evidencia histórica. Guardado, conflictos y recuperación reutilizan el proveedor existente.

Exportar respaldo de talleres con envoltorio versión 2; el importador nuevo acepta versiones 1 y 2. Así la aplicación antigua rechaza los respaldos nuevos en vez de descartar silenciosamente el historial de Arena. Antes de importar se muestran los intentos y se conservan copias conforme a ADR-008.

## Aceptación

Pruebas deterministas de la frontera temporal, vencimiento fuera de la vista, reanudación, abandono, expresión vacía, errores de evaluación, inmutabilidad, reintentos, reloj retrocedido, límite de intentos y compatibilidad de respaldos. Verificar el flujo en navegador sin esperar cinco minutos reales. No se amplía la ejecución de código ni se conecta infraestructura externa.
