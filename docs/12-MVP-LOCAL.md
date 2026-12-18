# 12 · MVP local implementado

Alcance acordado: curso, práctica, evaluaciones y progreso guardado, sin infraestructura externa. El inventario del documento 11 sigue siendo histórico y no describe el código actual.

Este documento describe el núcleo 0.2. La ampliación 0.3 añade las áreas faltantes como [talleres locales](13-TALLERES-LOCALES.md), incluido Assess independiente; sus límites y persistencia se detallan allí.

## Funciones verificables

| Requisitos | Implementación local |
|---|---|
| RF-01, RF-08 | Nueve lecciones con ruta por lenguaje, prerrequisitos, última etapa y máxima desbloqueada separadas. |
| RF-02, RF-03 | 36 secciones originales con explicaciones, glosario, laboratorio junto al texto y comprobaciones. |
| RF-04, RF-05 | Ejemplos en Python/JavaScript, exploración léxica de código, 36 escenarios preparados con entradas y trazas. |
| RF-06, RF-07 | Predicciones, comprobaciones con pistas, práctica de transferencia y evaluaciones de tres preguntas; reintento y reanudación. |
| RF-09, RNF-05 | Guardado validado, errores visibles, notas, exportación y restauración explícita con copias anteriores. |
| RF-10, RF-11 | DNA con totales derivados e historial; AXON con recomendación determinista explicada. |
| RF-13 | PIXEL opcional, descanso y microretos locales; sin estadísticas ficticias ni castigos. |
| RF-14 | Tres paletas y paleta personalizada con contraste mínimo; concentración y reducción de movimiento persistentes. |
| RF-15 | Forge: expresión numérica acotada, ocho casos, alternativas equivalentes y errores. |
| RF-19 P0 | Trazas y casos de diagnóstico dentro de lecciones y Forge; sin afirmar módulos Debug/Sandbox generales. |
| RNF-01, RNF-02 | Semántica, teclado, foco, reflujo, contraste de tokens y pruebas de ampliación. No es una auditoría WCAG. |
| RNF-07, RNF-08, RNF-10 | Dominio separado, contenido validado, pruebas deterministas, funcionamiento local y límites visibles. |

## Cómo probar el recorrido

1. Abre Inicio y pulsa «Continuar aprendizaje», o abre Syntax y la primera lección.
2. En cada sección, modifica entradas, predice la salida y avanza por la simulación. Responde las cuatro comprobaciones.
3. Continúa a Anatomía, Ejecución y Práctica. Sus comprobaciones habilitan la evaluación.
4. Inicia un intento, responde y envía. Un fallo permite revisar y crear otro intento; 3/3 aprueba la lección en ese lenguaje.
5. Recarga durante un intento para comprobar su reanudación. Repasa teoría después de aprobar: las etapas permanecen accesibles.
6. Revisa Mi progreso y descarga un respaldo. Restaurar exige seleccionar un archivo válido y confirmar el reemplazo.
7. En Forge prueba `g * unidades / 1000` y después `g * unidades`: los casos muestran la diferencia real de unidades.

## Límites deliberados

- No hay cuentas, base de datos central, IA remota, noticias ni vacantes conectadas.
- No se ejecuta código arbitrario del alumno; Forge y los laboratorios son modelos controlados.
- El curso es introductorio; no demuestra empleabilidad ni dominio profesional.
- Assess ofrece ahora un diagnóstico local de cuatro preguntas. No hay colaboración conectada, catálogo de 200 ejercicios ni 34 temas implementados.
- Los microretos de PIXEL no conceden XP. Sus controles no simulan emociones ni datos de salud.
- La reanudación conserva etapas, respuestas, intentos y notas guardadas. Los valores temporales de los laboratorios y sus predicciones se reinician al abandonar la vista.
- Chrome se usa para las pruebas automáticas; otros motores, lectores de pantalla y revisión pedagógica independiente requieren evaluación adicional.

Arquitectura: [ADR-004](adr/004-contenido-y-evaluacion-local.md), [ADR-006](adr/006-navegacion-chroma.md) y [ADR-007](adr/007-progreso-local-y-respaldo.md).
