# Arquitectura

## Fronteras implementadas

- `src/main.tsx` inicia React. `app/App.tsx` compone la vista y conecta el diálogo nativo. `ui/` contiene presentación, recursos originales y estilos Tailwind y CSS. No se justifica estado global para una referencia de diálogo.
- `catalog/math.ts` provee datos de la vista previa en es-MX. `domain/curriculum.ts` identifica un curso por grado, campo y área. Contiene unidades, temas, lecciones y actividades. Cada tema permite objetivos con referencias al documento, grado, página y clave de la [matriz](CURRICULUM.md). Los mundos agrupan unidades por ID y pueden cambiar sin alterar la jerarquía. Usar IDs opacos estables para relaciones y rutas. Al cargar cursos completos validar unicidad, referencias y ciclos de prerrequisitos.
- `domain/exercises.ts` separa generación y validación por tipos de tarea y respuesta. Una actividad enlazará por `resourceId` con contenido o con un registro de generadores, validadores y, en la UI, renderizadores. La clave reproducible incluye actividad, versión, semilla y dificultad. Un cambio de algoritmo requiere versión nueva. Solo el adaptador visual conoce eventos de teclado y tacto.
- `domain/learning.ts` define intentos, política provisional, evidencia independiente y contrato de recomendación y dominio. `domain/rewards.ts` propone eventos trazables sin mutar progreso. No se ejecutan motores en la portada.
- `domain/storage.ts` define perfil, sesiones, instantánea v1, repositorio asíncrono y códec de respaldos. El dominio desconoce React e IndexedDB. ESLint limita las importaciones. La capa de aplicación coordinará los motores y un adaptador inyectado.

## Decisiones futuras

**Flujo de una respuesta.** Asignar una presentación única y envíos desde 1. Validar, registrar, calcular evidencia y proponer recompensas. Confirmar intento, progreso y eventos una sola vez, en una transacción con revisión esperada e índices únicos por perfil, presentación y envío, además de clave de recompensa. Ante conflicto entre pestañas recargar y reconciliar antes de mostrar el resultado. No conservar texto libre innecesario.

**Datos.** Dexie sobre IndexedDB podrá normalizar el modelo en tablas por perfil, lección, intento, tema, sesión y recompensa. Separar versión del esquema físico, versión del respaldo, revisión de escritura y versión del generador. Importar como `unknown` con límites de tamaño, tipos, rangos, relaciones, claves permitidas y migraciones sucesivas probadas antes de reemplazar datos con confirmación. Rechazar versiones futuras, conservar el original ante errores y eliminar en cascada por perfil. La pérdida del almacenamiento del navegador borra el progreso local y no hay sincronización automática. Cualquier adaptador remoto futuro requerirá revisar privacidad, consentimiento y conflictos.

**Aplicación.** Cuando haya varias pantallas se prevé navegación por fragmento (por ejemplo `/aprendiquest/#/temas`) para que al recargar solo se solicite el índice. Hoy hay una única URL. Importar recursos desde Vite o usar `import.meta.env.BASE_URL` para los públicos. La [guía de Vite para Pages](https://vite.dev/guide/static-deploy.html#github-pages) fundamenta la base fija. Variables visibles al cliente solo para configuración pública. Reservar GitHub Actions y Pages para el trabajo autorizado de publicación. La futura PWA cacheará recursos estáticos por versión y coordinará actualizaciones con el guardado de sesiones. No hay service worker activo.

**Extensión.** Añadir navegación, preferencias, traducciones y utilidades accesibles solo cuando se usen. Mantener mensajes por idioma, unidades y `Intl.NumberFormat('es-MX')` en presentación. Evaluar Zustand si múltiples rutas comparten estado, Motion para transiciones justificadas y Testing Library al crecer las interacciones. Ninguno se instaló en esta fase.

## Compatibilidad comprobada

Node 22.17.1 satisface los motores publicados por Vite 8.4.2, Vitest 5.1.2, ESLint 10.17.0 y npm 11.21.3. Se tomó la intersección de requisitos para líneas modernas en `package.json`. Solo se probó la rama local indicada. Se consultaron los metadatos npm de paquetes y pares y se validaron en instalación estricta. [typescript-eslint 8.75.0](https://registry.npmjs.org/typescript-eslint/8.75.0) requiere TypeScript desde 4.8.4 y anterior a 6.1. Se eligió 6.0.3 aunque el registro ofrecía 7.0.2. El plugin React 6 admite Vite 8. Tailwind y su plugin comparten versión 4.3.5. El lockfile fija las transitivas.
