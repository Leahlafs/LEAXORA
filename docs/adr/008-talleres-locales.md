# ADR-008 · Talleres locales independientes del curso

- Estado: aceptado para el corte local 0.3.
- Fecha: 2026-12-18.

## Contexto

El propietario pide crear los módulos restantes y conserva el alcance de MVP local. El roadmap describe capacidades posteriores que dependen de identidad, infraestructura aislada y fuentes externas. No es correcto representar estas dependencias como servicios conectados mediante datos ficticios.

## Decisión

Añadir un catálogo de 20 talleres/herramientas que cubren las áreas faltantes con flujos locales completos y explícitamente acotados. Contenido original validado en `packages/content/workshops.ts`; reglas puras, modelos cerrados y transiciones en `packages/domain/workshops.ts`; persistencia y componentes separados bajo `apps/web/src/workshops/`.

Usar un estado versionado independiente del curso. No migrar datos existentes ni conceder XP por rellenar campos. Los resultados del diagnóstico se derivan de respuestas; el texto libre no recibe notas automáticas. Ediciones de autoría producen borradores exportables, nunca modificaciones del catálogo publicado.

Validar lectura/importación, limitar tamaño y comprobar revisión antes de guardar. Un conflicto o error de cuota conserva datos del disco y permite exportar la sesión. Restaurar requiere confirmación con copias previas. No ejecutar código ni comandos del alumno.

## Consecuencias

Se puede practicar y retomar cada taller sin cuentas. Los respaldos del curso y talleres se gestionan por separado. Los modelos y referencias tienen alcance limitado; documentación y UI distinguen actividades locales de funcionalidades conectadas pendientes. El diagnóstico es de autoestudio, no supervisado. El roadmap no marca completas las fases 2–5 por esta entrega.
