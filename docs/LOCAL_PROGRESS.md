# Progreso local y recompensas

## Datos y versiones

La base IndexedDB `aprendiquest-local` usa Dexie 4.4.7. La versión 1 de referencia admite perfiles planos con alias, avatar y preferencias. La migración los envuelve en la versión 2 y agrega los valores de accesibilidad que faltan. Un registro incompatible detiene la migración y conserva la base anterior.

| Parte del perfil v2 | Contenido                                                                                                                               |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Identidad           | ID local, alias, avatar, preferencias, revisión e identidad de la última restauración.                                                  |
| Sesiones            | Actividad, mundo, estado activo, terminado o abandonado, modalidad, preguntas completas, claves versionadas y posición.                 |
| Respuestas          | Presentación, revisión, envío, fecha, resultado, forma escrita y pistas.                                                                |
| Registro            | Acciones aceptadas y eventos únicos de XP, monedas, estrellas, logros y compras.                                                        |
| Resumen             | Días locales y accesorio equipado. Objetivos, avance, niveles, saldos e inventario se derivan de registros que tienen una única fuente. |

Cada perfil ocupa un registro. Al confirmar una acción, una transacción `rw` lee su estado vigente, valida el evento, aplica el cambio y escribe el perfil resultante. IndexedDB serializa las transacciones de escritura entre pestañas para el mismo almacén. Las revisiones de la sesión protegen el ejercicio confirmado. Las revisiones de perfil protegen edición, eliminación y sustitución. Una nueva identidad interna invalida comandos pendientes de una versión reemplazada, aunque coincida el ID de la sesión. Los ajustes de accesibilidad se combinan por campo en transacción. Los saldos se calculan con enteros a partir del registro y una compra exige saldo suficiente al confirmar.

Las sesiones conservan preguntas congeladas, incluidos semilla y versión, con `bigint` mediante clonación estructurada. No se vuelve a generar la cola al continuar. La aplicación verifica la estructura conocida. Si una versión futura cambia el formato de la sesión de forma incompatible, deberá migrarlo o bloquear solo su continuación con aviso y conservar su historial. El texto aún sin enviar pertenece a la vista. Se puede abandonar una sesión con confirmación y se conservan los intentos y recompensas confirmados.

La interfaz observa los cambios confirmados con `liveQuery`. La selección del perfil se mantiene por pestaña y hay una selección predeterminada para volver al sitio. Solo el identificador de selección se guarda en Web Storage. La aplicación puede seguir en modo invitado con ejercicios temporales cuando el almacenamiento falla. No reemplaza ni borra automáticamente perfiles ante errores de cuota, corrupción o incompatibilidad.

## Reglas de recompensas v1

| Evidencia                                                    | Recompensa                     |
| ------------------------------------------------------------ | ------------------------------ |
| Primer acierto sin pistas                                    | 10 XP                          |
| Primer acierto con pistas                                    | 6 XP                           |
| Acierto después de un error                                  | 4 XP                           |
| Sesión terminada con al menos un acierto                     | 20 XP y 5 monedas              |
| Evaluación independiente de diez con al menos nueve aciertos | 50 XP y 10 monedas adicionales |
| Error, ver una respuesta o abrir una vista                   | Sin recompensa ni sanción      |

Dos sesiones por actividad y día pueden generar recompensas. La primera respuesta correcta reserva el cupo, incluso si luego se abandona la sesión. Se limita a 250 XP y 50 monedas ganadas por perfil y día; el último importe puede reducirse al remanente. Una huella de ejercicio solo genera XP una vez por día. El registro impide comprar dos veces un accesorio. El total de monedas gastadas nunca supera las ganadas.

Una sesión válida dentro del cupo concede tres estrellas si todos los ejercicios se resolvieron al primer intento y sin pistas, dos si al menos la mitad cumple esa condición y una en los demás casos con al menos un acierto. Los niveles usan los siete umbrales de XP solicitados. Hay nueve logros únicos y ocho accesorios cosméticos. La tienda no afecta ejercicios, ayudas ni acceso. Una respuesta válida registra práctica en su fecha local, aunque sea incorrecta. Si la fecha retrocede, se reutiliza el último día de práctica registrado. Cambiar el reloj hacia el futuro puede adelantar los días disponibles. No hay pérdida por ausencias.

## Respaldos v1

Se exporta un JSON local de hasta 8 MiB con versión de formato y reglas, perfil y registro de acciones. El formato exacto usa etiquetas como `{"$aqBigInt":"123"}` y comprueba el contenido antes de reconstruir el entero. Los racionales nunca pasan por punto flotante.

La importación valida tamaño, claves, tipos, IDs, fechas, versiones y relaciones. Comprueba las preguntas con el generador disponible, reproduce el historial y recalcula saldo, inventario, recompensas y sesión. Las entradas redundantes o imposibles se rechazan. Restaurar sobre un perfil existente requiere confirmación y su revisión debe coincidir al escribir. La sesión local con preguntas congeladas puede seguir aun si cambia el generador compatible. Un respaldo con generador u otro formato que no se pueda verificar se rechaza y conserva intactos los perfiles activos. Guarda el archivo original para cuando exista compatibilidad.

El archivo sin cifrar contiene el alias y el progreso. Si el navegador elimina su almacenamiento, se necesitará un respaldo para recuperar el perfil. La validación estructural no autentica a quien creó un respaldo. Una aplicación estática tampoco puede impedir cambios deliberados con las herramientas del navegador.

## Compatibilidad de la fase 04

Se conservaron IndexedDB v2, respaldo v1, generadores de los pilotos y formato de historial. Las preguntas nuevas añaden campos opcionales y modalidades validadas. El registro compartido recupera tanto los datos previos como las lecciones; la prueba de respaldo mixto reproduce semilla, pregunta, intento y recompensa. Las tablas del 1 al 10 y su modo combinado usan la misma cuota diaria de actividad y la misma huella para factores conmutados. El balance y las recompensas siguen derivándose de los eventos confirmados.

La fase 05 conserva IndexedDB v2 y respaldo v1. Se amplió a cien el máximo de partes que puede contener una respuesta serializada para las cuadrículas de centésimos. Los validadores de cada actividad comprueban tipo, rango y relación con el ejercicio reproducido. Se probaron respaldos mixtos con una sesión previa y fracciones, compras, redes, medidas, reloj, datos y misiones. La sesión del invitado permanece en memoria y la del perfil guarda cada etapa confirmada con sus recompensas.

## Compatibilidad de la fase 06

IndexedDB sigue en v2. El registro de un perfil puede contener un diagnóstico y sus respuestas confirmadas, un interés de exploración y fechas de aplazamiento. El repaso conserva propósito, dificultad, semilla y revisión de la sesión. Las evidencias y el dominio se calculan a partir de los intentos, con independencia de los saldos.

El respaldo conserva v1 para historiales anteriores y usa v2 cuando incluye acciones adaptativas. El lector reconstruye ambas versiones. La validación del historial y las transacciones conservan perfiles, recompensas y respuestas confirmadas al recuperar una sesión o reemplazar un perfil. [Reglas adaptativas](ADAPTIVE_LEARNING.md)
