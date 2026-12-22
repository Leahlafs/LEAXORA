# 13 · Talleres y herramientas locales

## Alcance del corte 0.3

La ampliación solicitada añade una actividad utilizable a cada área de navegación que faltaba. Se conserva el alcance local elegido por el propietario. Son **20 nuevas rutas**: 18 áreas del mapa del documento 03, más AURA y Autoría. Junto con Inicio, Syntax, Forge y Mi progreso, están accesibles las 22 áreas del mapa. Esto **no completa todas las capacidades previstas en las fases 2–5**, ni los 34 temas curriculares ni 200 ejercicios.

Desde Inicio, abre «Explorar todos los módulos» o «Módulos» en la navegación. El catálogo permite buscar y filtrar por área. Cada taller incluye explicación original, actividad, cuaderno exportable, comprobación con explicación y limitaciones visibles. El cuaderno comprueba presencia de texto, no calidad. Las comprobaciones no conceden XP ni acreditan módulos.

| Ruta `#/modulo/…` | Flujo local verificable | Requisitos abordados; límite |
|---|---|---|
| learning | Recomendación AXON desde el progreso real y plan de sesión | RF-01/11; sin agenda ni notificaciones |
| pixel | Cuaderno de ritual y acceso al compañero con microreto existente | RF-13; mensajes predefinidos, sin métricas emocionales |
| academy | Predicción de conjunción/disyunción, entradas editables y resultado | RF-02/03/06; introducción booleana |
| logic | Validar retirada y conservar saldo ante rechazo; pseudocódigo en cuaderno | RF-06/19; pseudocódigo no ejecutable |
| algorithms | Búsquedas lineal/binaria, inserción, pila y cola con trazas | RF-16 parcial; cinco modelos, hasta 16 enteros |
| atlas | Transformación numérica con map, contrato y tres fuentes consultadas | RF-17 parcial; no instala dependencias |
| workbench | Editar, preparar y registrar instantáneas independientes | RF-17 parcial; Git simulado, no terminal |
| blueprint | Especificación de inventario, diseño, riesgos, pruebas y exportación | RF-18 parcial; no genera una API |
| sandbox | Selector de 9 familias × 4 variantes en Python/JS | RF-19; modelos existentes, sin intérprete |
| debug | Reproducción/corrección de suma que omite el último elemento | RF-19; defecto predefinido |
| enterprise | Caso ficticio de inventario, prueba de retirada y entrega documentada | RF-18 parcial; no cliente real ni despliegue |
| arena | Reto aritmético con ocho casos, tiempo opcional e historial persistido (0.3.1) | RF-20 parcial; sin ranking ni multijugador |
| assess | Diagnóstico de cuatro preguntas, intentos, reanudación y retroalimentación | RF-07/09; sin XP ni certificación |
| nexus | Caso reproducible de revisión e informe/entrevista exportables | RF-20 parcial; sin envío ni colaboración conectada |
| radar | Referencias filtrables, guardadas y decisión personal por tecnología | RF-21 parcial; no tendencias en vivo |
| pulse | Boletín editorial de referencias, filtro y lecturas guardadas | RF-21 parcial; no noticias recientes ni actualización automática |
| careers | Registro de oferta aportada por el usuario y comparación limitada con evidencias | RF-21 parcial; vigencia no verificada, sin ofertas inventadas |
| settings | Respaldo del curso y talleres, acceso a CHROMA existente | RF-09/14; sin cuenta ni sincronización |
| aura | Pistas predefinidas del curso, bloqueadas mientras hay intentos pendientes | RF-12 parcial; no IA ni interpretación libre del texto |
| authoring | Plantilla original, edición JSON, validación y exportación de catálogo borrador | RF-22 parcial; no publicación, roles ni aprobación pedagógica |

## Persistencia y evidencias

Desde 0.3.1, Arena permite intentos sin límite, de cinco o de diez minutos. Se reanudan al recargar; el plazo continúa fuera de la vista. Vencer conserva la expresión sin calificar y cerrar manualmente exige confirmación. Los resultados entregados quedan consultables y no se modifican al repetir. El tiempo depende del reloj del dispositivo y no está supervisado. Ver [ADR-009](adr/009-intentos-arena.md). Los respaldos nuevos usan envoltorio v2; el importador conserva compatibilidad con v1. Se muestra el número de intentos de Arena antes de restaurar.

- `leaxora.workshops.v1` conserva campos, respuestas de práctica e intentos de diagnóstico. Contenido/rúbrica de este corte: versión 1. Cambios incompatibles requerirán otra versión; no se reinterpretarán evidencias históricas silenciosamente.
- No se modifica ni migra `leaxora.learning.v1` ni `leaxora.preferences.v1`. Los respaldos del curso y los talleres son independientes.
- El diagnóstico admite hasta 100 intentos; nota derivada de respuestas, nunca de un total importado. Un intento incompleto se reanuda y no puede entregarse hasta responder todo. Los intentos entregados son inmutables desde la interfaz.
- Importar muestra los totales y exige confirmación. Antes de reemplazar se guarda la sesión en `leaxora.workshops.previous.v1` y el original en `leaxora.workshops.original-before-import.v1`. Estas copias se reemplazan con la siguiente restauración; descarga respaldos para conservación duradera.
- Datos corruptos, cuota o cambios en otra pestaña bloquean nuevas escrituras a disco. Los cambios de la sesión siguen exportables. No se borran originales para resolver errores.
- Selecciones y predicciones de los talleres se guardan. Las trazas y resultados se recalculan al comprobar. Sandbox guarda familia/variante/lenguaje; los valores/pasos del componente Lab son temporales. Los nombres de PIXEL y planes personales son datos del cuaderno, no personalización del widget ni recordatorios programados.
- Los entregables son borradores personales JSON y se descargan explícitamente. No hay transmisión de apuntes, revisión externa ni envío de solicitudes de empleo.

## Criterios de aceptación

RF-06/09 y RNF-05/07/10: cada ruta carga, permite actividad y comprobación, conserva el borrador al recargar y diferencia evidencia de autoevaluación. Las pruebas incluyen datos vacíos, listas inválidas, ausencia de coincidencias, error de almacenamiento, restauración confirmada y estados de éxito.

RF-16/19 y RNF-03/04: la binaria rechaza listas desordenadas; búsquedas ausentes/vacías son explícitas; inserción maneja negativos/duplicados; pila y cola difieren; saldo no cambia al rechazar; el defecto de suma se reproduce y la corrección coincide con casos de cero/uno/varios elementos. No se ejecuta código del alumno.

RF-07/12: el diagnóstico conserva selecciones e historial y bloquea pistas de AURA mientras existe un intento pendiente. No es un examen supervisado: el contenido y las respuestas residen en el navegador y pueden consultarse fuera del diagnóstico.

RNF-01/02: formularios etiquetados, navegación por teclado, foco al cambiar de ruta, reflujo móvil y texto ampliado. No constituye conformidad WCAG auditada.

## Referencias consultadas

Los resúmenes del producto son originales y breves. Se muestra la fecha de consulta y que la fecha de publicación no está verificada. No se atribuye a estas fuentes una recomendación de contratación ni tendencias actuales.

- [MDN: Array.prototype.map](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/map): contrato de transformación y arreglo devuelto.
- [Python: math](https://docs.python.org/3/library/math.html): raíz cuadrada y error de dominio.
- [Git: git-add](https://git-scm.com/docs/git-add): índice e instantánea preparada.

## Pendiente fuera del corte

El corte 0.4 añade identidad y copias con API y base de datos, descritas en [cuentas y copias](14-CUENTAS-Y-COPIAS.md). Siguen pendientes la evaluación en servidor, gestión completa de privacidad, ejecución aislada general Python/JS, colaboración entre usuarios, IA remota, fuentes actualizadas de noticias/vacantes, proyectos desplegados, revisión pedagógica independiente y catálogo curricular completo. Los talleres preparan estos flujos; no sustituyen su infraestructura ni sus criterios de aceptación.
