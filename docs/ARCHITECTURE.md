# Arquitectura

## Fronteras implementadas

- `src/main.tsx` inicia React. `app/App.tsx` compone la vista, mantiene las preferencias efímeras en React y enfoca `<main>` cuando cambia la ruta. `app/routes.ts` interpreta fragmentos exactos y resuelve rutas desconocidas. Los enlaces nativos conservan el historial, también entre mapa, lista y detalles. `ui/` contiene componentes, recursos originales y estilos Tailwind y CSS. `Home` controla el diálogo nativo y la barra de navegación es compartida entre dispositivos.
- `catalog/math.ts` provee los doce destinos, objetivos, pistas, estado de disponibilidad y referencias SEP en es-MX. La vista destacada y el diálogo de inicio seleccionan elementos de ese mismo catálogo. Cada mundo usa su identificador estable en rutas e ilustraciones. `domain/curriculum.ts` identifica un curso por grado, campo y área. Contiene unidades, temas, lecciones y actividades. Cada tema permite objetivos con referencias al documento, grado, página y clave de la [matriz](CURRICULUM.md). Los mundos agrupan unidades por ID y pueden cambiar sin alterar la jerarquía. Usar IDs opacos estables para relaciones y rutas. Al cargar cursos completos validar unicidad, referencias y ciclos de prerrequisitos.
- `domain/exercises.ts` conserva dificultad, clave reproducible, opciones y retroalimentación. Los contratos preliminares de valores y validadores evolucionaron a `domain/math/exact.ts` y `domain/education/`. El registro `catalog/activities.ts` reúne diez pilotos, 68 lecciones y diez ajustes de tablas. Las unidades y los prerrequisitos se definen en `catalog/lessons/`, con ID estable por lección y objetivo. `app/practice/` adapta rutas, entradas y foco al motor puro. Los detalles están en [motor educativo](EDUCATION_ENGINE.md).
- `domain/learning.ts` define intentos, política provisional, evidencia independiente y contrato de recomendación y dominio. `domain/rewards.ts` propone eventos trazables sin mutar progreso. Las rutas `#/practica` y `#/practica/<actividad>` ofrecen ejercicios con sesiones recuperables por perfil. La ruta de aprendizaje de cada mundo agrupa unidades plegables y enlaza a la misma pantalla de ejercicios. El invitado sigue trabajando en memoria.
- `domain/storage.ts` define perfil, repositorio asíncrono y códec de respaldos. `domain/game/` mantiene las reglas y transiciones puras. `infra/progress.ts` adapta IndexedDB y `infra/backup.ts` valida el archivo. El dominio desconoce React e IndexedDB. Ver [progreso local y recompensas](LOCAL_PROGRESS.md).

## Aritmética y compatibilidad

Las cuatro familias de generación son naturales, suma y resta, multiplicación y división. `domain/math/written.ts` calcula pasos y transferencias. El modelo visual, los campos esperados, la solución y la firma de la evidencia se derivan de cada pregunta. `Question` admite un modelo opcional y respuestas de procedimiento, recta y emparejamiento. `AnswerInput` mantiene el borrador y envía valores simples al motor. Las explicaciones usan ejemplos reproducibles; abrirlas durante la práctica conserva el borrador de sesión.

El registro de actividades se usa para navegar, rotular el progreso y verificar respaldos sin reemplazar los pilotos. IndexedDB v2 y respaldo JSON v1 se conservan. Los pilotos mantienen sus generadores. Las actividades equivalentes de tablas comparten cupo y deduplican la evidencia de factores conmutados.

## Decisiones futuras

**Flujo de una respuesta.** Asignar una presentación única y envíos desde 1. Validar, registrar, calcular evidencia y proponer recompensas. Confirmar intento, progreso y eventos una sola vez, en una transacción con revisión esperada e índices únicos por perfil, presentación y envío, además de clave de recompensa. Ante conflicto entre pestañas recargar y reconciliar antes de mostrar el resultado. No conservar texto libre innecesario.

**Datos.** Dexie usa un registro transaccional por perfil en la versión 2. Si el historial crece, podrá normalizarse por sesión y evento conservando transacciones e identidad de cada perfil. Separar versión del esquema físico, versión del respaldo, revisión de escritura y versión del generador. Importar como `unknown` con límites de tamaño, tipos, rangos, relaciones, claves permitidas y migraciones sucesivas probadas antes de reemplazar datos con confirmación. Rechazar versiones futuras, conservar el original ante errores y eliminar en cascada por perfil. La pérdida del almacenamiento del navegador borra el progreso local y no hay sincronización automática. El alcance actual es doméstico, local y estático.

**Aplicación.** La navegación por fragmento permite enlaces directos como `/aprendiquest/#/mundos/fracciones` con recarga del índice. La variante `?vista=lista` viaja dentro del fragmento y permite volver a la misma presentación. Importar recursos desde Vite o usar `import.meta.env.BASE_URL` para los públicos. La [guía de Vite para Pages](https://vite.dev/guide/static-deploy.html#github-pages) fundamenta la base fija. Variables visibles al cliente solo para configuración pública. Reservar GitHub Actions y Pages para la fase 09 de publicación. Instalación y modo offline quedan como posibles ampliaciones fuera de la planificación actual.

**Extensión.** Incorporar traducciones cuando se necesiten. Las preferencias del perfil son persistentes y los ajustes de invitado se restablecen al recargar. Mantener mensajes por idioma, unidades y `Intl.NumberFormat('es-MX')` en presentación. Evaluar Zustand si múltiples rutas comparten estado, Motion para transiciones justificadas y Testing Library al crecer las interacciones. Ninguno se instaló en esta fase.

## Compatibilidad comprobada

Node 22.17.1 satisface los motores publicados por Vite 8.4.2, Vitest 5.1.2, ESLint 10.17.0 y npm 11.21.3. Se tomó la intersección de requisitos para líneas modernas en `package.json`. Solo se probó la rama local indicada. Se consultaron los metadatos npm de paquetes y pares y se validaron en instalación estricta. [typescript-eslint 8.75.0](https://registry.npmjs.org/typescript-eslint/8.75.0) requiere TypeScript desde 4.8.4 y anterior a 6.1. Se eligió 6.0.3 aunque el registro ofrecía 7.0.2. El plugin React 6 admite Vite 8. Tailwind y su plugin comparten versión 4.3.5. El lockfile fija las transitivas.

## Complementos y misiones

El registro reúne 179 actividades reproducibles. `catalog/lessons/index.ts` agrupa las 159 lecciones. Los generadores de fases previas mantienen archivos e identificadores. `domain/math/` verifica racionales, centavos, redes de cubos, fronteras, calendario y frecuencias. `ComplementPanel` dibuja modelos SVG y tablas con alternativas de texto; `ComplementInput` registra entradas mediante los controles nativos. Las respuestas del carrito, reloj, múltiples opciones y recta escalada siguen siendo arreglos o cadenas validados en el dominio. El área, la geometría y el reloj usan sus cantidades exactas; los SVG de prismas son esquemas.

En una misión, las preguntas siguen tramos de cinco etapas con un contexto y semilla compartidos. Durante la selección de casos se descarta el tramo entero si repite una evidencia. La práctica usa un tramo y la evaluación usa dos. La sesión confirmada y su reanudación usan las transacciones y el respaldo v1 existentes.

La biblioteca se abre por `#/ayuda`. La navegación directa comprueba la sesión de evaluación del perfil activo. Un invitado conserva su evaluación mientras navega en la misma carga del sitio. La ayuda vuelve al terminar o abandonar; recargar mantiene el comportamiento temporal del invitado. Práctica, biblioteca, perfil y logros se cargan al navegar. El catálogo permanece accesible al resolver las rutas y al validar respaldos desde el inicio.

## Aprendizaje adaptativo

`domain/adaptive/` separa proyección de evidencias, grafo, muestreo diagnóstico, umbrales, dificultad, dominio, planificación temporal y selección de ruta. Las reglas reciben datos y un reloj, sin depender de React ni IndexedDB. `catalog/learning.ts` traduce objetivos, relaciones y muestras de Matemáticas a esos contratos reutilizables. La plataforma conserva el catálogo de cuarto y no activa grados adicionales.

`domain/game/learning-state.ts` confirma acciones por perfil, y la misma transacción IndexedDB conserva la revisión de cada sesión. El códec admite respaldos v1 y v2. Práctica, progreso educativo de los mundos, diagnóstico y ruta usan las vistas cargadas bajo demanda y las ayudas quedan protegidas por el estado de la evaluación. [Reglas y límites](ADAPTIVE_LEARNING.md)

## Panel de acompañamiento

`#/tutores` se abre desde Perfil y carga la vista bajo demanda. La proyección de `domain/adaptive/companion.ts` se calcula con el perfil activo y un reloj inyectado. Reutiliza las evidencias canónicas, los informes por objetivo, la cobertura de grado y la ruta personalizada. El panel consulta el modelo existente y enlaza a Perfil y Configuración para cambios de perfil, eliminación, preferencias y respaldos. IndexedDB v2 y la lectura de respaldos v1 y v2 conservan su esquema.
