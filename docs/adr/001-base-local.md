# ADR-001 · Base local reproducible

Fecha: 2026-12-17. Estado: adoptada para F0-01/F0-02; revisar antes de F0-03.

Nota histórica: el alcance descrito abajo corresponde al primer corte. La evolución actual se documenta en ADR-004, ADR-006, ADR-007 y `docs/12-MVP-LOCAL.md`.

## Contexto e inventario

La carpeta inicial contenía README, AGENTS y once documentos en docs/. No había código, package.json, scripts, lockfile ni historial Git. El inventario del documento 11 corresponde a otro proyecto y no se verificó contra su fuente. No se migran datos ni archivos de hosting.

## Decisión

Crear una aplicación React con TypeScript estricto y Vite en `apps/web`, usando un único paquete privado en la raíz. Mantener textos en un catálogo español tipado con resolución de idioma validada. No introducir workspaces, servicios ni directorios vacíos hasta que tengan una responsabilidad implementada. Las reglas educativas irán en `packages/domain` cuando exista el primer flujo; la UI no almacenará reglas ni porcentajes inventados.

Usar Node.js 24.16.0 y npm 11, dependencias directas exactas y package-lock.json para instalación con `npm ci`. Scripts: dev, preview, lint, typecheck, test, test:watch, build y check. Vitest + Testing Library verifican la base con DOM simulado; no sustituyen pruebas en navegador. ESLint comprueba JS/TS. El servidor local escucha en loopback.

La [guía oficial de Vite](https://vite.dev/guide/) y los metadatos del registro npm se consultaron para compatibilidad. Las versiones exactas elegidas están en package.json y package-lock.json. La caché local evita escrituras en carpetas ajenas al proyecto. No se necesitan archivos de entorno ni secretos.

## Alcance y aceptación

| Requisito | Criterio de este corte |
|---|---|
| RNF-07 | TypeScript estricto, instalación reproducible, lint/typecheck/test/build aprobados. |
| RNF-10 | Pantalla en español que identifica preparación y ausencia de curso, evaluación, progreso e IA. |
| RNF-01 / RNF-02 (parcial) | HTML semántico, enlace de salto, foco visible, layout flexible y sin animaciones. Auditoría visual y de accesibilidad pendiente. |
| RNF-08 (alcance local) | Sin cuentas, telemetría, persistencia o transmisión de datos de alumnos. |

No se declara cumplido ningún RF educativo. F0-03 (CHROMA/navegación), F0-04 (contenido) y F0-05 (dominio/navegación) siguen pendientes. Los estados de carga, error y reanudación de datos no aplican a esta pantalla estática y deberán probarse al introducir esos flujos.

## Diferencias documentales

- Unificar el inicio en F0-01/F0-02, conforme al roadmap; corregir README y distinguir 34 temas de módulos.
- RF-12 prevalece: AURA queda en P1; las respuestas predefinidas descritas en el documento 07 no agregan una obligación P0.
- Hacer explícita en F1-07 la parte P0 de RF-19: escenarios visuales y diagnóstico acotado; ejecución general sigue en Fase 3.
- Antes de F1-03 debe definirse la acreditación entre lenguajes: el modelo separa progreso por idioma y aprobación por lección, pero todavía no establece la evidencia necesaria de transferencia. No asumir que aprobar Python acredita JavaScript.

## Consecuencias

Se obtiene una base pequeña ejecutable y comprobable. El contenido, las reglas de aprendizaje y la persistencia permanecen pendientes; esta pantalla informa del estado y no se presenta como módulo educativo. No hay despliegue, migración ni servicios de pago.
