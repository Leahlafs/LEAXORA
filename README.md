# LEAXORA

**Software Engineering Academy** · Plataforma de aprendizaje práctico de ingeniería de software  
**Autora / cuenta de GitHub:** `leahlafs` · **Idioma inicial:** español · **Estado:** MVP local con cuentas y copias opcionales

LEAXORA enseña a comprender, razonar, escribir, probar y mejorar software. Combina teoría extensa, ejemplos manipulables, práctica, evaluación basada en evidencias, visualización de procesos y una ruta de aprendizaje adaptativa. Su interés no es que el estudiante memorice sintaxis, sino que transfiera conocimientos a problemas reales y pueda demostrar su autonomía.

La vista previa de referencia es [LEAXORA](https://leaxora-academy-preview.hyplast-9127.chatgpt.site). Esta aplicación es un inicio nuevo: **no contiene el código ni las credenciales de la vista previa**. Incluye un curso local de nueve lecciones, práctica, evaluaciones, progreso y respaldo. El curso local no requiere cuentas ni servicios externos. Mi cuenta añade copias manuales mediante una API y Supabase; consulta [configuración y límites](docs/14-CUENTAS-Y-COPIAS.md). Consulta el [alcance y las limitaciones del MVP](docs/12-MVP-LOCAL.md).

## Empezar en tu computadora

Requisitos: Node.js 24.16.0 (ver `.nvmrc`) y npm 11. Se verificó con npm 11.13.0. Abre una terminal en la raíz del proyecto:

```powershell
npm.cmd ci
npm.cmd run dev
```

El comando inicia también la API en 127.0.0.1:5182. Abre http://127.0.0.1:5180. LEAXORA usa el puerto fijo 5180 para evitar confusión con otros proyectos. Si está ocupado, el servidor avisa y no cambia de puerto automáticamente. Detén el servidor con Ctrl+C. En macOS/Linux usa `npm` en lugar de `npm.cmd`. La instalación necesita acceso al registro npm; la aplicación funciona localmente sin cuentas, claves ni servicios externos. La caché de npm queda en `.npm-cache/`, excluida de Git.

```powershell
npm.cmd run check
```

Ejecuta lint, typecheck, pruebas y build. También están disponibles `npm.cmd test`, `npm.cmd run test:watch` y `npm.cmd run preview` (después del build, en http://127.0.0.1:4180). `dist/` contiene la compilación generada y no se versiona.

Inicio muestra AXON por reglas; Syntax ofrece ocho unidades y ciclos en Python/JavaScript; Forge comprueba fórmulas con ocho casos; Mi progreso muestra aprobaciones, XP e intentos. Las rutas conservan la vista al recargar. CHROMA ofrece tres temas, paleta personalizada validada, concentración y reducción de movimiento. PIXEL ofrece microretos opcionales predefinidos.

**Módulos** abre 20 talleres y herramientas adicionales: Academy, Logic, Algorithms, Atlas, Workbench, Blueprint, Sandbox, Debug, Enterprise, Arena, Assess, Nexus, Radar, Pulse, Careers, Mi aprendizaje, Mi compañero, Configuración, AURA y Autoría. Incluyen actividades locales, cuadernos guardados y exportación. Consulta la [matriz de funciones y límites](docs/13-TALLERES-LOCALES.md). Esta ampliación no implementa servicios conectados ni completa todo el catálogo curricular.

Los talleres guardan automáticamente en una clave independiente; exporta y restaura su respaldo desde «Respaldo y recuperación de talleres». Las notas del curso conservan su botón de guardado. No se migran ni borran los avances anteriores.

Arena permite iniciar un reto sin límite o con cinco/diez minutos, reanudarlo y revisar sus intentos. El plazo continúa al salir de la página; al vencer se conserva la expresión sin calificar. Su historial se incluye en los respaldos de talleres. El tiempo es orientativo y local, sin ranking ni acreditación.

El progreso se guarda en este navegador. Una aprobación exige 3/3 y se conserva al repetir; cada lección concede XP una vez, aunque se apruebe en ambos lenguajes. Python y JavaScript tienen avance independiente. Las notas requieren pulsar «Guardar nota». Descarga respaldos desde Mi progreso antes de borrar datos del navegador; la restauración muestra una vista previa y exige confirmación.

Pruebas de navegador: `npm.cmd run test:e2e`. Requieren Google Chrome instalado; usan un perfil aislado y el puerto 5181 libre. Compilan y comprueban el curso, reintentos, respaldo, navegación, temas y reflujo. `npm.cmd run test:dev` comprueba además el servidor de desarrollo en 5180, incluido el CSS. Capturas y trazas quedan en `test-results/` y `test-results-dev/`, excluidos de Git. No constituyen una auditoría de accesibilidad ni validación pedagógica independiente.

> Si ya tienes una carpeta con código de LEAXORA, haz primero un respaldo o una rama. No sustituyas tus archivos existentes a ciegas. Los documentos son aplicables tanto a un inicio nuevo como a una migración de la vista previa.

## Documentación

| Archivo | Propósito |
|---|---|
| [AGENTS.md](AGENTS.md) | Instrucciones de trabajo para asistentes de programación. |
| [01-VISION.md](docs/01-VISION.md) | Problema, objetivos, usuarios, propuesta de valor y límites. |
| [02-REQUISITOS.md](docs/02-REQUISITOS.md) | Requisitos funcionales y no funcionales, prioridades y aceptación. |
| [03-MODULOS.md](docs/03-MODULOS.md) | Mapa de 34 temas curriculares y áreas de navegación. |
| [04-APRENDIZAJE.md](docs/04-APRENDIZAJE.md) | Metodología, lecciones, evaluación y rutas del estudiante. |
| [05-ARQUITECTURA.md](docs/05-ARQUITECTURA.md) | Arquitectura propuesta, servicios, carpetas y contratos. |
| [06-DATOS.md](docs/06-DATOS.md) | Modelo lógico, almacenamiento, seguridad de datos y migración. |
| [07-INTELIGENCIA.md](docs/07-INTELIGENCIA.md) | AXON, AURA, PIXEL, incorporación de tecnología y contenidos. |
| [08-DISENO-UX.md](docs/08-DISENO-UX.md) | Diseño futurista gamificado, temas, componentes, accesibilidad. |
| [09-CALIDAD-SEGURIDAD.md](docs/09-CALIDAD-SEGURIDAD.md) | Estrategia de pruebas, protección, evaluación y publicación. |
| [10-ROADMAP.md](docs/10-ROADMAP.md) | Fases, entregables, tareas iniciales y puertas de salida. |
| [11-ESTADO-PREVIA.md](docs/11-ESTADO-PREVIA.md) | Inventario comprobado de lo implementado y lo pendiente. |
| [12-MVP-LOCAL.md](docs/12-MVP-LOCAL.md) | Alcance local implementado, recorrido de prueba y limitaciones. |

## Continuación con Codex

> Lee README.md, AGENTS.md, docs/ y los ADR. Revisa el MVP local y continúa con el siguiente entregable autorizado de docs/10-ROADMAP.md. Conserva el progreso existente, mantén las limitaciones visibles y ejecuta las comprobaciones disponibles.

## Alcance del MVP local

- Curso guiado de Syntax con Python y JavaScript; ocho lecciones y una lección adicional de ciclos.
- Motor de progreso, comprobaciones, práctica y evaluaciones sin falsos indicadores.
- Diseño adaptable, configurable y accesible; compañero PIXEL.
- Persistencia local y copias opcionales por cuenta, con vista previa y confirmación. Registro público pendiente de configurar SMTP.

**Base elegida:** React + TypeScript + Vite, documentada en [ADR-001](docs/adr/001-base-local.md). `packages/content` valida contenido con Zod; `packages/domain` contiene reglas puras y `packages/simulations` calcula modelos acotados. La interfaz y el almacenamiento viven en `apps/web`. La API Node.js y PostgreSQL gestionan las copias personales según [ADR-002](docs/adr/002-identidad-y-sincronizacion.md); la evaluación en servidor sigue pendiente. Consulta [CHANGELOG.md](CHANGELOG.md) para cambios y resultados de pruebas.
