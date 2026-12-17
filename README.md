# LEAXORA

**Software Engineering Academy** · Plataforma de aprendizaje práctico de ingeniería de software  
**Autora / cuenta de GitHub:** `leahlafs` · **Idioma inicial:** español · **Estado:** base local F0-01/F0-02, v0.1.0

LEAXORA enseña a comprender, razonar, escribir, probar y mejorar software. Combina teoría extensa, ejemplos manipulables, práctica, evaluación basada en evidencias, visualización de procesos y una ruta de aprendizaje adaptativa. Su interés no es que el estudiante memorice sintaxis, sino que transfiera conocimientos a problemas reales y pueda demostrar su autonomía.

La vista previa de referencia es [LEAXORA](https://leaxora-academy-preview.hyplast-9127.chatgpt.site). Esta aplicación local es un inicio nuevo: **no contiene el código ni las credenciales de la vista previa**. Por ahora muestra el estado de preparación; no ofrece cursos, evaluación, progreso, cuentas ni IA.

## Empezar en tu computadora

Requisitos: Node.js 24.16.0 (ver `.nvmrc`) y npm 11. Se verificó con npm 11.13.0. Abre una terminal en la raíz del proyecto:

```powershell
npm.cmd ci
npm.cmd run dev
```

Abre http://127.0.0.1:5180. LEAXORA usa el puerto fijo 5180 para evitar confusión con otros proyectos. Si está ocupado, el servidor avisa y no cambia de puerto automáticamente. Detén el servidor con Ctrl+C. En macOS/Linux usa `npm` en lugar de `npm.cmd`. La instalación necesita acceso al registro npm; la aplicación funciona localmente sin cuentas, claves ni servicios externos. La caché de npm queda en `.npm-cache/`, excluida de Git.

```powershell
npm.cmd run check
```

Ejecuta lint, typecheck, pruebas y build. También están disponibles `npm.cmd test`, `npm.cmd run test:watch` y `npm.cmd run preview` (después del build, en http://127.0.0.1:4180). `dist/` contiene la compilación generada y no se versiona.

El siguiente entregable es F0-03, después de revisar [ADR-001](docs/adr/001-base-local.md). F0-04 y F0-05 siguen pendientes; las pruebas actuales verifican la base y el idioma, no un motor educativo.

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

## Continuación con Codex

> Lee README.md, AGENTS.md, docs/ y ADR-001. Revisa lo implementado en F0-01/F0-02 y continúa con el siguiente entregable autorizado de docs/10-ROADMAP.md. Mantén el alcance incremental, las limitaciones visibles y ejecuta las comprobaciones disponibles.

## Alcance previsto del MVP (Fase 1, todavía no implementado)

- Curso guiado de Syntax con Python y JavaScript; ocho lecciones y una lección adicional de ciclos.
- Motor de progreso, comprobaciones, práctica y evaluaciones sin falsos indicadores.
- Diseño adaptable, configurable y accesible; compañero PIXEL.
- Persistencia local durante el primer corte; identidad y base de datos en una fase posterior.

**Base elegida:** React + TypeScript + Vite, documentada en [ADR-001](docs/adr/001-base-local.md). API y PostgreSQL siguen siendo propuestas para fases posteriores. El dominio de aprendizaje se añadirá separado de componentes y persistencia cuando se implemente su primer flujo. Consulta [CHANGELOG.md](CHANGELOG.md) para los cambios locales.
