# ADR-004 · Contenido versionado y evaluación local

Fecha: 2026-12-17. Estado: adoptada para el MVP local solicitado por el propietario.

## Alcance confirmado

El propietario pidió completar el proyecto y eligió explícitamente «MVP local completo: curso, práctica, evaluaciones y progreso guardado». Se completa el alcance educativo local de las fases 0 y 1; no se habilitan cuentas, API, IA remota, ejecución general ni servicios externos de las fases posteriores.

## Contenido y límites de ejecución

`packages/content` contiene nueve lecciones originales en español, con IDs estables, versión de contenido y rúbrica, cuatro secciones por lección, glosario, comprobaciones, actividades y tres preguntas sumativas. El esquema Zod valida estructura, opciones, duplicados y orden de prerrequisitos al cargar. Las preguntas y sus claves son accesibles en el cliente porque la evaluación es local; no son evidencias certificadas por un servidor.

`packages/simulations` contiene nueve familias de modelos con cuatro variantes por familia: 36 escenarios interactivos configurables en Python y JavaScript. Las trazas se calculan mediante funciones TypeScript controladas; los fragmentos visibles no se ejecutan. Entradas enteras A de 0 a 10 y B de 1 a 5. Los ejemplos numéricos y las diferencias representativas de salida (por ejemplo sqrt en Python) tienen comprobaciones deterministas. No se ha ejecutado un intérprete Python en las pruebas de este entorno.

Los modelos cubren construcciones introductorias; no equivalen a intérpretes ni a cobertura completa del lenguaje. El explorador de anatomía es léxico y educativo. Los conceptos de referencias mutables, asincronía y bibliotecas externas se acotan expresamente en el contenido. La revisión pedagógica independiente permanece pendiente.

## Progresión

`packages/domain` mantiene transiciones puras, sin React ni almacenamiento. Cada par lección/lenguaje conserva etapa visitada y máxima desbloqueada. La teoría de lecciones bloqueadas se puede consultar; responder y avanzar exige aprobar el prerrequisito en el mismo lenguaje. Las comprobaciones correctas habilitan la siguiente etapa. Una respuesta fallida conserva selección, explicación y contador de intentos, sin desbloquear.

La evaluación exige 3/3 en un intento completo. No muestra pistas ni explicaciones antes del envío. Una evaluación parcial se reanuda; un intento enviado no se modifica. Un nuevo intento conserva los anteriores. Una aprobación no se revoca al fallar después ni al repasar. Se admiten hasta 500 intentos por lección/lenguaje, sin borrar el historial al alcanzar el límite.

Aprobar Python no acredita JavaScript. Los totales del curso cuentan lecciones únicas aprobadas en al menos un lenguaje, con el desglose por lenguaje visible. XP se deriva de la primera aprobación de cada lección: 40 por cada unidad Syntax y 100 por ciclos, máximo 420. Repeticiones y segundo lenguaje no duplican XP. No existe una puntuación de dominio profesional.

AXON elige por reglas la primera lección pendiente y elegible en el lenguaje activo; explica el criterio y los fallos del último intento. No se presenta como IA. PIXEL ofrece mensajes y microretos predefinidos sin XP ni penalizaciones; no da asistencia durante la evaluación.

## Forge

Un analizador de descenso recursivo interpreta exclusivamente una expresión aritmética con g, unidades, números, paréntesis y + - * /. Límites: 300 caracteres, 150 tokens y 30 niveles de anidamiento. No usa eval, Function, shell ni ejecuta programas. Rechaza nombres desconocidos, comentarios, asignaciones, división por cero y resultados no finitos. Ocho casos verifican la conversión de gramos a kilogramos con tolerancia 10⁻⁹ × máximo(1, |esperado|).

## Verificación

Las pruebas de dominio recorren el catálogo completo en ambos lenguajes y verifican bloqueo, reanudación, aprobación conservada, XP único, estado inválido y recomendaciones. Las pruebas de navegador usan datos de prueba aislados para completar las nueve lecciones y verificar el flujo completo. Los resultados ejecutados se registran en CHANGELOG, sin sustituir una auditoría educativa o de accesibilidad.
