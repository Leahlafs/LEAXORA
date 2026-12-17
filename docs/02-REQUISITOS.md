# 02 · Requisitos de software

**P0:** imprescindible para el MVP. **P1:** después de estabilizar el MVP. **P2:** expansión. La prioridad es una propuesta revisable.

## Requisitos funcionales

| ID | Requisito | Prioridad | Criterio observable |
|---|---|---|---|
| RF-01 | Ruta de estudio | P0 | Visualiza disponible, en curso, aprobada y prerrequisito pendiente; «Continuar» abre la siguiente etapa pendiente. |
| RF-02 | Teoría extensa | P0 | Cada lección tiene objetivos, explicación sustantiva, vocabulario, ejemplo resuelto, errores, aplicación y comprobaciones. |
| RF-03 | Mini laboratorio por apartado | P0 | Valores modificables, código sincronizado, estado/resultado, pasos, reinicio; con texto centrado verticalmente y orden móvil legible. |
| RF-04 | Anatomía y biblioteca de código | P0 | Seleccionar elementos muestra su nombre técnico, significado y ejemplo contextual; comparar Python y JavaScript. |
| RF-05 | Ejecución visual | P0 | Secuencia de pasos, estado, variables y salida correcta para el escenario, distinguiendo simulación de ejecución real. |
| RF-06 | Práctica | P0 | Reconstruir instrucciones y predecir resultados; validar alternativas admitidas, mensaje de error útil, pistas graduadas. |
| RF-07 | Evaluación | P0 | Intentos independientes, preguntas y nota; bloqueo hasta aprobar prerrequisitos; reanudación sin perder selección/resultado. |
| RF-08 | Avance y XP | P0 | Una aprobación acredita XP una vez; repasar no vuelve a bloquear etapas; métricas coinciden con registros. |
| RF-09 | Persistencia y respaldo | P0/P1 | P0: persistir local y exportar respaldo; P1: importación validada, cuenta y sincronización sin pérdida. |
| RF-10 | Perfil DNA | P0 | Indicadores calculados a partir de evidencias reales, rango y denominador visibles; historial de intentos y resultados. |
| RF-11 | AXON | P0/P1 | Sugerir determinísticamente el siguiente tema disponible o refuerzo explicable; P1: estimar dominio/retención con evidencias. |
| RF-12 | AURA | P1 | Orientar con pistas y contexto de lección, respetar modo evaluación y mostrar limitaciones; IA conectada solo cuando esté configurada. |
| RF-13 | PIXEL | P0 | Mascota interactiva opcional; animaciones reducidas si se solicita; recompensas por logros, no por recargar páginas. |
| RF-14 | CHROMA | P0 | Temas predefinidos y personalizados, persistencia, contraste y modo concentración recuperable. |
| RF-15 | Forge | P0/P1 | P0: evaluador limitado y claramente descrito con casos numéricos; P1: servicio aislado de ejecución para Python/JS. |
| RF-16 | Algorithms | P1 | Catálogo por dificultad, explicación, trazas, complejidad, problemas y evaluación verificable. |
| RF-17 | Atlas y Workbench | P1 | Fichas de API/biblioteca/herramienta con versión, fuente, ejemplos, errores y actividades. |
| RF-18 | Blueprint y Enterprise | P1 | Requisitos, diseño, código, pruebas y entrega de proyectos evolutivos; criterios claros. |
| RF-19 | Debug y Sandbox | P0/P1 | P0: visualizar escenarios y diagnosticar errores; P1: ejecutar y analizar programas aislados. |
| RF-20 | Arena y Nexus | P2 | Retos cronometrados, entrevistas, colaboración, entregas y rúbrica; identidad y permisos antes de colaboración. |
| RF-21 | Radar, Pulse, Careers | P2 | Información con fuentes/fecha; filtro y guardado; brechas enlazadas a rutas; sin inventar noticias o vacantes. |
| RF-22 | Autoría y versionado | P1 | Versionar contenido, revisión, estado borrador/publicado y asociación de intentos a versión exacta. |
| RF-23 | Acceso y privacidad | P1 | Identidad, autorización, exportación, eliminación confirmada, aislamiento entre usuarios. |

## Requisitos no funcionales
| ID | Objetivo | Verificación |
|---|---|---|
| RNF-01 | Accesibilidad | Objetivo WCAG 2.2 AA; teclado, foco, lectores, contraste y movimiento reducido. Revisiones manuales y automatizadas, sin declarar conformidad sin auditoría. |
| RNF-02 | Adaptabilidad | Lectura y controles utilizables desde 360 px hasta escritorio; reflujo, sin desplazamiento horizontal del documento. Código puede desplazarse dentro de su bloque. |
| RNF-03 | Exactitud pedagógica | Validar ejemplos, trazas, soluciones y casos contra el comportamiento del lenguaje y versión; revisar preguntas ambiguas. |
| RNF-04 | Seguridad de ejecución | Aislamiento, límites CPU/memoria/tiempo/salida, permisos mínimos, sin red ni secretos; pruebas de abuso antes de activar código arbitrario. |
| RNF-05 | Persistencia | Guardado incremental, reanudación e idempotencia. Sincronización con control de versiones y estrategia de conflictos. |
| RNF-06 | Rendimiento | Objetivo propuesto: interfaz interactiva en menos de 3 s en dispositivo/red de referencia acordados; interacción local fluida; medir en pruebas. |
| RNF-07 | Mantenibilidad | TypeScript estricto, módulos y pruebas deterministas; esquema de contenido validado, diseño por tokens. |
| RNF-08 | Privacidad | Minimización, consentimiento cuando corresponda, no transmitir apuntes/código privado a terceros sin autorización; retención definida. |
| RNF-09 | Observabilidad | Errores y latencia observables sin registrar secretos ni texto privado, con IDs de correlación. |
| RNF-10 | Transparencia | Toda simulación, dato ficticio, estimación de dominio y respuesta generada debe estar identificada. |

## Reglas de negocio
- Teoría puede verse aunque una lección esté bloqueada; la evaluación solo se habilita si se cumplen prerrequisitos.
- La última etapa visitada y la etapa máxima desbloqueada son estados distintos.
- La aprobación se conserva al repetir. Los intentos posteriores pueden registrar mejor nota y nuevos resultados sin revocar la aprobación.
- El curso de muestra exige 3/3 en la evaluación de Syntax. Los umbrales de evaluación futuros son configurables por versión de rúbrica, no globales ni retroactivos.
- Puntuación de evaluación, avance, XP y dominio profesional son medidas distintas.
- Evitar ventajas por comprobar una respuesta repetidamente; registrar primer acierto y evidencias con claves de idempotencia.
- Un resultado de evaluación debe estar asociado a contenido y rúbrica versionados.
