# 08 · Sistema de diseño y experiencia

## Dirección visual
LEAXORA tiene personalidad futurista, gamificada e interactiva. Mantener legibilidad antes de estética: tarjetas con profundidad moderada, bordes suaves con acento, elementos gráficos útiles, animaciones breves y consistentes. Evitar saturación, textos ornamentales, animación continua innecesaria y clasificación por colores sin etiqueta.

## CHROMA · Paletas
Valores de referencia de la vista previa; elegir claro/oscuro y generar tokens de superficie, texto, borde, códigos y estados coherentes. Verificar contraste en cada combinación, especialmente colores personalizados.

| Tema | Fondo | Primario | Secundario |
|---|---|---|---|
| Midnight Rose | #0B0D17 | #F279B8 | #9C83FA |
| Cyber Violet | #100E19 | #BA91FF | #8589FF |
| Ocean Blue | #0C1522 | #63C8F8 | #67E4DD |
| Emerald Code | #091510 | #5EDCA8 | #A3D966 |
| Crimson Night | #190E15 | #FF8A9C | #EDB2D0 |
| Solar Gold | #18150F | #F8C66E | #E7A77A |
| Sakura | #FFF4FA | #A71561 | #6845B5 |
| Arctic Light | #F0F5FB | #2254B9 | #6745B8 |
| Monochrome | #121212 | #F0F0F0 | #B8B8B8 |

Tokens semánticos: `background`, `surface`, `surfaceRaised`, `text`, `textMuted`, `border`, `primary`, `secondary`, `success`, `warning`, `error`, `codeBackground`, `focusRing`. Los componentes deben consumir tokens, no valores por pantalla. Tema personalizado con comprobación de legibilidad y restauración accesible. Persistencia por usuario/navegador.

## Layout general
- Sidebar por grupos, navegación con estado activo, búsqueda de contenido, botón de apariencia, AURA.
- Cabecera con título de pantalla y acciones necesarias; evitar repetir el nombre de la página en cada tarjeta interior.
- Área de estudio: mapa lateral compacto, navegación por etapas y contenido principal de ancho flexible. En pantallas pequeñas, convertir mapa en panel navegable.
- Dashboard: próxima acción, estadísticas con denominador y significado, mapa de ruta y actividad real.
- PIXEL flotante debe poder cerrarse u ocultarse y no superponerse a botones esenciales.

## Tarjeta de teoría + ejemplo (requisito RF-03)

```text
┌─────────────────────────────────────────────────────┐
│                 Tarjeta de concepto                 │
│  ┌────────────────────┐  ┌───────────────────────┐  │
│  │ Título             │  │ Laboratorio interactivo│  │
│  │                    │  │ Controles de entrada   │  │
│  │ Texto explicativo  │  │ Código sincronizado   │  │
│  │ y casos de uso     │  │ Estado, salida, pasos │  │
│  │ alineado a izq.    │  │ Reproducir / Reiniciar│  │
│  └────────────────────┘  └───────────────────────┘  │
└─────────────────────────────────────────────────────┘
```

**El bloque de título + texto se centra verticalmente con el laboratorio**. El texto mantiene alineación izquierda y altura natural; no justificarlo ni centrar horizontalmente los párrafos. Si el laboratorio es más alto, repartir aire arriba y abajo del texto en vez de dejar un hueco inferior desproporcionado. En contenedor estrecho apilar la explicación y luego el laboratorio; evitar recorte de código y controles.

- Ejemplo: slider de stock, selector de condición, estado de variables y barra de pasos.
- Destacar cambio real en la ejecución (valor, condición, rama elegida) y anunciar resultado con región de estado accesible sin saturar al lector.
- Pausa y reinicio disponibles; respetar `prefers-reduced-motion`.
- No acortar la teoría para hacerla encajar: adaptar altura y reflujo.

## Componentes reutilizables
- Card, StatCard, ProgressBar, StageNav, LessonMap, ConceptPanel, InteractiveLab, CodeBlock, TokenExplorer, StateTrace, QuizCard, FeedbackPanel, TestResults, EmptyState, ErrorState, ThemePicker, PixelDock.
- Estados: normal, hover, focus-visible, seleccionado, deshabilitado, cargando, error, éxito y bloqueo con motivo.
- Etiquetas explícitas en controles y mensajes de error asociados al campo.
- Código monoespaciado y coloreado con contraste; copiar fragmento cuando sea útil.
- Objetivo de cuerpo mínimo 16 px; etiquetas importantes 14 px; ampliación a 200% sin pérdida de funcionalidad.

## Pruebas visuales
Verificar 360 px, 768 px, 1280 px y pantalla ancha; Sakura y al menos dos temas oscuros; tema personalizado de alto/bajo contraste; zoom; teclado; modo movimiento reducido. Revisar textos largos, botones del ejemplo, diagramas y desplazamiento. La estética es una preferencia de producto, no evidencia de adquisición de conocimientos.
