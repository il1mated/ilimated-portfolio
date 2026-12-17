# Ilimated

Личный сайт Алексея: проекты, стек и ссылки для связи. Статические HTML, CSS и JavaScript, без сервера приложений, API-ключей и сборки.

Для локального просмотра откройте index.html. Для Vercel выберите пресет Other; команды установки и сборки не нужны. Файлы сайта находятся в корне репозитория.

## Rebuild the optional 3D layer

The checked-in browser bundle means Vercel does not need a build command. To regenerate it after editing race.source.js:

    npm install --no-save --no-package-lock three@0.183.2 esbuild@0.25.12
    npx --no-install esbuild race.source.js --bundle --minify --format=iife --target=es2020 --outfile=assets/race.js
