# КТ №4 — REST API блога с авторизацией

Проект расширяет КТ №3 со Swagger. Стек — Express 4, Prisma 6, SQLite, Joi, bcrypt, JWT, Jest и Supertest.

## Запуск в Windows PowerShell

Откройте PowerShell в распакованной папке проекта. Используйте Node.js 22 или 24.

```powershell
npm ci
npm run setup:env
npm run db:setup
npm start
```

Swagger UI доступен по адресу [localhost:3000/api-docs/](http://localhost:3000/api-docs/).
Команда `setup:env` генерирует разные случайные JWT-секреты. Если вы переносите существующий `.env` из КТ №3, добавьте в него два разных случайных секрета `JWT_ACCESS_SECRET` и `JWT_REFRESH_SECRET` длиной минимум 32 байта. Для переноса данных остановите старый API, перенесите SQLite-базу в папку `prisma` и выполните `npm run db:setup`. Исходная миграция КТ №3 сохранена, миграция КТ №4 добавляет новые таблицы и поля.

## Проверка через Swagger

1. Выполните `POST /auth/register` с телом `{"email":"user@example.com","name":"Alex","password":"Demo-Password-42"}`. Сохраните `id` из ответа.
2. Выполните `POST /auth/login` с теми же email и паролем. Скопируйте поле `accessToken`, нажмите **Authorize** и вставьте его без префикса `Bearer`.
3. Выполните `GET /auth/me`, затем `POST /api/posts` с телом `{"title":"Первый пост","content":"Hello","published":true,"tags":["nodejs"]}`. Автор определяется по JWT. Список можно фильтровать через `GET /api/posts?search=первый&published=true&page=1&limit=5`.
4. Выполните `POST /auth/refresh` в том же браузере. Браузер отправит HttpOnly cookie. Новый access token можно вставить через **Authorize**. `POST /auth/logout` удаляет cookie и отзывает refresh-сессию. Ранее выданный access token действует до 15 минут, поэтому в Swagger его можно сбросить кнопкой **Logout** в меню **Authorize**.

## Первый администратор

Зарегистрируйте аккаунт, подставьте его ID в команду и введите тот же пароль, под которым хотите входить.

```powershell
$env:ACCOUNT_PASSWORD = Read-Host "Пароль администратора" -MaskInput
npm run user:password -- 1 ADMIN
Remove-Item Env:ACCOUNT_PASSWORD
```

Параметр `-MaskInput` доступен в PowerShell 7. В Windows PowerShell 5.1 можно использовать `$env:ACCOUNT_PASSWORD = Read-Host "Пароль администратора"`. Введённый текст в этом случае виден на экране.

Та же команда без роли задаёт пароль для существующего пользователя КТ №3 и сохраняет текущую роль. До установки пароля старый аккаунт не сможет войти. Администратор меняет роли через `PATCH /admin/users/{id}/role`, передавая, например, `{"role":"MODERATOR"}`.

| Маршрут | USER | MODERATOR | ADMIN |
|---|---|---|---|
| GET /api/posts | Да | Да | Да |
| POST /api/posts | Да | Да | Да |
| PATCH /api/posts/:id | Свои посты | Любые | Любые |
| DELETE /api/posts/:id | Свои посты | Любые | Любые |
| GET /api/users | — | Да | Да |
| PATCH /admin/users/:id/role | — | — | Да |

## Безопасность и тесты

- Helmet добавляет `X-Frame-Options` и `X-Content-Type-Options`.
- Вход ограничен десятью запросами на IP за 15 минут. JSON ограничен 10 КБ.
- Refresh JWT хранится в cookie с атрибутами `HttpOnly` и `SameSite=Strict`. В production включается `Secure`, поэтому для cookie нужен HTTPS. Refresh-токен заменяется при обновлении и отзывается при выходе.
- Стек ошибки скрыт в production. Хеши паролей исключены из ответов API.
- `src/app.js` создаёт приложение для Supertest. `src/server.js` подключает БД и запускает HTTP-сервер.

```powershell
npm test
```

Тесты используют отдельную временную SQLite-базу и применяют к ней обе миграции.
