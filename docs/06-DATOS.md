# 06 · Modelo de datos y persistencia

## Principios
Separar catálogo versionado, estado del alumno, evidencias verificables y preferencias. El progreso no se guarda como porcentaje independiente manipulable: se deriva de aprobaciones y evidencias. Las estimaciones se etiquetan con método, versión, cobertura y fecha.

El MVP local implementado utiliza instantáneas versionadas según [ADR-007](adr/007-progreso-local-y-respaldo.md). Existe una tabla central account_snapshots con RLS por propietario, revisión e idempotencia; ver [ADR-002](adr/002-identidad-y-sincronizacion.md). La tabla siguiente continúa siendo una propuesta de modelo educativo relacional, aún no implementada.

## Entidades (modelo lógico propuesto)
| Entidad | Campos principales | Restricciones |
|---|---|---|
| users | id UUID, subject de identidad, displayName, createdAt, status | Identidad única; no guardar contraseña en claro. |
| courses | id, slug, title, publishedVersion | slug único. |
| lessons | id, courseId, slug, position, difficulty | Orden único por ruta; identidad estable. |
| lesson_versions | id, lessonId, version, contentJson, status, publishedAt | (lessonId, version) único; publicada inmutable. |
| prerequisites | lessonId, requiredLessonId | Sin ciclos; prohibir autosuficiencia. |
| concepts | id, stableKey, title, parentId | Identificador estable. |
| lesson_concepts | lessonVersionId, conceptId, weight | Referencias válidas. |
| assessments | id, lessonVersionId, rubricVersion, passThreshold, kind | Umbral 0–100; versión explícita. |
| questions | id, assessmentId, conceptId, prompt, kind, options, scoringConfig | Claves/soluciones privadas; revisión. |
| attempts | id, userId, assessmentId, status, startedAt, submittedAt, score | Estados inProgress/submitted/graded; calificar una vez. |
| answers | attemptId, questionId, response, checkedAt, correct, hintsUsed | Una respuesta final por pregunta en intento; borradores según reglas. |
| lesson_progress | userId, lessonId, language, lastStage, maxUnlockedStage, updatedAt, revision | Único por usuario/lección/idioma; lastStage ≤ maxUnlockedStage. |
| approvals | userId, lessonId, language, attemptId, approvedAt | Una aprobación por lección/usuario/lenguaje; conserva primera evidencia. XP único por lección/usuario. |
| evidence_events | id, userId, conceptId?, lessonVersionId?, kind, payload, happenedAt, idempotencyKey | Clave única por usuario. Mantener origen/versión. |
| xp_ledger | id, userId, reasonKey, amount, awardedAt | UNIQUE(userId, reasonKey). XP se suma del libro. |
| submissions | id, userId, taskVersionId, language, source, status, limits, createdAt | Código privado; cuotas y tamaños. |
| test_results | id, submissionId, caseId, status, durationMs, outputSummary | No exponer casos ocultos o salida peligrosa. |
| notes | userId, scopedKey, text, updatedAt, revision | Solo dueño; longitud limitada. |
| study_sessions | id, userId, startedAt, activeSeconds, localDate, timezone | Tiempo activo aproximado, no mérito. |
| preferences | userId, theme, accent, background, reduceMotion, compact, focus | Validación de colores y valores. |
| pet_state | userId, name, bond, energy, cosmeticState | Recompensas idempotentes; no penalizar aprendizaje. |
| saved_items | userId, itemType, externalId, createdAt | Único por usuario/tipo/ID. |
| external_items | id, kind, sourceUrl, sourceName, retrievedAt, publishedAt, expiresAt, title, metadata | Dedupe; fuente y vigencia. |

La implementación puede normalizar contenido en tablas adicionales. Usar tipos, claves foráneas, restricciones, transacciones, índices por usuario/fecha y por versión. No usar el modelo como SQL listo para producción; las migraciones necesitan revisión.

## Progresión y consistencia
- Registro separado de `lastStage` y `maxUnlockedStage`. Repasar una etapa no reduce la máxima alcanzada.
- Aprobación: transacción que verifica intento, versión, umbral y elegibilidad; inserta aprobación y XP con claves únicas.
- Progreso Syntax = 100 × lecciones aprobadas de Syntax / total publicado de la ruta. Progreso total del MVP = aprobadas de las 9 lecciones / 9 × 100. Mostrar ambos denominadores.
- XP del prototipo: 40 por primera aprobación de una unidad Syntax y 100 por ciclos. Otras recompensas se diseñan y versionan por separado.
- Política del MVP local: esos mismos valores, contando una lección una vez para XP y totales; aprobación y prerrequisitos independientes por lenguaje. Aprobar Python no acredita JavaScript. El desglose se muestra en DNA; ver ADR-004.
- No acreditar ejercicios no realizados al cargar datos de prueba. Las aprobaciones reales del prototipo se conservan si se migran con autorización y validación.

## Persistencia actual y migración
La vista previa usa `localStorage`, clave `leaxora-demo-v1`, estado local de curso, notas, preferencias, diagnóstico, registros de ciclos, evidencias de retos y actividad. El respaldo JSON está disponible para descargar; no hay importación automática ni sincronización entre dispositivos. El evaluador Forge es limitado.

Ruta propuesta:
1. Inventariar esquema y escribir adaptador de lectura validado; tratar datos locales como no confiables.
2. Crear formato de respaldo con `format`, `schemaVersion`, fecha y checksum opcional; no incluir secretos.
3. Implementar importación primero en modo vista previa: validar tamaño, versión y campos; mostrar diferencias, pedir confirmación para reemplazo; preservar el respaldo anterior.
4. Tras crear identidad, permitir migración explícita a cuenta del estudiante. No asignar identidad por nombre de muestra.
5. El servidor distingue evidencias no verificadas de resultados calificados por él; no certificar eventos solo importados del navegador.
6. Implementar sincronización con revisiones, idempotencia y resolución de conflictos. Para notas, ofrecer conservar ambas versiones cuando hay ediciones concurrentes.
7. Validar recuperación, exportación y eliminación. Documentar política de retención y responsabilidades.

## Privacidad
Guardar mínimo necesario, limitar exposición por rol, enmascarar identificadores en registros, proteger respaldos y no enviar notas/código a proveedores externos sin autorización. Definir retención de intentos, código enviado y telemetry antes de producción; ofrecer exportación y eliminación confirmada.
