# Registro de cambios

## Sin publicar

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
