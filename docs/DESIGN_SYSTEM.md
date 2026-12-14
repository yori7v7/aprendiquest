# Sistema visual

## Identidad

La brújula de AprendiQuest combina aguja dorada, contorno violeta y acento turquesa. El mismo SVG sirve de isotipo y favicon. El nombre en Nunito forma el logotipo junto a la brújula. Nunito variable se carga desde el sitio y el texto usa español de México.

Questy es un zorro explorador con pañuelo turquesa y mochila violeta. `src/ui/Questy.tsx` reutiliza el cuerpo y cambia postura, ojos, boca y accesorios para bienvenida, neutral, pensando, explicando, celebrando, animando y descansando. Cada pose tiene una descripción accesible. Las animaciones de entrada y saludo son breves y se detienen solas. El gesto de ánimo se muestra en la ruta desconocida como ejemplo de acompañamiento. El juego futuro decidirá cuándo mostrarlo después de un error.

`Scenery.tsx` y `landmarks.tsx` dibujan la portada y los doce mundos en SVG original. El color y un objeto fácil de reconocer distinguen cada destino, junto con su nombre e icono Lucide. Las escenas son decorativas porque las tarjetas y los detalles describen cada mundo en texto.

## Tokens

| Uso                 | Tokens principales                                                             |
| ------------------- | ------------------------------------------------------------------------------ |
| Texto y superficies | `--ink`, `--muted`, `--paper`, `--canvas`, `--soft`, `--line`                  |
| Marca y acción      | `--primary` violeta #7132DC, `--link`, `--primary-pressed`, `--focus`          |
| Ilustración         | `--aqua`, `--gold`, `--fox`, `--sky`, `--pink` y paletas por mundo             |
| Disponibilidad      | `--pending` y `--pending-bg`, `--success` y `--success-bg`, con texto e iconos |
| Dimensiones         | `--gap`, `--pad`, `--small`, `--body`, `--heading`, `--touch` de 44 px         |
| Forma y profundidad | `--radius`, `--round`, `--control`, `--stroke`, `--lift`, `--button`           |
| Movimiento          | `--fast` 160 ms y `--enter` 330 ms para transiciones y entradas                |

`style.css` define bases y superficies compartidas. `adventure.css` organiza portada, tarjetas, recorrido y detalles. Los componentes tipados incluyen acciones con variantes, paneles, encabezados, contenedor, diálogo nativo, estado, tarjeta de mundo y estado vacío. La dificultad, el avance de la sesión y la experiencia del perfil muestran datos reales. La incorporación y la tienda reutilizan tarjetas, foco visible y la identidad de Questy.

## Adaptación y acceso

La barra inferior deja espacio a un área de contenido desplazable por debajo de 60 rem. Usa el alto dinámico y áreas seguras cuando el navegador las informa. A partir de 60 rem la misma navegación pasa a la cabecera. Se mantiene el orden del recorrido en el documento y se ofrece la lista como alternativa a la composición ilustrada.

El enlace activo emplea fondo, subrayado y `aria-current`. Hay un atajo de teclado al contenido, foco programático al navegar y cierre del diálogo por botón o Escape con retorno de foco. El objetivo es WCAG 2.2 AA. La preferencia del dispositivo y el ajuste de sesión pueden reducir movimiento. La configuración también amplía el texto durante la sesión. Las vistas no incluyen sonido.

Mantener contraste, foco visible y alternativas táctiles y por teclado si se agregan controles. Validar con lectores de pantalla y equipos físicos antes de considerar una auditoría integral.

## Matemáticas complementarias

Las vistas de instrumentos reutilizan el color, los radios, la tipografía y la navegación de práctica. Sectores, casillas y barras combinan números, leyendas, selección, tramado y etiquetas para distinguir sus estados. Se puede ajustar el reloj escribiendo, construir una figura seleccionando un punto, elegir elementos del prisma, cambiar dimensiones con deslizadores y abrir tablas con la información de gráficas. Todas las selecciones tienen controles nativos para teclado y tacto. Cada gráfica de barras comienza en cero y apunta a una alternativa tabular. Los prismas usan vistas esquemáticas ligeras en SVG. La biblioteca enlaza conceptos y ejemplos con secciones que se pueden abrir sin modificar el ejercicio activo.
