# Instrucciones de desarrollo de LEAXORA

Aplica estas instrucciones en todo el repositorio. Lee README.md y docs/ antes de modificar código. Si hay una contradicción entre documentos, informa y prioriza requisitos de seguridad, privacidad y exactitud sobre preferencias visuales.

## Principios
- Mantener español como idioma inicial y diseñar internacionalización desde el comienzo.
- Implementar una fase y un flujo vertical completo a la vez. No presentar una pantalla vacía como módulo funcional.
- Cada concepto requiere explicación sustantiva, ejemplo dinámico y oportunidades para predecir, observar y practicar.
- Nunca simular aprobaciones, dominio, estadísticas, oportunidades laborales ni respuestas de IA como si fueran reales. Etiquetar datos de prueba, recomendaciones por reglas y funcionalidades previstas.
- Mantener estado y reglas de dominio separados de componentes y persistencia.
- Conservar las preferencias y el progreso previo; no borrar datos, migrar ni desplegar a producción sin autorización apropiada.
- No ejecutar código del alumno en el proceso de la API, mediante `eval`, `new Function` o comandos de shell construidos con entrada del usuario.
- Secretos solo en el servidor o gestor de secretos. Nada de credenciales en repositorio, frontend, ejemplos, registros o capturas.
- No copiar interfaces, assets o contenido educativo propietario. Crear contenido original y usar activos con licencia.

## Flujo de trabajo
1. Inspecciona el repositorio real y su estructura, versión y scripts. Si está vacío, inicia Fase 0. Si existe código, revisa compatibilidad con lo documentado.
2. Define alcance y criterios de aceptación; usa los identificadores RF/RNF del documento 02.
3. Implementa con cambios pequeños, tipados, comprensibles y componentes reutilizables. Reutiliza tokens de color y componentes existentes.
4. Escribe pruebas de dominio y de integración; verifica estados vacío, error, carga, éxito y reanudación. No des por exitosa una prueba que no se ejecutó.
5. Ejecuta los scripts reales de comprobación disponibles: lint (si se ha definido), typecheck, test y build. Declara cuáles se realizaron y resultados.
6. Registra decisiones arquitectónicas significativas en `docs/adr/` y cambios en `CHANGELOG.md`. Actualiza los documentos si la implementación cambia su alcance.

## Convenciones iniciales (propuesta)
- TypeScript estricto; nombres de tipos y símbolos en inglés, interfaz en español.
- Identificadores estables para unidades, lecciones, contenidos, preguntas e intentos.
- Layout adaptable; teclado, lector de pantalla, contraste y reducción de movimiento.
- Validar datos al recibirlos (incluidas fuentes de contenido y respuestas del servidor). Escapar contenido no confiable; no interpolar HTML sin sanitización.
- El repositorio no debe contener archivos `.env`, tokens, datos reales de estudiantes ni resultados privados de evaluación.
- Tests deterministas con fixtures etiquetadas. No depender de horarios, Internet ni cuentas reales en pruebas unitarias.
- No incluir servicios de pago, IA remota ni cambios de permisos sin informar al propietario. Mantener el modo local y alternativas simuladas claramente identificadas.
- Si se reutiliza el prototipo Sites, no asumir que ya existe una API, base de datos, intérprete de Python o IA.

## Definición de terminado
Funcionalidad verificable + pruebas relevantes aprobadas + documentación actualizada + limitaciones visibles + ninguna regresión deliberada de los flujos existentes. No afirmar certificaciones educativas ni capacidades profesionales no medidas.

**Primera tarea:** consulta `docs/10-ROADMAP.md`, Fase 0. No implementes todas las fases en una sola solicitud.
