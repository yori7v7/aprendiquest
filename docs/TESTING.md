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

- Vitest verifica los seis grados, evidencia de primer intento y referencias del catálogo de muestra. Los rangos de página no prueban por sí solos la correspondencia semántica con el PDA.
- Playwright ejecuta 14 casos por motor. Uno comprueba arranque, recarga, recursos locales, idioma, crédito, teclado y foco. Otro ejecuta axe en la portada y el diálogo con etiquetas A y AA hasta WCAG 2.2. Doce verifican ancho de página, separación del título y arte, tamaño de la acción y apertura y cierre del diálogo con movimiento reducido.
- Anchos de 320, 360, 375, 390, 412, 430, 768, 1024, 1280, 1440 y 1920 px, más 844 × 390 horizontal. Capturas de página completa en `test-results/start-vista-<ancho>x<alto>-<motor>/home.png`, regeneradas en cada ejecución. Las dimensiones emuladas no equivalen a pruebas en hardware físico. Revisar también zoom, lectores de pantalla y uso con una mano.

## Cobertura al crecer

1. Por actividad, miles de semillas con oráculo independiente, límites, reproducibilidad y reducción a caso mínimo. Verificar fracciones equivalentes, centavos, precisión y para divisor positivo la identidad dividendo = divisor × cociente + residuo con residuo entre cero y divisor excluido. Detectar ambigüedad, opciones equivalentes y sesgo de posición.
2. Probar dominio sin pistas, diagnósticos, repaso con reloj controlado y recompensas idempotentes ante doble envío. Integrar perfiles, aislamiento, recargas, transacciones, migración, importación corrupta y eliminación.
3. Ampliar rutas y alternativas accesibles, pruebas manuales con tecnologías de asistencia y dispositivos. Para PWA probar instalación, sesión interrumpida, actualización y arranque offline. En publicación validar HTTPS, base y recarga profunda.

Registrar siempre resultados por estado y bloqueos concretos en [PROJECT_STATUS.md](PROJECT_STATUS.md).
