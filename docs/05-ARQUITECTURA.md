# 05 · Arquitectura técnica propuesta

## Enfoque
La vista previa existente es HTML/CSS/JavaScript estático. Para evolucionar a un producto sostenible se propone una arquitectura modular, con un núcleo de aprendizaje independiente de la UI y de servicios externos. **No migrar todo de una vez**: mantener la funcionalidad mientras se construyen módulos verticales con pruebas.

## Stack sugerido
La base local adopta React + TypeScript + Vite; ver [ADR-001](adr/001-base-local.md). El MVP incorpora contenido validado, dominio y simulaciones en paquetes separados según [ADR-004](adr/004-contenido-y-evaluacion-local.md). El primer flujo de API Node.js y PostgreSQL para identidad y copias está implementado según [ADR-002](adr/002-identidad-y-sincronizacion.md). El resto del modelo central, runner general e integraciones siguen siendo propuestas.

| Capa | Propuesta | Motivo |
|---|---|---|
| UI web | React + TypeScript + Vite; CSS con tokens | Componentes y estado tipado, build local sencillo. |
| Dominio | Paquete TypeScript puro | Progresión, evaluación, simulaciones y recomendaciones testeables sin navegador. |
| API | Node.js + TypeScript con servidor HTTP nativo para cuentas y copias | Validación, contratos y servicios de dominio. |
| Base de datos | PostgreSQL con migraciones versionadas | Integridad, transacciones, relaciones, historial. |
| Ejecución | Servicio/runner separado con workers aislados para Python y JS | Evaluación de código con límites y sin acceso a datos de la aplicación. |
| Autoría | Contenido JSON/MD estructurado y validado inicialmente; editor posterior | Versionado de lecciones y revisión reproducible. |
| IA e integraciones | Adaptadores server-side opcionales | Sustituir proveedor, evitar claves en cliente; modo local sin servicios de pago. |
| Pruebas | Runner unitario e integración; navegador automatizado para flujos clave | Regresión y confianza. |

Las versiones de la base local están fijadas en package.json y lockfile. API, base de datos, runner e integraciones son **propuestas**, no servicios instalados. Si prefieres otro stack, conserva los contratos y valida la decisión antes de migrar. La arquitectura desplegable debe adaptarse al host real; no presupone que el sitio estático actual soporte procesos de ejecución o PostgreSQL.

## Componentes
```mermaid
flowchart LR
  U[Estudiante] --> W[Web · UI]
  W --> D[Dominio compartido]
  W --> A[API autenticada]
  A --> P[(Base de datos)]
  A --> C[Catálogo versionado]
  A --> Q[Cola de trabajos]
  Q --> R[Runner aislado]
  R --> Q
  A --> M[Adaptador AURA]
  A --> F[Adaptadores de fuentes externas]
  D --> X[AXON · reglas]
```

La API es el origen de verdad para resultados cuando exista servidor; no confiar en aprobaciones o XP enviados por el cliente. Las simulaciones visuales pueden ejecutarse localmente por ser modelos controlados. No confundirlas con resultados certificados del runner.

## Organización sugerida del repositorio
```text
LEAXORA/
├── README.md
├── AGENTS.md
├── docs/
│   ├── 01-VISION.md ... 11-ESTADO-PREVIA.md
│   └── adr/
├── apps/
│   ├── web/             # pantallas, componentes, temas, accesibilidad
│   └── api/             # endpoints, auth, validación, repositorios
├── packages/
│   ├── domain/          # progreso, rúbricas, recomendaciones
│   ├── content/         # esquema, unidades, fichas, casos
│   ├── simulations/     # modelos acotados y trazas puras
│   └── ui/              # tarjetas, tokens, biblioteca visual
├── services/
│   └── runner/          # posterior; aislado de API y BD
├── database/
│   └── migrations/
├── tests/
│   ├── integration/
│   └── e2e/
├── .env.example        # nombres de variables; sin secretos
├── .gitignore
├── package.json
└── CHANGELOG.md
```

No crear carpetas vacías de servicios posteriores solo por cumplir la forma. Agregar cuando existe responsabilidad implementada. El documento AGENTS.md tiene prioridad como guía de trabajo.

## Contratos iniciales (propuesta)
Las rutas no están disponibles todavía. Usar versionado `/api/v1`, autenticación, validación y autorización por propietario.

| Método/ruta | Finalidad | Reglas |
|---|---|---|
| GET /catalog | Obtener rutas y módulos | Solo contenido publicado; versión y dependencias. |
| GET /lessons/:id | Lección/version | Filtrar contenido autorizado; no devolver claves de evaluación al cliente. |
| GET /me/progress | Progreso del estudiante | Métricas desde evidencia. |
| POST /me/events | Guardar evento permitido | Clave de idempotencia; validar transición; controlar duplicados. |
| POST /assessments/:id/attempts | Crear intento | Fijar versión de preguntas y rúbrica. |
| POST /attempts/:id/answers | Guardar respuesta | Pertenencia, estado del intento, tamaño y validación. |
| POST /attempts/:id/submit | Calificar | Transacción, resultado una sola vez, respuesta explicable. |
| GET /me/recommendation | Siguiente actividad | AXON, motivo y prerrequisitos. |
| POST /submissions | Crear ejecución aislada | Autenticación, cuota, lenguaje/versión, límites. |
| GET /submissions/:id | Estado y resultado | Acceso del dueño; sanitizar salida. |
| POST /tutor/messages | Consultar AURA | Consentimiento, modo, cuota, contexto mínimo. |
| GET/PATCH /me/preferences | Apariencia/PIXEL | Validar tema, contraste y preferencias. |

Formato de error uniforme: `{ code, message, correlationId, details? }` sin stack traces o secretos. Paginación para grandes listados, validación de esquema, reintentos seguros. Los cambios de datos sensibles requieren autenticación.

## Runner de código
- Cola de tareas con trabajador independiente, imagen de lenguaje fijada y entorno efímero.
- Usuario no privilegiado, sistema de archivos de trabajo limitado, sin acceso a host, al socket del runtime, a BD, claves ni red externa.
- Límite de ejecución CPU, memoria, procesos, archivos y salida. Supervisar timeout y terminar todo el árbol de procesos.
- Comparar salidas/valores con casos autorizados; casos del servidor; capturar error de sintaxis, runtime, timeout y no coincidencia.
- Nunca ejecutar código del estudiante mediante `eval` en la UI o en la API. No confiar únicamente en un contenedor sin endurecimiento.
- MVP sin runner real: modelos acotados etiquetados y juez numérico limitado; comprobar con casos de prueba.

## Decisiones por validar
ADR-001: stack y estrategia de migración; ADR-002: identidad/roles y sincronización; ADR-003: aislamiento del runner y revisión de seguridad; ADR-004: contrato de contenidos y evaluaciones; ADR-005: política de IA y fuentes de datos.
