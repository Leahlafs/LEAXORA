# Registro de cambios

## 0.4.0 · 2026-12-22

- Mi cuenta: inicio y cierre de sesión reales mediante Supabase en un proyecto LEAXORA independiente; API Node.js con validación, cookie HttpOnly, control de origen, límites y errores sin datos privados.
- Copias personales del curso y talleres con RLS por propietario, revisión e idempotencia. Vista previa y confirmación para transferencias, respaldos descargables, conservación de originales y rechazo de cambios concurrentes. Las evidencias importadas siguen etiquetadas como locales no verificadas.
- El modo local y las preferencias se conservan. El navegador sigue siendo un espacio compartido, advertido en pantalla. Registro público pendiente de SMTP; recuperación de contraseña, eliminación desde la aplicación, calificación en servidor y despliegue público siguen pendientes.
- ADR-002, guía de cuentas, README, arquitectura, datos y roadmap actualizados. Configuración del servidor excluida de Git y bloqueada por Vite; dependencias fijadas y scripts de arranque conjunto.
- Verificación: `npm.cmd run check` aprobado (lint, typecheck, 94 pruebas en 18 archivos y build); `npx.cmd playwright test`: 26 aprobadas; `npm.cmd run test:dev`: 2 aprobadas. Revisión móvil a 360 px sin desbordamiento horizontal.
- Pruebas SQL reales de aislamiento e idempotencia aprobadas; asesor de seguridad sin hallazgos. Prueba de Auth y copia remota con cuenta temporal aprobada, sesiones y cuenta eliminadas al terminar. Se corrigió la validación de fechas con desplazamiento horario detectada en esa prueba. Entrega real de correo no verificada.

## 0.3.1 · 2026-12-19

- Arena: inicio de intentos sin límite o con cinco/diez minutos, expresión persistida, reanudación, entrega, cierre confirmado e historial de hasta 100 intentos. Resultados derivados de ocho casos v1, sin XP ni ranking.
- El plazo continúa fuera de la vista; vencer conserva la expresión sin calificar. El dominio comprueba la frontera antes de editar o entregar y rechaza horas anteriores al último evento. Tiempo local orientativo, no supervisado.
- Historial incluido en respaldo de talleres v2; importación compatible con v1 y v2, vista previa de cantidades y conservación de copias. El progreso anterior se lee sin migración automática. ADR-009 y documentación actualizados.
- Verificación: `npm.cmd run check` aprobado (lint, typecheck, 86 pruebas en 15 archivos, build); `npx.cmd playwright test` con 22 pruebas aprobadas; `npm.cmd run test:dev` aprobado. Resultados de Arena revisados a 360 px sin desbordamiento del documento.

## 0.3.0 · 2026-12-18

- Catálogo buscable de 20 talleres/herramientas que completa las áreas de navegación locales: fundamentos, algoritmos, proyectos, práctica, exploración y espacio personal. AURA y Autoría tienen rutas propias.
- Modelos seguros de lógica booleana, inventario, cinco algoritmos, transformación numérica, Git simulado y depuración. Sandbox reúne 36 variantes existentes; Arena comprueba ocho casos aritméticos.
- Assess añade cuatro preguntas con intentos independientes, reanudación, historial y refuerzos. AURA ofrece pistas predefinidas y respeta intentos pendientes; no se conecta IA.
- Cuadernos y entregables exportables, fuentes consultadas y lecturas guardadas, radar personal, registro de ofertas aportadas por el usuario, autoría de catálogos en borrador. No se inventan noticias, vacantes ni aprobaciones.
- Persistencia validada independiente del curso, control de conflictos, errores de cuota, exportación y restauración confirmada con copias anteriores. Sin migraciones ni borrado del progreso previo.
- Formularios con etiquetas independientes de sus valores y encabezado adaptable al ampliar texto. Contenido y límites detallados en documento 13 y ADR-008; fases conectadas del roadmap siguen pendientes.

### Verificación

- `npm.cmd run check`: lint, typecheck, 81 pruebas en 14 archivos y build aprobados.
- `npm.cmd run test:dev`: comprobación de curso, CSS y Academy en el servidor real 5180 aprobada.
- `npx.cmd playwright test`: 20 pruebas aprobadas en la ejecución final, incluido el curso completo previo, reanudación de los 20 talleres, diagnóstico, restauración, concurrencia, temas y reflujo.
- La primera ejecución de navegador detectó etiquetas de formulario ambiguas y desbordamiento del encabezado con texto ampliado. Se corrigieron y las ocho pruebas iniciales de talleres pasaron en la repetición.
- Enlaces internos de 21 Markdown comprobados sin destinos ausentes. Capturas del catálogo en escritorio y del taller en móvil revisadas. No constituye auditoría WCAG ni revisión pedagógica independiente.

## 0.2.0 · 2026-12-17

### MVP local educativo

- Curso original versionado: ocho unidades Syntax y ciclos, 36 secciones con laboratorios acotados, vocabulario, práctica, transferencia y evaluaciones en Python/JavaScript.
- Dominio puro con prerrequisitos por lenguaje, etapas, respuestas reanudables, intentos independientes, aprobación conservada y XP derivado sin duplicados. AXON por reglas y DNA con evidencias reales del navegador.
- Persistencia validada y detección de conflictos entre pestañas; errores de guardado visibles. Notas, exportación y restauración explícita con copias anteriores, sin tocar datos del prototipo.
- Forge numérico sin eval ni ejecución general; ocho casos, tolerancia y rechazo de sintaxis ajena a su gramática.
- PIXEL opcional con microretos sin XP; sin pistas durante la evaluación. CHROMA personalizado con validación de contraste, concentración y reducción de movimiento.
- ADR-004/007 y alcance local documentado en `docs/12-MVP-LOCAL.md`. Fases con identidad, IA y servicios externos permanecen fuera de este MVP.
- Verificación final: lint, typecheck y build aprobados; 70 pruebas unitarias/integración en 12 archivos; 11 pruebas E2E en Chrome y 1 prueba del servidor de desarrollo aprobadas. El curso completo de nueve lecciones se completó por la interfaz con fixtures aisladas. Revisión visual de lecciones en escritorio y móvil y 19 Markdown sin enlaces locales rotos. Sin ejecución de intérprete Python ni auditoría pedagógica independiente.
- Se corrigió la semántica del encabezado de resultados de Forge detectada por E2E. Los artefactos de pruebas de desarrollo se separaron para evitar colisiones con los de preview.

- Corrección del servidor de desarrollo: importar `themes.css` desde la entrada TypeScript antes de `styles.css`, evitando la resolución incorrecta del `@import` de CSS que producía HTTP 500 en el puerto 5180. El build previo no había detectado este fallo de desarrollo.

- F0-03: navegación con rutas persistentes en URL, Inicio, temario previsto de Syntax y Mi progreso sin evidencias ficticias; carga real de vistas, recuperación de error y página desconocida.
- CHROMA con Midnight Rose, Ocean Blue y Sakura; tokens compartidos, foco visible y layout adaptable. Tema validado y guardado localmente con avisos de error y conservación de datos ajenos.
- Pruebas de preferencias, rutas, estados y contraste; pruebas de navegador con Playwright y Chrome aislado. Ver ADR-006.
- Verificación F0-03: `npm.cmd run check` aprobado (lint, tipos, 31 pruebas en 6 archivos y build). `npx.cmd playwright test`: 6 casos aprobados, incluidas las tres paletas en 360/768/1280/1920 px, texto al 200%, teclado, recarga e historial. Capturas de escritorio y móvil revisadas. La primera ejecución restringida completó los casos pero no cerró su servidor; se interrumpió y la repetición con permisos normales de Windows terminó correctamente. Sin auditoría WCAG ni pruebas de aprendizaje.

- Puerto local fijo 5180 para LEAXORA y 4180 para preview, con error si están ocupados, para evitar confusión con Alfex en 5173. README actualizado.

## 0.1.0 · 2026-12-17

- F0-01: inventario de la carpeta y decisión de arquitectura local en ADR-001.
- F0-02: React, TypeScript estricto, Vite, ESLint, Vitest y Testing Library; scripts de desarrollo y comprobación, dependencias exactas y lockfile.
- Pantalla inicial en español que identifica el estado de preparación y sus limitaciones; catálogo de textos separado y HTML semántico.
- Pruebas de integración de la pantalla y resolución segura de idioma. No constituyen pruebas del curso ni de dominio educativo.
- README con instrucciones locales y alcance corregido; AURA queda en P1 y el roadmap explicita RF-19 P0. Política de acreditación por idioma pendiente antes de F1-03.
- Sin importación de la vista previa, cambios de datos, cuentas, IA remota ni despliegue.

### Verificación de este corte

- `npm.cmd ci`: instalación desde lockfile completada; auditoría de instalación sin vulnerabilidades reportadas.
- `npm.cmd run check`: lint, typecheck, 11 pruebas en 2 archivos y build aprobados.
- `npm.cmd run dev`: servidor local iniciado; HTML y entrada React responden HTTP 200 en 127.0.0.1:5173.
- Enlaces locales de los 15 Markdown comprobados sin destinos ausentes. Git inicializado sin commits; exclusiones de node_modules, caché, dist y .env verificadas.
- Pendientes: comprobación visual en navegador, auditoría de accesibilidad, navegación y pruebas del dominio educativo. No se afirma que la Fase 0 completa esté terminada.
