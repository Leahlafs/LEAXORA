# 04 · Diseño pedagógico y currículo

## Método de enseñanza
Propuesta propia que combina instrucción explícita, ejemplos trabajados, aprendizaje activo, práctica de recuperación, evaluación formativa, aprendizaje por dominio y transferencia. No se atribuye a autores específicos sin una fuente verificada.

El objetivo no es mostrar fragmentos sin contexto; el estudiante debe **predecir, manipular, observar, explicar, construir y aplicar**.

## Ciclo de una lección
1. **Objetivos y conocimientos previos:** qué aprenderá, para qué se usa y qué necesita saber.
2. **Teoría:** concepto, significado, vocabulario, casos de uso, errores y ejemplos. Explicación de varias secciones completas, no solo definiciones.
3. **Ejemplo dinámico al lado de cada apartado:** cambia entradas, predice resultados, ejecuta pasos y compara alternativas. El título y el texto se centran verticalmente con el laboratorio; en móvil se apilan en orden texto → laboratorio.
4. **Anatomía de código:** seleccionar tokens o fragmentos para identificar construcción, tipo, función semántica y uso.
5. **Visualización:** estado inicial, paso actual, memoria, condición, salida y estado final.
6. **Práctica guiada:** reconstruir código y predecir resultados, pistas progresivas y explicación de errores.
7. **Evaluación:** intentar resolver sin revelar la respuesta antes de responder. Registrar el intento. Mostrar explicación y siguiente acción.
8. **Transferencia y retención:** un escenario nuevo, comparación con otro lenguaje, aplicación profesional y repaso espaciado propuesto.

En Syntax, las etapas navegables son Teoría, Anatomía, Ejecución, Práctica y Evaluación; transferencia se integra en contenidos y en la lección adicional de ciclos.

## Curso inicial de Syntax

| Unidad | Resultado de aprendizaje | Actividad de transferencia |
|---:|---|---|
| 1. Leer una instrucción | Diferenciar identificador, literal, operador, llamada y salida. | Interpretar una instrucción en un inventario. |
| 2. Variables y tipos de datos | Identificar estado, tipos, asignación y reasignación. | Actualizar stock y conservar su valor correcto. |
| 3. Expresiones y operadores | Predecir precedencia, comparación y lógica booleana. | Validar rangos de tolerancia industriales. |
| 4. Bloques y control de flujo | Explicar selección, iteración y alcance. | Clasificar productos y contar revisiones. |
| 5. Funciones, llamadas y métodos | Entender parámetros, argumentos, retorno y métodos. | Construir una función de peso neto. |
| 6. Colecciones, objetos y propiedades | Elegir estructura y reconocer índices, claves y propiedades. | Representar stock y pesos relacionados. |
| 7. Módulos, bibliotecas y eventos | Interpretar importaciones, firmas, APIs, contratos y callbacks. | Consultar una función matemática o evento. |
| 8. Interpretar código profesional | Identificar dependencias, opciones, métodos, callbacks y supuestos. | Explicar un fragmento desconocido con documentación. |
| Complementaria: ciclos y acumuladores | Comprender acumulación, contador y condición de parada. | Contar pesos sobre un límite y resolver un cálculo industrial. |

Python y JavaScript comparten los conceptos cuando es correcto; diferencias de comportamiento deben explicarse (por ejemplo: tipos, truthiness, propiedad vs clave, sintaxis de bloques, asincronía). No traducir mecánicamente sin verificar equivalencia.

## Ejemplo de apartado: variables
**Teoría:** una variable vincula un nombre con un valor; el estado es el conjunto de valores que existen en un momento del programa. Reasignar cambia el valor asociado; una instrucción posterior puede usar el resultado anterior. Los nombres descriptivos ayudan a mantener código.

**Ejemplo dinámico**

```python
stock = 10
stock = stock + 5
```

Controles: stock inicial (0–100), unidades recibidas (0–30).
- Paso 0: ninguna asignación realizada.
- Paso 1: stock = valor inicial.
- Paso 2: stock = valor anterior + unidades.
- Resultado por defecto: 15.

Al cambiar los controles, cambian literales/código y salida. Pregunta antes de ejecutar: «Si entran 7 unidades y había 20, ¿qué valor queda?». Luego, pide explicar por qué reasignar no altera el valor que existía antes de ejecutar la instrucción.

## Esquema de lección versionable
- `lessonId`, `version`, título, nivel, duración estimada, objetivo y prerrequisitos.
- `sections[]`: id, título, explicación, términos y `simulationId`.
- `examples[]`: lenguaje, versión del lenguaje, código, salida, trazas, explicación y supuestos.
- `activities[]`: tipo, concepto, enunciado, entrada, criterios, pistas y soluciones válidas.
- `assessmentId`, versión de rúbrica, transferencia y sugerencia de repaso.
- Autoría/revisión, fuentes y licencia si aplica; estado borrador/revisado/publicado.

La vista previa de referencia tenía 36 modelos interactivos. El MVP local nuevo incluye 36 escenarios originales (cuatro variantes por cada una de nueve familias de simulación), con ejemplos Python/JavaScript. Son simulaciones preparadas, no un intérprete de código general. Ver [ADR-004](adr/004-contenido-y-evaluacion-local.md) para alcance y política de evaluación.

## Evaluaciones y reconocimiento
| Tipo | Cuándo | Uso |
|---|---|---|
| Diagnóstico | Inicio y cortes relevantes | Identificar fortalezas y necesidades, no sancionar errores iniciales. |
| Formativa | Durante lectura y práctica | Retroalimentar y habilitar la siguiente actividad. |
| Sumativa | Final de lección | Verificar criterio de aprobación de la versión de la lección. |
| Transferencia | Caso nuevo | Demostrar que el concepto funciona fuera del ejemplo memorizado. |
| Retención | Repaso diferido | Comprobar mantenimiento del aprendizaje. |

En el prototipo, Syntax exige tres respuestas correctas de tres. Para un curso formal, construir un banco con variaciones, preguntas aplicadas, rúbricas consistentes y revisión de dificultad. No interpretar 3/3 como certificación profesional.

### Rúbrica de competencia propuesta (no validada)
Teoría 15%, lógica 20%, práctica 20%, transferencia 15%, autonomía 10%, depuración 10%, retención 5%, calidad 5%. Total 100%. Usar únicamente dimensiones con evidencias suficientes; si faltan, mostrar «Sin evidencia» o una medida parcial con cobertura, no inventar un cero o un dominio.

### Retos, pistas y feedback
- Pista 1: reformular objetivo o entrada/salida.
- Pista 2: destacar concepto o línea relevante.
- Pista 3: sugerir pseudocódigo.
- Solución explicada: después de esfuerzo razonable o al solicitar repaso; no revelar durante evaluación sumativa.
- Guardar respuesta original, intentos y cantidad de pistas; un intento erróneo no es una penalización de dignidad ni debe impedir estudiar teoría.
- Para hackatones, combinar problemas, tiempo, diseño, colaboración, pruebas y presentación. El módulo prepara habilidades: no garantiza clasificación o premios.
