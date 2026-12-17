# 07 · AXON, AURA, PIXEL y actualización tecnológica

## AXON: motor de recomendación adaptativa

### MVP determinista (implementación recomendada)
Entrada: catálogo versionado, prerrequisitos, estado por etapa e idioma, aprobaciones, intentos, resultados, pistas y conceptos con evidencia. Salida: próxima actividad, motivo, criterios para continuar y alternativas de repaso.

```text
recomendar(estudiante, ruta):
  disponibles = lecciones cuyas dependencias están aprobadas
  pendientes = disponibles sin aprobación
  si pendientes no vacías:
    leccion = primera pendiente según ruta
    si hay último intento fallido:
      identificar conceptos con respuestas incorrectas
      recomendar teoría/práctica relacionada y nuevo intento
    si no:
      etapa = primera etapa requerida sin evidencia
      recomendar reanudar etapa (no reiniciar lección)
  si no hay pendientes:
    si hay práctica complementaria sin evidencia: recomendarla
    si hay repaso vencido: ofrecer repaso
    si no: mostrar ruta completada y alternativas reales
  incluir motivo, evidencia considerada y acción directa
```

Estudiar teoría de unidades bloqueadas es permitido; practicar y evaluar requiere elegibilidad. El usuario puede elegir estudiar otro tema, sin alterar la evidencia.

### Evolución: estimación por concepto
Modelo heurístico propuesto, no un método validado de medición:
- Registrar eventos evaluables por concepto, peso según tipo de actividad, éxito, pistas y edad de evidencia.
- Para cada concepto con suficiente evidencia, calcular media ponderada de resultados observados. Ejemplo: resultado normalizado × peso de evidencia × factor de recencia, dividido por suma de pesos positivos.
- Si hay poca evidencia, mostrar «Evidencia insuficiente», cobertura y última fecha. No usar heurísticas para disfrazar un diagnóstico clínico, calificación académica oficial o predicción laboral.
- Priorizar conceptos débiles que desbloqueen temas, errores repetidos y revisión diferida. Una explicación debe citar los datos de desempeño observados (por ejemplo, «fallaste dos ejercicios de precedencia»).
- Diseñar repetición espaciada con intervalos configurables (propuesta inicial: 1, 3, 7 y 14 días para repaso; ajustar según recuperación). No prometer impacto sin medir.
- Separar aprendizaje del alumno y optimización del motor; versionar reglas y ensayar contra trayectorias de prueba antes de desplegar.

## AURA: asistente pedagógico

### Modos
| Modo | Contexto | Comportamiento |
|---|---|---|
| Teoría | Concepto, idioma, sección | Explicación gradual, ejemplo original, comparación. |
| Práctica | Problema, intento, pistas | Preguntas socráticas, diagnóstico y pista graduada. |
| Evaluación | Política de evaluación | Desactivar asistencia resolutiva; solo instrucciones permitidas. |
| Revisión | Resultado ya calificado | Explicar errores y proponer repaso. |
| Documentación | API, versión, fuente | Indicar contrato, supuestos y ejemplo versionado; no inventar documentación. |

Implementación P1 (RF-12): comenzar con respuestas educativas locales **identificadas como predefinidas**, incluyendo la recomendación real de AXON. AXON por reglas sí pertenece al MVP, sin requerir AURA. El proveedor de IA es opcional y se llama únicamente desde servidor. Enviar contexto mínimo autorizado; excluir claves, datos privados innecesarios, respuestas ocultas y código de terceros confidencial. Controlar cuota/costo, formato de salida, intentos de manipulación e información insegura.

### Contrato de respuesta sugerido
```json
{
  "mode": "practice",
  "message": "¿Qué valor debe conservarse de la iteración anterior?",
  "hintLevel": 1,
  "relatedConceptIds": ["accumulator"],
  "sourceLessonVersion": "loop-v1",
  "type": "guided_hint"
}
```
Esto es un contrato conceptual, no una respuesta real de un proveedor. La evaluación de código la hace el motor de pruebas, no el modelo generativo. AURA debe reconocer incertidumbre y derivar a una fuente o a un mentor humano cuando proceda.

## PIXEL: mascota
- Estados visuales: curioso, feliz, descansando.
- Acciones: saludar, jugar, descansar, reto corto y personalización.
- Recompensas por primera aprobación y microretos únicos, con vínculo y energía sin afectar acceso al curso. No perder avance ni sufrir mensajes culpabilizantes por inactividad.
- Contexto inicial: celebrar logros reales, recordar repaso opcional y relacionar retos con conceptos pendientes. No atribuir emociones, diagnóstico o dominio sin datos.
- Interacción opcional, panel que no cubra controles importantes, desactivable. Respetar reducción de movimiento y modo concentración.

## Radar, Pulse, Careers y Atlas: contenido actualizado
- **Radar:** guardar cambios de lenguajes, bibliotecas y herramientas; relevancia pedagógica, compatibilidad y ruta recomendada.
- **Pulse:** titulares y resúmenes originales con fuente, fecha de publicación y consulta; no copiar artículos completos.
- **Careers:** vacantes de fuentes permitidas, fecha, ubicación, enlace original y estado. Mostrar caducidad/última consulta. No presentar ejemplos ficticios como reales.
- **Atlas:** ficha de biblioteca/API con ecosistema, versión, firma, argumentos, retorno, errores, ejemplos de uso, alternativas y documentación oficial.
- **Workbench:** actividades con terminal, Git, IDE, testing, CI/CD, contenedores; ejercicios acotados.

Proceso editorial: obtener de fuente autorizada → deduplicar → validar fecha/versión/licencia → clasificar → revisión → publicar → marcar obsoleto. Los conectores y fuentes no están implementados en el prototipo. Usar APIs oficiales o importaciones autorizadas; respetar términos y privacidad. La compatibilidad laboral explica brechas observables frente a requisitos, no una probabilidad de contratación ni una decisión de selección.
