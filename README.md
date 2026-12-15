# AprendiQuest

<img src="src/ui/compass.svg" alt="Brújula de AprendiQuest" width="56">

**Matemáticas de cuarto de primaria en español de México.** Questy acompaña a estudiantes que necesitan practicar a su ritmo y a familias que desean conocer su progreso con ejemplos concretos. La aventura está pensada para el uso doméstico supervisado.

[**Abrir AprendiQuest en GitHub Pages**](https://yori7v7.github.io/aprendiquest/) · [Integración y despliegue](https://github.com/yori7v7/aprendiquest/actions/workflows/pages.yml)

![Inicio de AprendiQuest en escritorio con Questy y acceso a los mundos](docs/capturas/inicio.webp)

## Qué ofrece

- **12 mundos, 29 unidades, 159 lecciones y 179 actividades**, con 169 objetivos educativos y 13 modalidades de respuesta. Hay explicaciones visuales, práctica guiada, evaluaciones independientes, una biblioteca de ayuda y misiones integradoras.
- **Práctica que se ajusta al progreso.** El diagnóstico es opcional. El motor ofrece dificultad por objetivo, recomendaciones explicables y repaso espaciado a partir de evidencias de aprendizaje.
- **Perfiles locales y acompañamiento.** El panel muestra práctica, precisión, cobertura y dominio por separado. Las recompensas y accesorios de Questy acompañan la práctica. Los respaldos permiten trasladar perfiles entre orígenes o navegadores.

## Capturas

Las capturas proceden de recorridos automatizados en Chromium. Los perfiles y resultados mostrados son sintéticos.

<p>
  <img src="docs/capturas/diagnostico.webp" alt="Diagnóstico en móvil con una pregunta de división" width="225">
  <img src="docs/capturas/fracciones.webp" alt="Ejercicio interactivo para colorear fracciones en móvil" width="225">
</p>

![Panel de acompañamiento en escritorio con indicadores de un perfil sintético](docs/capturas/acompanamiento.webp)

## Cómo funciona

| Capa                   | Responsabilidad                                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/domain/`          | Generación reproducible por semillas, evaluación, adaptación y reglas de progreso en TypeScript estricto. Usa enteros, centavos y fracciones exactas con `bigint`. |
| `src/catalog/`         | Lecciones, objetivos, prerrequisitos y generadores por área. Los identificadores estables permiten recuperar sesiones anteriores.                                  |
| `src/app/` y `src/ui/` | React, vistas responsivas, navegación por fragmentos, Questy y componentes interactivos. Nunito y los recursos esenciales se sirven localmente.                    |
| `src/infra/`           | IndexedDB v2 mediante Dexie, operaciones transaccionales y respaldos v1/v2.                                                                                        |
| `e2e/` y `docs/`       | Recorridos Playwright, arquitectura, currículo, pedagogía y resultados de auditoría.                                                                               |

Vite compila el sitio estático bajo `/aprendiquest/`. GitHub Actions verifica el código y publica el contenido de `dist/` en GitHub Pages.

## Calidad y rendimiento

La auditoría local aprobó **451 pruebas automatizadas** y comprobó **169,000 casos matemáticos**. La suite incluyó Vitest y Playwright en Chromium, Firefox y WebKit. La carga diferida redujo el JavaScript inicial de **532,513 a 402,640 bytes** (**24.4 %**). El informe detalla el método de medición y los pendientes manuales. [Auditoría final](docs/FINAL_AUDIT.md)

## Ejecutar en local

Desde PowerShell, con Node.js 24.24.0:

```powershell
npm.cmd ci
npm.cmd run dev
```

Abre [http://127.0.0.1:5173/aprendiquest/](http://127.0.0.1:5173/aprendiquest/). Para compilar, usa `npm.cmd run build`. Para preparar y ejecutar la regresión completa en los tres navegadores, consulta la [guía de pruebas](docs/TESTING.md).

## Privacidad, currículo y alcance

El progreso reside en el navegador. Borrar sus datos puede eliminarlo y el progreso de localhost no aparece en GitHub Pages automáticamente. Usa los respaldos para trasladarlo y mantenlos privados. Cualquier persona con acceso al navegador puede inspeccionar el contenido y modificar el almacenamiento local.

El catálogo documenta su correspondencia con el Programa Sintético de la Fase 4 de la SEP. Esa correspondencia es una referencia de diseño curricular. La revisión docente, las pruebas con estudiantes y la evaluación manual integral de accesibilidad siguen pendientes. [Matriz curricular](docs/CURRICULUM.md) · [Fundamento pedagógico](docs/PEDAGOGY.md)

El catálogo admite nuevos grados y materias como posibles ampliaciones. El alcance actual se limita a cuarto de primaria y uso doméstico supervisado. [Arquitectura](docs/ARCHITECTURE.md) · [Estado del proyecto](docs/PROJECT_STATUS.md)

Creado por Diego Yorel Castelán Silva

© 2026 AprendiQuest. Las licencias de dependencias y de Nunito se incluyen en la compilación.
