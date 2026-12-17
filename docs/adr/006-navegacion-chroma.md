# ADR-006 · Navegación local y preferencias CHROMA

Fecha: 2026-12-17. Estado: adoptada para F0-03. Continúa ADR-001; los números 002–005 permanecen reservados a las decisiones descritas en arquitectura.

Nota histórica: este ADR describe F0-03. El MVP posterior completa el contenido y el dominio educativo en ADR-004, amplía CHROMA con paleta personalizada/concentración y añade persistencia según ADR-007.

## Alcance y criterios

- RNF-01/RNF-02: navegación semántica, ruta activa, enlace de salto, foco al cambiar vista, teclado, reflujo en 360/768/1280/1920 px y texto ampliado al 200%.
- RF-14 (parcial): Midnight Rose, Ocean Blue y Sakura, tokens semánticos y persistencia local de tema. Personalización de paleta y modo concentración siguen pendientes.
- RNF-05/RNF-08: validar preferencias, tolerar almacenamiento inválido/bloqueado/lleno sin afirmar guardado exitoso. No modificar datos de la vista previa ni enviar datos a terceros.
- RNF-07/RNF-10: separar selección de ruta, validación de preferencias, almacenamiento y componentes. Inicio, Syntax y Mi progreso identifican su condición de vista previa; no hay aprobaciones ni métricas ficticias.

## Decisiones

Usar rutas hash (`#/inicio`, `#/syntax`, `#/progreso`) para soportar enlaces directos, recarga e historial sin reglas del servidor. Validar rutas mediante una lista cerrada; mostrar retorno a Inicio ante direcciones desconocidas. El enlace de salto enfoca el contenido sin alterar la ruta.

Las vistas se importan bajo demanda con React.lazy/Suspense. La carga corresponde a la descarga real del módulo, sin temporizadores artificiales. Un límite de errores permite recargar y conserva la navegación a otras vistas. No se exponen detalles internos del error al usuario.

Preferencias versionadas en `leaxora.preferences.v1`, separadas de `leaxora-demo-v1`. No se escribe al iniciar; datos inválidos o de versión futura se conservan hasta que el usuario elija explícitamente un tema. Un fallo de escritura mantiene el tema de la sesión y muestra aviso. Solo se guarda el tema: no hay persistencia educativa ni migración de datos. La sincronización de apariencia entre pestañas no forma parte de este corte.

Temas definidos en CSS con tokens compartidos y colores sin dependencias externas. Movimiento reducido respeta la preferencia del sistema. No se añaden animaciones continuas. Temario de Syntax derivado del documento 04, claramente previsto y sin botones que aparenten abrir lecciones aún inexistentes.

## Verificación y límites

Pruebas deterministas de navegación, validación, almacenamiento, carga/error, reanudación de tema y contraste de tokens. Playwright usa una sesión aislada de Chrome y un servidor preview en 5181; no accede al perfil personal. Configuración basada en la [documentación de navegadores de Playwright](https://playwright.dev/docs/browsers).

Revisar capturas reales además de las comprobaciones de reflujo. Las pruebas no son una auditoría WCAG ni validan aprendizaje. F0-04 (esquema/contenido) y la prueba de dominio educativo de F0-05 siguen pendientes. La navegación básica de F0-05 se adelanta para verificar este cambio.
