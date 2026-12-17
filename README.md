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

## Red Bull RB22 in the current hero

The hero uses the supplied **2026 Redbull RB22** model by [Dave Love SketchFab](https://sketchfab.com/Tyler_Dave), released under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). [Source model](https://sketchfab.com/3d-models/2026-redbull-rb22-0a3d24a58e0549d591a5a48c22eec383). For the site, the mesh was compressed and textures resized; the original livery is preserved. See assets/RB22-LICENSE.txt. The older ILM-63 model remains in source history and can be rebuilt separately.

    npx --no-install esbuild rb22.source.js --bundle --minify --format=iife --target=es2020 --outfile=assets/rb22-view.js
