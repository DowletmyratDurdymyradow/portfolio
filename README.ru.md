# Dowletmyrat Durdymyradow

Портфолио на русском, английском и туркменском. Выбор языка сохраняется в браузере. [Открыть на Firebase Hosting](https://dowletmyrat.web.app/)

- На главной удержи кнопку на шлеме, чтобы открыть скрытую сцену. Кнопка «Шоурил» показывает все разделы за 24 секунды. Звук включается вручную.
- В SERRA пройди десять ворот. Управляй мышью, стрелками или кнопками на экране.
- В Baraka покрути глобус и запусти симуляцию доставки.
- В TÄZETECH собери обложку и скачай PNG 1080 × 1920.

## Запуск и сборка

```powershell
npm ci
npm run build
npm start
```

[Локальная версия](http://127.0.0.1:5173/)

Сборка создаёт каталог `dist/` для хостинга и автономный [Portfolio.html](Portfolio.html) для просмотра без сервера. Тесты выполняются в Chrome командой `npm test`.

Русский текст находится в `index.html` и `src/main.js`, английский в `src/main.js`, туркменский в `src/turkmen.js`. Описания и подписи к кадрам проектов находятся в `src/gallery.js`. Происхождение графики указано в [ARTWORK.md](ARTWORK.md).

## Firebase Hosting

Локальная конфигурация публикует файлы из `dist/` в проект `dowletmyrat`. Для обновления собери сайт и запусти публикацию с аккаунта проекта.

```powershell
npm run build
npx -y firebase-tools@latest deploy --only hosting --project dowletmyrat
```
