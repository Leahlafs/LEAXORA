# 10 · Plan de desarrollo incremental

Este plan separa entregables y dependencias; no es un cronograma contractual. Revisar dificultad, recursos, disponibilidad y alcance antes de comprometer fechas.

**Ampliación local 0.3:** por solicitud del propietario, las áreas faltantes tienen un primer taller o herramienta local. Ver [matriz de alcance y aceptación](13-TALLERES-LOCALES.md) y [ADR-008](adr/008-talleres-locales.md). Esta entrega transversal no completa los requisitos de servicios, ejecución general o colaboración de las fases siguientes; sus casillas permanecen pendientes.

## Fase 0 — Base reproducible
**Objetivo:** iniciar el repositorio desde la carpeta de documentos, sin depender de servicios externos.

- [x] F0-01 Revisar documentos, inventariar código existente y decidir stack ([ADR-001](adr/001-base-local.md)).
- [x] F0-02 Crear estructura mínima de aplicación, configuración TypeScript, scripts de desarrollo, build y test, .gitignore y lockfile.
- [x] F0-03 Crear tokens CHROMA y layout responsive con sidebar, Inicio, Syntax y Mi progreso; estados vacío, carga y error. Ver [ADR-006](adr/006-navegacion-chroma.md).
- [x] F0-04 Preparar esquema de contenido y fixtures originales de la unidad 1.
- [x] F0-05 Crear una prueba inicial de dominio educativo y una prueba básica de navegación.

**Salida:** la app arranca localmente con instrucciones verificadas en README, compila y corre pruebas, sin cuentas o claves. Un flujo pequeño es preferible a 34 pantallas no funcionales. **Primera tarea para Codex:** F0-01 y F0-02; luego confirmar arquitectura y pasar a F0-03.

## Fase 1 — MVP educativo verificable
Implementar una lección completa de principio a fin antes de escalar.

- [x] F1-01 Contenido didáctico versionado y tarjetas de teoría + ejemplo, unidad 1 en Python/JS.
- [x] F1-02 Anatomía léxica, ejecución visual acotada, práctica y evaluación; casos de error y pistas.
- [x] F1-03 Definir acreditación y transferencia entre idiomas; máquina de estados con desbloqueo, evaluación, reanudación, repetición y XP único. Ver ADR-004.
- [x] F1-04 Persistencia local validada, respaldo y recuperación de errores. Ver ADR-007.
- [x] F1-05 DNA y AXON por reglas reales; progreso, experiencia y próximas actividades.
- [x] F1-06 Ampliar a 8 unidades de Syntax + lección adicional de ciclos (36 escenarios interactivos, cuatro variantes por familia).
- [x] F1-07 CHROMA, controles de accesibilidad, PIXEL opcional y pruebas visuales. Forge limitado con casos. RF-19 P0 integrado en lecciones y Forge: escenarios visuales y diagnóstico de errores, sin ejecución general. Auditoría accesible independiente pendiente.

**Alcance de cierre:** [MVP local](12-MVP-LOCAL.md). La aceptación de este corte no declara implementadas las áreas profesionales ni servicios de fases 2–5. Los laboratorios se reinician al salir; se reanudan etapas, respuestas e intentos. PIXEL no ofrece recompensas adicionales ni estadísticas de vínculo/energía.

**Salida:** un estudiante puede completar las nueve lecciones, fallar y reintentar, repasar, cerrar y volver sin perder avance. Indicadores correctos. Todos los escenarios P0 pertinentes probados.

## Fase 2 — Datos e identidad

**Corte 0.4 implementado:** identidad por correo, API de copias, RLS por propietario, transferencias confirmadas y conflictos por revisión. Ver [ADR-002](adr/002-identidad-y-sincronizacion.md) y [guía de cuentas](14-CUENTAS-Y-COPIAS.md). F2-01/02/04/05 tienen cobertura parcial; las casillas permanecen abiertas por roles, modelo educativo central, privacidad operativa y evaluación en servidor pendientes. El registro público requiere SMTP y no se ha realizado un despliegue público.

- [ ] F2-01 ADR-002: autenticación, roles y autorización.
- [ ] F2-02 API versionada y esquema relacional con migraciones.
- [ ] F2-03 Progreso y evaluación server-side, idempotencia y sincronización.
- [ ] F2-04 Importación de respaldo autorizada, previsualización y resolución de conflictos.
- [ ] F2-05 Exportación, retención, gestión de privacidad y pruebas de acceso entre usuarios.

**Salida:** persistencia tras cambiar de dispositivo con la misma cuenta; otro usuario no puede ver datos ajenos; resultados del navegador importados quedan identificados.

## Fase 3 — Programación y resolución de problemas
- [ ] F3-01 ADR-003 y revisión de amenazas del runner.
- [ ] F3-02 Servicio aislado de ejecución Python/JS, pruebas, límites, cuotas y cola.
- [ ] F3-03 Forge y Debug: errores detallados, resultados y test cases; evitar evaluación textual.
- [ ] F3-04 Logic, Algorithms y Sandbox: descomposición, pseudocódigo, visualización y práctica; comenzar por búsqueda, ordenación, pilas y colas.
- [ ] F3-05 Atlas y Workbench: lectura de contratos y herramientas verificadas.
- [ ] F3-06 Blueprint/Enterprise: proyecto de control de calidad e inventario con requerimientos, diseño, código, pruebas y entregable.

**Salida:** soluciones alternativas válidas son comprobadas con casos, programas con error y timeout se manejan correctamente y nunca acceden a infraestructura del host.

## Fase 4 — Aprendizaje adaptativo e IA
- [ ] F4-01 AXON por concepto, evidencia ponderada y explicación de recomendación.
- [ ] F4-02 Variaciones de ejercicios, banco de preguntas y repaso diferido.
- [ ] F4-03 AURA con adaptador server-side, política de acceso, cuotas y modo evaluación.
- [ ] F4-04 PIXEL vinculado a conceptos pendientes y recompensas idempotentes.
- [ ] F4-05 Medir calidad de recomendaciones con trayectorias de prueba y revisión pedagógica.

**Salida:** ante error repetido, el sistema propone un refuerzo relevante; la IA orienta sin revelar respuestas durante la evaluación; las limitaciones están visibles.

## Fase 5 — Desarrollo profesional e industria
- [ ] F5-01 Arena: retos progresivos, hackatones de simulación y rúbrica.
- [ ] F5-02 Nexus: revisión, colaboración autorizada y entrevistas.
- [ ] F5-03 Radar/Pulse/Atlas con fuentes permitidas, revisiones, fechas y versiones.
- [ ] F5-04 Careers con vacantes vigentes y diagnóstico de brechas explicable.
- [ ] F5-05 Autoría y administración de contenido con roles; expandir por demanda verificada hasta la meta de 200 patrones/ejercicios y 34 temas.

**Salida:** contenido externo verificable y vigente; proyectos y competencias con evidencia. Sin afirmaciones de empleabilidad o cobertura que no puedan sustentarse.

## Backlog inicial de correcciones a conservar
La vista previa ya corrigió varios defectos; agregarlos a pruebas para evitar regresión:
- Assess recupera el botón siguiente al salir y volver después de responder.
- Ciclos conserva la etapa máxima desbloqueada al repasar.
- Estadísticas se calculan con registros; mostrar porcentajes por ámbito.
- Forge comprueba valores y no solo coincidencia de texto.
- Nexus/Debug recuperan notas; respaldo local disponible.
- Continuar lleva a la lección y etapa pendiente; navegación soporta recarga.
- Módulo teoría mantiene texto centrado verticalmente junto a laboratorio.

## Checklist de cada pull request
- [ ] Requisito y criterio de aceptación indicado.
- [ ] Tests existentes y nuevos ejecutados.
- [ ] Diseño y accesibilidad comprobados.
- [ ] Datos y migración revisados; sin secretos.
- [ ] README/ADR/estado de módulo actualizados.
- [ ] Decisiones y limitaciones comunicadas al propietario.

## Tarea de ejemplo: primera lección
Entrada: contenidos de Syntax 1, dos ejemplos, tres comprobaciones. Resultado: tarjeta de teoría y simulación, etapas desbloqueables, evaluación aprobable, evidencia visible en Inicio/DNA. Verificar el fallo y la reanudación. Solo después duplicar el patrón para las demás unidades.
