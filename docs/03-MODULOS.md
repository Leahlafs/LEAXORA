# 03 · Módulos y navegación

Estado de implementación local: [talleres del corte 0.3](13-TALLERES-LOCALES.md). El mapa siguiente describe la visión completa; las herramientas locales no equivalen a todas las capacidades conectadas previstas.

La vista previa organiza **34 temas** en ocho grupos curriculares. Los nombres de áreas de navegación son espacios de producto, no otras 34 aplicaciones. Los servicios transversales se documentan aparte.

## Áreas visibles
| Navegación | Propósito |
|---|---|
| Inicio | Próxima actividad, métricas reales, laboratorios. |
| Mi aprendizaje | Ruta y recomendación AXON. |
| Mi progreso (DNA) | Evidencias, aprobaciones, intentos y actividad. |
| Mi compañero (PIXEL) | Mascota, personalización y microretos. |
| Academy | Fundamentos y teoría académica. |
| Syntax | Alfabetización, curso, anatomía y comparador. |
| Logic | Descomposición, lógica, pseudocódigo y resolución. |
| Forge | Editor y pruebas de código. |
| Algorithms | Algoritmos, estructuras y niveles. |
| Atlas | Bibliotecas, frameworks y documentación de APIs. |
| Workbench | Herramientas profesionales. |
| Blueprint | Ingeniería, diseño, calidad y arquitectura. |
| Sandbox | Simulaciones y experimentos aislados. |
| Debug | Depuración e incidentes. |
| Enterprise | Proyectos profesionales y clientes simulados. |
| Arena | Retos y hackatones. |
| Assess | Evaluación diagnóstica y evidencias. |
| Nexus | Revisión de código, entrevistas y colaboración. |
| Radar | Tecnologías y rutas de actualización. |
| Pulse | Noticias tecnológicas. |
| Careers | Empleo, brechas y preparación. |
| Configuración (CHROMA) | Apariencia, accesibilidad, preferencias y datos. |

## 34 temas curriculares de referencia
| Grupo | Tema | Área principal | Resultado esperado (propuesto) |
|---|---|---|---|
| Fundamentos | Teoría de lenguajes | Academy | Diferenciar sintaxis, semántica y paradigmas. |
| Fundamentos | Matemática discreta | Academy | Razonar con conjuntos, lógica y grafos. |
| Fundamentos | Pensamiento computacional | Logic | Descomponer y abstraer un problema. |
| Fundamentos | Ciencias de la computación | Academy | Explicar memoria y ejecución de programas. |
| Programación | Alfabetización de código | Syntax | Comprender tokens, expresiones y sentencias. |
| Programación | Biblioteca de fragmentos | Syntax | Reconocer construcciones y modismos en contexto. |
| Programación | Programación | Forge | Escribir, probar y mejorar funciones. |
| Programación | Algoritmos | Algorithms | Diseñar soluciones y estimar complejidad. |
| Programación | Estructuras de datos | Algorithms | Elegir listas, pilas, colas, árboles, tablas y grafos. |
| Programación | Visualización | Sandbox | Seguir cambios de estado, memoria y control. |
| Programación | Depuración | Debug | Reproducir, aislar y corregir errores. |
| Programación | Transferencia | Syntax | Aplicar una construcción en un lenguaje/contexto nuevo. |
| Ingeniería | Requerimientos | Blueprint | Identificar y validar necesidades y restricciones. |
| Ingeniería | Análisis y diseño | Blueprint | Modelar componentes, interfaces y relaciones. |
| Ingeniería | Bases de datos | Blueprint | Diseñar datos y consultas con integridad. |
| Ingeniería | Desarrollo full stack | Blueprint | Integrar interfaz, API y almacenamiento. |
| Ingeniería | Arquitectura | Blueprint | Justificar decisiones y modularidad. |
| Ingeniería | Calidad | Blueprint | Crear casos de prueba y revisar cobertura. |
| Ingeniería | Seguridad | Blueprint | Validar entradas y aplicar permisos mínimos. |
| Ingeniería | DevOps | Workbench | Versionar, integrar y desplegar software. |
| Profesional | Empresas virtuales | Enterprise | Resolver proyectos con entregables evolutivos. |
| Profesional | Incidentes de software | Debug | Diagnosticar, documentar causa y verificar corrección. |
| Competencias | Hackatones | Arena | Construir y defender un prototipo con restricciones. |
| Competencias | Colaboración | Nexus | Comunicar decisiones y revisar código. |
| Ecosistemas | Bibliotecas | Atlas | Leer firmas, contrato, ejemplos y errores. |
| Ecosistemas | Frameworks | Atlas | Comparar herramientas por necesidad y contexto. |
| Ecosistemas | API y SDK | Atlas | Integrar servicios y gestionar errores. |
| Ecosistemas | Dependencias | Atlas | Gestionar paquetes, versiones y compatibilidad. |
| Actualización | Radar tecnológico | Radar | Evaluar cambios y decidir qué estudiar. |
| Actualización | Herramientas profesionales | Workbench | Trabajar con IDE, terminal, Git, contenedores y CI/CD. |
| Carrera | Noticias tecnológicas | Pulse | Comprender novedades verificadas y su impacto. |
| Carrera | Mercado laboral | Careers | Explorar vacantes verificadas, fecha y fuente. |
| Carrera | Compatibilidad laboral | Careers | Explicar brechas de habilidades, no predecir contratación. |
| Carrera | Preparación profesional | Nexus | Desarrollar portafolio, CV, entrevistas y defensa técnica. |

## Catálogo de algoritmos (meta, no inventario implementado)
| Nivel | Objetivo de patrones/ejercicios | Contenidos sugeridos |
|---|---:|---|
| Principiante | 25 | Secuencias, conteo, acumulación, condición, lectura de arreglos. |
| Básico | 35 | Búsqueda, ordenamiento introductorio, cadenas, diccionarios. |
| Intermedio | 45 | Recursión, hashing, pilas, colas, ventanas, dos punteros. |
| Avanzado | 45 | Árboles, grafos, programación dinámica, divide y vencerás. |
| Experto | 35 | Optimización de estados, caminos, estructuras avanzadas. |
| Profesional | 15 | Problemas combinados, restricciones, pruebas y defensa. |
| **Total proyectado** | **200** | No equivale a 200 algoritmos diferentes ya desarrollados. |

Cada ficha: problema, prerrequisitos, intuición, pseudocódigo, visualización, implementación, casos límite, complejidad, alternativas y prueba de transferencia. Evitar inflar el catálogo con duplicados sin valor pedagógico.

## Servicios transversales
- AXON: recomendación basada en evidencias y prerrequisitos.
- AURA: tutor explicable con un proveedor de IA opcional.
- PIXEL: compañero gamificado configurable.
- CHROMA: tokens visuales, temas y accesibilidad.
- DNA: agregación de evidencias verificadas, no indicadores fijos.
- Motor de evaluación: versiona rúbricas, intentos y resultados.
