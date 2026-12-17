# 11 · Estado de la vista previa y brecha hacia producción

Este documento conserva el inventario histórico del prototipo externo. El código local creado después se describe en [12-MVP-LOCAL.md](12-MVP-LOCAL.md); los resultados de pruebas actuales están en CHANGELOG.md.

**Referencia:** [LEAXORA](https://leaxora-academy-preview.hyplast-9127.chatgpt.site).  
**Corte del inventario:** 16 de diciembre de 2026 · versión de código de referencia `e51a5b3` (última revisión disponible al elaborar esta documentación). La vista previa es un sitio estático privado, no una plataforma multiusuario.

## Implementado en la vista previa
| Componente | Estado observado |
|---|---|
| UI | Pantallas de navegación, tarjetas gamificadas, animaciones, temas configurables. |
| Syntax | Ocho unidades de Python y JavaScript, teoría ampliada, anatomía, trazas, práctica y evaluaciones; aprobación 3/3. |
| Ciclos | Una lección complementaria con teoría, reconocimiento, visualización, práctica, evaluación y transferencia industrial. |
| Simulaciones | 36 modelos interactivos, cuatro por cada una de las nueve lecciones. |
| Diseño teoría | Texto y título centrados verticalmente en relación con el ejemplo; se apilan en contenedores estrechos. |
| Progreso | Calculado a partir de aprobaciones registradas, etapas y evidencias en el navegador; XP por aprobación. |
| Assess | Diagnóstico de cuatro preguntas; reanudación tras navegación o recarga. |
| AXON | Recomendación determinista basada en etapa y evaluación pendiente; no IA generativa. |
| Forge | Juez numérico acotado para cálculo de peso neto con ocho casos. No es un intérprete Python completo. |
| PIXEL | Mascota, estados, energía/vínculo y microretos opcionales. |
| Algorithms | Visualizador de búsqueda binaria; catálogo proyectado de 200 patrones/ejercicios. |
| Nexus / Debug | Actividades de muestra y notas persistentes; sin evaluación real de IA. |
| Persistencia | localStorage, clave leaxora-demo-v1; descarga de respaldo JSON; sin importación automática. |
| AURA | Respuestas predefinidas y recomendación contextual básica; no conectada a IA real. |
| Radar / Pulse / Careers | Tarjetas y ejemplos de demostración, no fuentes o puestos actuales. |
| Enterprise / Blueprint / Atlas / Workbench / Arena | Casos y recursos de muestra; desarrollo funcional completo pendiente. |

## Verificaciones anteriores
Las pruebas de regresión de la versión de referencia comprobaron ocho unidades de Syntax, fallo y reintento de evaluación, reanudación de diagnóstico, conservación de etapas de ciclos, nueve programas de prueba del evaluador Forge (válidos e inválidos), notas guardadas y cálculo de progreso. En el navegador de prueba también se observó la reanudación de Assess y aprobación de los ocho casos de Forge con una solución que usa una variable intermedia. Estos resultados pertenecen al prototipo y no sustituyen pruebas del proyecto que se inicie con estos documentos.

## Archivos de la implementación existente
| Archivo/directorio | Responsabilidad de referencia |
|---|---|
| dist/index.html, style.css | Estructura y estilos base. |
| dist/app.js | Navegación y áreas funcionales de muestra. |
| dist/experience.js, experience.css | Mascota, experiencia y gráficos. |
| dist/card-system.js, card-system.css | Estilo compartido y animaciones de tarjetas. |
| dist/syntax-data.js, syntax-course.js, syntax-course.css | Datos y flujo de Syntax. |
| dist/lesson-depth-data.js, lesson-depth.js, lesson-depth.css | Teoría ampliada, comprobaciones y casos. |
| dist/micro-labs-data.js, micro-labs.js, micro-labs.css | Modelos interactivos acotados y controles. |
| dist/learning-engine.js, learning-pages.js | Progreso, AXON, evaluación limitada y vistas unificadas. |
| tests/regression.cjs | Pruebas de regresión existentes. |
| .openai/hosting.json | Hosting estático del proyecto Sites actual. |

Este inventario no implica que los archivos estén incluidos en el ZIP de documentación. Si vas a continuar desde el código existente, obtén el repositorio fuente autorizado de tu proyecto; evita reconstruirlo basándote solo en capturas. No mezcles identidad o archivos de hosting de la vista previa con un proyecto nuevo.

## Pendientes importantes
1. Identidad, base de datos real, migraciones y sincronización.
2. Motor de ejecución seguro para lenguajes reales, separado de la aplicación.
3. Base de contenidos extendida y versionada, revisión y autoría.
4. Aprendizaje adaptativo por concepto y retención con métricas validadas.
5. AURA con IA real y política de asistencia, cuando se configure.
6. Fuentes autorizadas de tecnologías, noticias y ofertas.
7. Auditoría integral de accesibilidad, seguridad, rendimiento y compatibilidad; evaluación de impacto pedagógico.

No se debe vender la vista previa como producto final ni declarar los 34 temas o la meta de 200 ejercicios completamente implementados.
