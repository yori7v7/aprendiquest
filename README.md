# AprendiQuest

Cada día, una nueva aventura por aprender.

Plataforma educativa estática en español de México. La fase 00 incluye una portada y una vista previa de cinco metas de Matemáticas de cuarto de primaria. Todavía no hay lecciones jugables ni perfiles.

## Inicio en PowerShell

Desde la raíz con Node 22.17.1 y npm 11.21.3 verificados, ejecuta lo siguiente. Omite la instalación si ya está al día.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abre [AprendiQuest local](http://127.0.0.1:5173/aprendiquest/). El puerto es fijo. Para generar el sitio usa `npm.cmd run build`. Sirve `dist/` con `npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort` y abre [la vista de producción](http://127.0.0.1:4173/aprendiquest/). El servidor de vista previa debe estar detenido antes de las E2E.

## Guías

- [Estado y verificaciones](docs/PROJECT_STATUS.md), [alcance](docs/PROJECT_SPEC.md) y [fases](docs/ROADMAP.md).
- [Arquitectura](docs/ARCHITECTURE.md), [pruebas](docs/TESTING.md) e [instrucciones permanentes](AGENTS.md).
- [Currículo](docs/CURRICULUM.md), [pedagogía](docs/PEDAGOGY.md) y [diseño](docs/DESIGN_SYSTEM.md).

Sin publicación. La compilación incluye avisos de licencia en `licenses.txt` y `Nunito-LICENSE.txt`.

Creado por Diego Yorel Castellán Silva

© 2026 AprendiQuest
