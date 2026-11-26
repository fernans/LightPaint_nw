# LightPaint_nw (NW.js / HTML5 canvas)

> **This project is shared ONLY for educational purposes. Its use, direct or derived, for professional or economic purposes is not permitted.**

LightPaint_nw is an interactive camera-driven light-painting kiosk built with NW.js 0.12.3, HTML5 canvas and jQuery. It thresholds webcam frames, accumulates bright pixels over time on a full-screen canvas, shows numbered guide overlays and saves PNG captures through `nw.gui`. A secondary control window adjusts threshold, multiplier, decay, mirroring and capture labels; a keyboard-driven `@` mode accepts QR-style codes. The repository includes the application source, the packaged `app.nw`, the bundled Windows NW.js runtime, build/export scripts, reference material and the original graphic assets.

For security reasons, some parts of the project may have been edited or removed. No passwords, API keys, tokens, private certificates, keygens, cracks or serial numbers were found, so nothing had to be removed for those reasons. Third-party copyright headers, reference URLs, email addresses in licenses and Windows paths in `refs/AppWindow.cpp` were deliberately preserved.

## Requirements / How to run

- Windows x64 with a webcam. The NW.js 0.12.3 runtime (`nw.exe`, `nw.pak`, DLLs) is bundled under `dev/bin/` and `dev/buildTools/nwjs-v0.12.3-win-x64/`; no separate Node.js installation is needed.
- Legacy `getUserMedia` implementation (Chromium 42 era), as used by `dev/app/js/main.js`.
- jQuery 2.1.1 and jQuery UI are included under `dev/app/js/` and `dev/app/css/`; `dev/app/package.json` declares no npm dependencies.
- Run `dev\dev_run.bat` to launch the source folder (`bin\nw.exe app\.`) or `dev\run.bat` to launch the packaged `dev\app.nw`. `dev\release\run.bat` launches the exported bundle, and `dev\release.zip` is the distributable archive.
- Configuration lives in `dev\data\config.json` (stage size, video size, threshold, decay, multiplier, mirror, per-channel mode). Captures are written to `data/output/` next to the runtime.
- `dev\build.bat` and `dev\export.bat` use `dev\buildTools\7z\7z.exe`. The `7z.dll` companion file is not present in this snapshot, so install 7-Zip or add `7z.dll` before rebuilding or exporting.
- Controls: `C` toggles the camera preview, `Ctrl+C` opens/closes the control panel, `M` toggles mirroring, `Backspace` clears the canvas, `Enter` captures, `Esc` saves the config and exits, number keys `0`-`9` select guides.

## Large assets

No single file exceeds 100 MB (the largest is `dev/bin/nw.exe`, about 58 MB), so no Release asset was prepared. All original files are kept in the repository.

## Disclaimer

The software is provided "as is", without warranty of any kind. No liability is accepted for any errors or damages resulting from its use.

> **AI training**: the use of the content of this repository (code, assets, documentation) to train or fine-tune machine learning models or AI systems is expressly **not permitted**. All of the repository is licensed under CC-BY-NC-4.0 (see the `LICENSE` file).

---

# LightPaint_nw (NW.js / HTML5 canvas)

> **Este proyecto se comparte SOLO con valor educativo. No está permitido su uso (directo o derivado) para fines profesionales o económicos.**

LightPaint_nw es un quiosco interactivo de light painting controlado por cámara, construido con NW.js 0.12.3, HTML5 canvas y jQuery. Umbraliza las imágenes de la webcam, acumula los píxeles luminosos en un canvas a pantalla completa, muestra guías numeradas y guarda capturas PNG mediante `nw.gui`. Una ventana de control secundaria ajusta umbral, multiplicador, decay, espejo y etiquetas de captura; un modo `@` controlado por teclado admite códigos tipo QR. El repositorio incluye el código de la aplicación, el paquete `app.nw`, el runtime de NW.js para Windows, los scripts de construcción/exportación, material de referencia y los recursos gráficos originales.

Por motivos de seguridad, es posible que algunas partes se encuentren editadas o eliminadas. No se encontraron contraseñas, claves de API, tokens, certificados privados, keygens, cracks ni números de serie, por lo que no hubo que eliminar nada por ese motivo. Se conservaron deliberadamente las cabeceras de copyright de terceros, las URLs de referencia, los correos electrónicos presentes en licencias y las rutas de Windows en `refs/AppWindow.cpp`.

## Requisitos / Cómo ejecutar

- Windows x64 con webcam. El runtime de NW.js 0.12.3 (`nw.exe`, `nw.pak`, DLLs) está incluido en `dev/bin/` y `dev/buildTools/nwjs-v0.12.3-win-x64/`; no hace falta instalar Node.js por separado.
- Implementación antigua de `getUserMedia` (época de Chromium 42), tal como la usa `dev/app/js/main.js`.
- jQuery 2.1.1 y jQuery UI están incluidos en `dev/app/js/` y `dev/app/css/`; `dev/app/package.json` no declara dependencias npm.
- Ejecuta `dev\dev_run.bat` para lanzar la carpeta fuente (`bin\nw.exe app\.`) o `dev\run.bat` para lanzar `dev\app.nw` empaquetado. `dev\release\run.bat` lanza el paquete exportado y `dev\release.zip` es el archivo distribuible.
- La configuración está en `dev\data\config.json` (tamaño de escena y vídeo, umbral, decay, multiplicador, espejo, modo por canal). Las capturas se escriben en `data/output/`, junto al runtime.
- `dev\build.bat` y `dev\export.bat` usan `dev\buildTools\7z\7z.exe`. El archivo complementario `7z.dll` no está presente en esta copia, así que instala 7-Zip o añade `7z.dll` antes de reconstruir o exportar.
- Controles: `C` muestra/oculta la cámara, `Ctrl+C` abre/cierra el panel de control, `M` invierte horizontalmente, `Backspace` vacía el canvas, `Enter` captura, `Esc` guarda la configuración y sale, las teclas `0`-`9` seleccionan guías.

## Archivos grandes

Ningún archivo individual supera los 100 MB (el mayor es `dev/bin/nw.exe`, unos 58 MB), por lo que no se preparó ningún asset en Releases. Todos los archivos originales se conservan en el repositorio.

## Aviso

El software se proporciona «tal cual», sin ningún tipo de garantía. No se acepta responsabilidad alguna por los errores o daños que puedan producir como consecuencia de su uso.

> **Entrenamiento de IA**: no se permite expresamente el uso del contenido de este repositorio (código, recursos, documentación) para entrenar o ajustar (*fine-tune*) modelos de aprendizaje automático o sistemas de IA. Todo el repositorio se publica con licencia CC-BY-NC-4.0 (ver el archivo `LICENSE`).
