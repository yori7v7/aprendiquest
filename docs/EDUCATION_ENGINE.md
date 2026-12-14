# Motor educativo

## Módulos

- `src/domain/math/exact.ts` construye racionales normalizados con `bigint`, denominador positivo y fracciones reducidas. Incluye MCD, operaciones exactas, comparación por multiplicación cruzada y división euclídea natural. Los montos se representan en centavos enteros y los decimales como coeficiente y escala antes de normalizar. Las pequeñas cantidades de los pilotos se generan con enteros de JavaScript dentro de límites verificados y se convierten a exactos para evaluar.
- `src/domain/education/generator.ts` construye una `Question` a partir de una `ActivityDefinition`, dificultad, semilla y posición opcional. Valida opciones, representaciones y su respuesta canónica. `ExerciseKey` conserva versión, dificultad, semilla y posición. `replay` exige el mismo tipo y versión. Una modificación que cambie el resultado para una clave existente requiere cambiar la versión y conservar el generador anterior si sus registros siguen en uso.
- `question.ts` define las variantes de respuesta y un evaluador puro. Nunca recibe eventos del navegador. La respuesta esperada, explicación y ayudas son parte del ejercicio generado. Los resultados son correcto, incorrecto, incompleto e inválido. Un error posible tiene clave estable y un mensaje de orientación.
- `session.ts` prepara una cola de 1 a 10 presentaciones y controla captura, retroalimentación, nuevo intento, avance y resumen. El cliente inicial prepara cinco ejercicios en práctica y diez en evaluación. Al comenzar otra sesión en la interfaz se genera una identidad y semilla independientes de las anteriores. No hay tiempo límite.

## Semillas e integridad

`RandomSource.integer(min,max)` es una dependencia inyectable. La fuente predeterminada usa un hash de la cadena de semilla y Mulberry32 con muestreo por rechazo. No utiliza `Math.random`. Para repetir una sesión, conserva su configuración, las versiones del catálogo y las claves de sus preguntas. Para repetir una sola pregunta usa su clave con `replay`. Una fuente alternativa de pruebas debe respetar los límites y se reproduce con su propio estado.

La cola descarta huellas repetidas de tipo y operandos. Para opción múltiple distribuye cuatro posiciones con cuotas que difieren como máximo en uno, baraja la secuencia y rota el sobrante. Los distractores numéricos guardan una clave de valor canónico, separada de su etiqueta. Una definición nueva con opciones de fracción debe normalizarlas con el MCD antes de asignar `value`.

Cada presentación tiene el ID de sesión y un índice. Toda acción debe coincidir con esa presentación y con la revisión actual. Una segunda pulsación con la misma revisión y cualquier evento de un ejercicio anterior se ignoran. El reducer mantiene intentos en memoria con la clave del ejercicio, objetivo, dificultad, modalidad, respuesta, resultado, número de envío, pistas acumuladas y marca temporal. Cuenta un acierto inicial únicamente en el primer envío válido. La evaluación no muestra pistas, corrección ni solución hasta el resumen y admite un envío válido por presentación. Los formatos vacíos, incompletos o inválidos pueden corregirse sin contabilizar un intento matemático.

Con un perfil, los intentos confirmados se guardan mediante el [repositorio local](LOCAL_PROGRESS.md). La acreditación definitiva de dominio queda para fases posteriores. Este código corre en el navegador y puede inspeccionarse o modificarse desde las herramientas de desarrollo. La integridad protege el flujo normal de la interfaz. No se mide tiempo efectivo en esta versión porque tiempo transcurrido y tiempo de trabajo no equivalen.

## Modalidades y formatos

| Modalidad         | Respuesta                                                           |
| ----------------- | ------------------------------------------------------------------- |
| Opción múltiple   | Identificador único de opción.                                      |
| Número escrito    | Arreglo de cadenas, una por campo. División usa cociente y residuo. |
| Fracción escrita  | Cadena numerador/denominador dentro del arreglo de campos.          |
| Verdadero o falso | Booleano.                                                           |
| Ordenamiento      | Identificadores distintos, en el orden solicitado.                  |
| Selección visual  | Índices distintos de partes iguales, en cualquier orden.            |

En los campos escritos se eliminan solo espacios exteriores y espacios junto a la diagonal de fracción. Se aceptan hasta 12 dígitos por componente. Los naturales no llevan separadores. Para pesos o decimales, punto o coma indican la parte decimal y se permiten hasta dos cifras decimales. No se admiten agrupadores de miles, símbolos monetarios, exponentes, negativos, números mixtos ni expresiones como `2+3`. El formato admite cero como valor, pero nunca convierte una entrada vacía en cero. Las fracciones equivalentes se aceptan salvo que falte una condición de formato, como ser irreducible o utilizar numerador y denominador distintos de los del enunciado.

## Cómo añadir una actividad o materia

1. Comprueba el objetivo y el PDA de su grado en la matriz curricular y vincula el identificador estable.
2. Define `id`, `version`, título, objetivo y una función `build` para construir enunciado, operandos, respuesta, pistas y solución desde `GenerationContext`.
3. Para Matemáticas de cuarto, registra la actividad y su mundo en `src/catalog/pilots/index.ts`. Prueba las cinco dificultades, la reproducción y al menos 1,000 semillas con un oráculo independiente. Confirma que haya diversidad suficiente para una evaluación de diez.
4. Para otra materia, define otro catálogo de objetivos y actividades. Conserva la clave, la fuente de azar y el ciclo. Reutiliza modalidades compatibles, como opción múltiple y verdadero o falso. Si hace falta otra representación, extiende el discriminante de respuesta y añade su evaluador, presentación accesible y pruebas antes de registrarla.

La fase 03 conecta los pilotos con [perfiles, sesiones guardadas y recompensas](LOCAL_PROGRESS.md). La evaluación definitiva de dominio, la adaptación y el cronometraje quedan para fases posteriores.

## Añadir una lección de aritmética

1. Elegir la unidad, el propósito pedagógico, la clave PDA y los prerrequisitos en `src/catalog/lessons/`. Añadir un ID de lección y versión estables. Registrar la fuente y la interpretación de límites en [currículo](CURRICULUM.md).
2. Construir los casos con `context.random` y la configuración de los cinco niveles. Usar las utilidades de `domain/math/` para cálculos exactos y validar la respuesta en el motor. La versión de cada generador publicado debe conservar su resultado para una semilla; ante un cambio incompatible, incorporar una nueva versión de forma expresa y conservar la reproducción o gestionar la incompatibilidad.
3. Mantener al menos diez preguntas distintas por nivel. Añadir pistas graduales y una explicación calculada con los mismos operandos. Probablemente baste una modalidad existente. `procedure` comprueba campos intermedios y finales, `line` índices válidos de marcas y `match` una correspondencia uno a uno. Todos se operan con teclado o tacto.
4. Añadir un oráculo independiente, límites y casos extremos. Probar la ruta de práctica y su recuperación si cambia un contrato. El registro compartido sirve para navegación y respaldo; las actividades referenciadas por un historial deben seguir accesibles.

En fase 04, la procedencia de los casos permanece en `Question.operands`. La huella puede usar operandos canónicos distintos de los presentados. Las tablas usan los factores ordenados para que, por ejemplo, 3 × 5 y 5 × 3 compartan evidencia cuando aparecen en variantes de esa lección.

## Exactitud en las matemáticas complementarias

Las fracciones conservan `bigint` y la validación de formato exacto. Las equivalencias de una misma fracción comparten huella dentro de la lección, aunque cambie la escritura. El carrito acepta dos cantidades decimales y un conjunto de identificadores de productos. Se comprueban el subtotal, el cambio y la lista sin cálculos de punto flotante. Los modelos de centésimos y círculos reparten áreas iguales y pueden representarse con marcas visibles y controles táctiles.

La geometría verifica intersecciones y paralelismo en retícula mediante productos cruzados, ángulos rectos mediante producto escalar y simetría por reflexión de puntos. El algoritmo de redes propaga orientaciones ortogonales entre caras vecinas y exige seis normales distintas. El perímetro en cuadrícula cuenta lados que tocan el exterior. Las equivalencias horarias usan minutos o segundos enteros y el calendario tiene reglas gregorianas explícitas. El ángulo de la manecilla de horas crece medio grado por minuto; los grados de SVG solo se usan para dibujar. La moda se obtiene comparando frecuencias, con selección múltiple en caso de empate.

Las misiones se generan en paquetes coherentes de cinco etapas. Para ampliar el catálogo, agrega un ID y versión estables, una prueba por configuración con oráculo independiente, y conserva los resultados de las versiones previamente guardadas.
