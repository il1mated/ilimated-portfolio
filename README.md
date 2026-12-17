# Ilimated

Личный сайт Алексея: проекты, стек и ссылки для связи. Статические HTML, CSS и JavaScript, без сервера приложений, API-ключей и сборки.

Для локального просмотра откройте index.html. Для Vercel выберите пресет Other; команды установки и сборки не нужны. Файлы сайта находятся в корне репозитория.

## Rebuild the optional 3D layer

The checked-in browser bundle means Vercel does not need a build command. To regenerate it after editing race.source.js:

    npm install --no-save --no-package-lock three@0.183.2 esbuild@0.25.12
    npx --no-install esbuild race.source.js --bundle --minify --format=iife --target=es2020 --outfile=assets/race.js

## ILM-63 3D model

The editable Sculta source is ilm63.sculta. The static site loads its multi-part GLB export (meters, Y-up) and uses a local WebP as a fallback. To re-export the model:

    npx -y sculta-3d@0.4.7 eval --strict --scene --out assets/ilm63.glb ilm63.sculta
