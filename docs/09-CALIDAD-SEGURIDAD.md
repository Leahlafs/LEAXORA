# 09 · Calidad, pruebas y seguridad

## Estrategia de calidad
Priorizar errores que impiden aprender, guardan datos incorrectos, alteran aprobaciones o califican mal una solución. Cada cambio en el dominio debe tener al menos una prueba de regresión y un criterio de aceptación observables. Las pruebas no certifican ausencia total de defectos.

## Matriz de verificación P0
| ID | Escenario | Resultado esperado | Requisito |
|---|---|---|---|
| T-01 | Estudiante nuevo inicia Syntax | 0/8 aprobadas, primera unidad disponible, bloqueo explicado. | RF-01, RF-08 |
| T-02 | Completa etapas de unidad 1 | Desbloquea por evidencia; 1/8 aprobadas. | RF-07, RF-08 |
| T-03 | Aprueba las 8 unidades | 8/8 y 100% Syntax; ruta adicional visible si corresponde. | RF-08 |
| T-04 | Falla una pregunta sumativa | No aprueba; prueba nuevamente sin doble XP. | RF-07 |
| T-05 | Responde y sale de Assess, recarga | Conserva respuesta, feedback y botón siguiente. | RF-07, RF-09 |
| T-06 | Repasa una etapa anterior de ciclos | Se mantiene etapa máxima desbloqueada. | RF-08 |
| T-07 | Cambia idioma en Syntax | Ejemplos y estado por idioma consistentes; aprobación registrada por competencia con política explícita. | RF-04, RF-08 |
| T-08 | Cambia entrada del mini laboratorio | Código, variables y resultados coinciden en todos los pasos. | RF-03, RF-05 |
| T-09 | Reproduce, pausa, navega y regresa | No hay temporizadores huérfanos; controles coherentes. | RF-03 |
| T-10 | Forge: cálculo alternativo válido | Aprueba casos numéricos; no exige una cadena de texto exacta. | RF-15 |
| T-11 | Forge: fórmula incorrecta o comentario | Rechaza; no confunde presencia de texto con ejecución. | RF-15 |
| T-12 | Guarda notas, vuelve y recarga | Lee el texto guardado y lo escapa. | RF-09 |
| T-13 | Storage bloqueado o lleno | Mensaje claro, no afirma guardado exitoso; manejo seguro. | RNF-05 |
| T-14 | Inicio y DNA tras aprobación | Totales coherentes con registros y denominadores; no datos fijos. | RF-08, RF-10 |
| T-15 | Selección de tema y ajuste de movimiento | Persiste preferencias, contraste y lectura. | RF-13, RF-14 |
| T-16 | Tamaño móvil/zoom/teclado | No se pierden texto, pasos ni confirmaciones; foco visible. | RNF-01, RNF-02 |
| T-17 | Reinicia datos de prueba voluntariamente | Confirma acción, limpia estados relacionados, no modifica contenido. | RF-09 |
| T-18 | Exporta respaldo | Archivo con formato y datos válidos; no claves. | RF-09 |
| T-19 | Continúa la ruta desde AXON | Abre etapa pendiente correcta, explica sugerencia. | RF-11 |
| T-20 | Desafío repetido/recarga | Recompensa única, sin XP duplicado ni métrica ficticia. | RF-08, RF-13 |

Pruebas unitarias: modelos de simulación en límites y valores intermedios, evaluador de expresiones, requisitos topológicos, transición, idempotencia, cálculo de nota y métricas. Integración: repositorios, transacciones, autorización, migraciones, errores de red. E2E: navegar, completar, recargar, retroceder, usar temas y observar salida real.

## Casos de Forge (referencia)
Función objetivo: peso neto kg = gramos × unidades / 1000.

| g | unidades | kg esperado |
|---:|---:|---:|
| 12 | 1560 | 18.72 |
| 18 | 900 | 16.2 |
| 43 | 280 | 12.04 |
| 0 | 100 | 0 |
| 2.5 | 17 | 0.0425 |
| 10 | 0 | 0 |
| 0.25 | 20000 | 5 |
| 0.1 | 3 | 0.0003 |

Considerar tolerancia numérica documentada. Probar asignación intermedia, orden de multiplicación equivalente, error de división por cero, constante incorrecta y sintaxis no admitida. La vista previa no ejecuta programas generales.

## Amenazas y controles
| Riesgo | Control requerido |
|---|---|
| Ejecución arbitraria/escape del runner | Aislamiento independiente, sin red/credenciales, límites y revisión de seguridad previa. |
| Inyección/XSS | Validar entradas, escape seguro, saneamiento de contenido externo, política de contenido y evitar HTML crudo. |
| Acceso cruzado a otro estudiante | Autorización en cada objeto, pruebas de IDOR y separación de roles. |
| Falsificación de puntuaciones/XP | Calificación server-side y claves de idempotencia; no confiar en eventos de cliente importados. |
| Abuso de IA o runner | Cuotas, tamaños, control de tiempos, límites de costo y salida, observabilidad. |
| Pérdida de avance | Transacciones, guardado incremental, respaldo validado, control de versión. |
| Exposición de secretos | Gestor de secretos, .gitignore, revisión de logs y despliegue sin claves de cliente. |
| Contenido desactualizado o inventado | Fuentes verificadas, versiones, fechas, revisión, vencimiento y etiquetas de prueba. |
| Dependencias vulnerables | Lockfile, revisiones periódicas, actualizaciones probadas y análisis de dependencias. |

## Puerta de publicación
- Pruebas críticas de progresión y reanudación pasan.
- Versiones y entorno reproducibles, build comprobado.
- Revisión accesible en tamaños y temas principales.
- Sin datos ficticios presentados como reales ni credenciales en frontend.
- Migración reversible o respaldo, y plan de respuesta a fallo.
- Revisión adicional antes de activar identidad, IA, colaboración, servicios externos o ejecución arbitraria.
- Informar qué se validó, limitaciones y qué permanece pendiente.
