# Verificación

En la raíz con PowerShell, tras instalar con `npm.cmd ci`, preparar los [navegadores locales de Playwright](https://playwright.dev/docs/browsers) una vez por versión.

```powershell
.\node_modules\.bin\playwright.cmd install chromium firefox webkit
npm.cmd run format:check
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
npm.cmd run test:e2e
```

`npm.cmd run format` aplica Prettier. El build repite tipos y regenera `dist/`. E2E necesita una compilación reciente y el puerto 4173 libre. Inicia y detiene su propio servidor de vista previa bajo `/aprendiquest/`.

## Cobertura actual

- Vitest conserva las pruebas de grados, evidencia independiente y referencias de muestra. Comprueba también claves curriculares por mundo, integraciones propias, rutas, las siete poses, estados y el componente de progreso. La trazabilidad automatizada no sustituye una revisión de la redacción curricular.
- Playwright ejecuta 27 casos por motor. Verifica recursos locales, idioma, créditos, foco, teclado, tacto, diálogo, rutas y recargas, historial, recuperación, doce detalles y disponibilidad real. Se sustituyó el selector de «Ver temas» de la portada anterior por el diálogo «¿Cómo funciona?», que conserva los cinco objetivos de muestra. WebKit puede omitir enlaces en el orden predeterminado de Tab. La prueba verifica Tab hacia la ayuda y Enter sobre el enlace enfocado.
- Axe cubre diez combinaciones de vista y ruta, más el diálogo abierto, con etiquetas A y AA hasta WCAG 2.2. La matriz responsive conserva los once anchos de fase 00 y agrega 844 × 390 horizontal. Verifica desbordamiento, separación de texto e ilustración, tamaño táctil, acceso al final de la lista y del contenido y movimiento reducido.
- Capturas de la compilación en Chromium en `test-results/fase-01/<ancho>x<alto>/<vista>.png`. La entrega incluye una galería local en `test-results/fase-01/index.html`. Para consultar una corrida posterior, abre su carpeta de capturas en el Explorador de Windows. En móvil y tableta las capturas muestran la ventana y la barra inferior. En escritorio se captura la página completa. Playwright reemplaza la carpeta de resultados en cada corrida. Quedan pendientes lectores de pantalla y pruebas en equipos físicos.

## Cobertura al crecer

1. Por actividad, miles de semillas con oráculo independiente, límites, reproducibilidad y reducción a caso mínimo. Verificar fracciones equivalentes, centavos, precisión y para divisor positivo la identidad dividendo = divisor × cociente + residuo con residuo entre cero y divisor excluido. Detectar ambigüedad, opciones equivalentes y sesgo de posición.
2. Probar dominio sin pistas, diagnósticos, repaso con reloj controlado y recompensas idempotentes ante doble envío. Integrar perfiles, aislamiento, recargas, transacciones, migración, importación corrupta y eliminación.
3. Ampliar rutas y alternativas accesibles, pruebas manuales con tecnologías de asistencia y dispositivos. Para PWA probar instalación, sesión interrumpida, actualización y arranque offline. En publicación validar HTTPS, base y recarga profunda.

Registrar siempre resultados por estado y bloqueos concretos en [PROJECT_STATUS.md](PROJECT_STATUS.md).
