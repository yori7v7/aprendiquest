# AprendiQuest

Cada día, una nueva aventura por aprender.

Plataforma educativa estática en español de México. Questy te acompaña a conocer doce mundos de Matemáticas de cuarto de primaria. Explora 159 lecciones con explicaciones, práctica guiada y evaluación independiente. Práctica también incluye actividades rápidas y una biblioteca de ayuda por mundo. Crea un perfil para conservar el avance de cada sesión, las recompensas y tus accesorios en este dispositivo. La práctica sin perfil sigue siendo temporal.

## Inicio en PowerShell

Desde la raíz con Node 22.17.1 y npm 11.21.3 verificados, ejecuta lo siguiente. Omite la instalación si ya está al día.

```powershell
npm.cmd ci
npm.cmd run dev
```

Abre [AprendiQuest local](http://127.0.0.1:5173/aprendiquest/). Para generar el sitio usa `npm.cmd run build`. Sirve `dist/` con `npm.cmd run preview -- --host 127.0.0.1 --port 4173 --strictPort` y abre [la vista de producción](http://127.0.0.1:4173/aprendiquest/). Deja el puerto 4173 libre antes de las E2E.

## Guías

- [Estado y verificaciones](docs/PROJECT_STATUS.md), [alcance](docs/PROJECT_SPEC.md) y [fases](docs/ROADMAP.md).
- [Arquitectura](docs/ARCHITECTURE.md), [pruebas](docs/TESTING.md) e [instrucciones permanentes](AGENTS.md).
- [Motor educativo](docs/EDUCATION_ENGINE.md) y [formato de las respuestas](docs/EDUCATION_ENGINE.md#modalidades-y-formatos).
- [Currículo](docs/CURRICULUM.md), [pedagogía](docs/PEDAGOGY.md) y [diseño](docs/DESIGN_SYSTEM.md).

La compilación incluye avisos de licencia en `licenses.txt` y `Nunito-LICENSE.txt`.

Creado por Diego Yorel Castelán Silva

© 2026 AprendiQuest
