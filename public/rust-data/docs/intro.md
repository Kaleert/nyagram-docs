# Nyagram RS

[![Rust 1.95+](https://img.shields.io/badge/Rust-1.95%2B-orange?style=flat-square&logo=rust)](https://github.com/Kaleert/nyagram-rust/blob/HEAD/Cargo.toml)
[![Telegram Bot API 10.4](https://img.shields.io/badge/Telegram_Bot_API-10.4-229ED9?style=flat-square&logo=telegram)](https://github.com/Kaleert/nyagram-rust/blob/HEAD/schema/bot-api-10.4.json)
[![Лицензия MIT](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](https://github.com/Kaleert/nyagram-rust/blob/HEAD/LICENSE-MIT)
[![Версия 0.1.0](https://img.shields.io/badge/version-0.1.0-red?style=flat-square)](https://github.com/Kaleert/nyagram-rust/blob/HEAD/Cargo.toml)

[🇬🇧 Read in English](/docs/intro-en)

**Nyagram RS** — асинхронный фреймворк для Telegram-ботов на Rust.
Регистрируйте команды и обработчики кнопок через атрибуты, вызывайте Bot API типизированными запросами и стройте пошаговые диалоги на типизированных сессиях.

📚 [Сайт документации](https://nyagram.kaleert.pro) · [Java-версия](https://github.com/Kaleert/nyagram)

---

## ✨ Почему Nyagram RS?

- **Декларативные обработчики.** Атрибуты `#[command]`, `#[callback]` и `#[bot_controller]` описывают маршруты. Nyagram разбирает аргументы команд, флаги и переменные callback.
- **Типизированный Telegram API.** Отправляйте типизированные запросы и получайте типизированные ответы для сообщений, медиа, платежей и бизнес-подключений.
- **Два способа получать обновления.** Начните с long polling или включите вебхук на Axum.
- **Диалоги и доступ.** Используйте конечный автомат (FSM) для пошаговых диалогов. Задавайте права, уровни доступа и ограничения частоты вызовов для обработчиков.

## 📦 Установка

Требуется **Rust 1.95 или новее**. Если копия `nyagram-rust` лежит рядом с проектом бота, добавьте зависимости в его `Cargo.toml`.

```toml
[dependencies]
nyagram = { path = "../nyagram-rust" }
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
```

По умолчанию включены возможности Cargo `macros`, `polling` и `full-api`.

## ⚡ Быстрый старт

### 1. Задайте токен бота

Получите токен у `@BotFather` и передайте его через переменную окружения. Если токен хранится в локальном `.env`, загрузите этот файл в оболочке перед запуском.

```sh
export TELEGRAM_BOT_TOKEN='токен_от_BotFather'
```

### 2. Напишите первого бота

Сохраните пример в `src/main.rs`, выполните `cargo run` и отправьте боту команду `/start` в Telegram. Для polling у бота не должно быть активного вебхука.

```rust,no_run
use nyagram::prelude::*;

#[command("/start", aliases = ["/hello"], description = "Приветствие")]
async fn start(ctx: Context) -> Result<()> {
    ctx.reply("Привет из Nyagram RS!").await?;
    Ok(())
}

#[tokio::main]
async fn main() -> Result<()> {
    Nyagram::from_env()?.command(start).run().await
}
```

Чтобы попробовать готовый пример, выполните `cargo run -p nyagram --example hello` из корня этого репозитория.

## 🛠 Основные возможности

### Типизированные аргументы и флаги

Обработчик принимает команду вида `/remind 30m "проверить сборку" -s`. Nyagram превращает `30m` в `Duration` и устанавливает `silent`, если передан флаг.

```rust
use nyagram::prelude::*;
use std::time::Duration;

#[command("/remind")]
async fn remind(
    ctx: Context,
    #[arg] delay: Duration,
    #[arg] text: String,
    #[flag(short = 's')] silent: bool,
) -> Result<()> {
    ctx.reply(format!("Напоминание через {delay:?}: {text} (тихо: {silent})"))
        .await?;
    Ok(())
}
```

### Обработка нажатий на inline-кнопки

Кнопка с данными `profile:open:42` передаёт обработчику число `42` типа `i64`. Вызовите `answer_callback`, чтобы Telegram убрал индикатор ожидания. [Полный пример с кнопкой](https://github.com/Kaleert/nyagram-rust/blob/HEAD/examples/hello.rs)

```rust
use nyagram::prelude::*;

#[callback("profile:open:{id}")]
async fn profile(ctx: Context, #[var] id: i64) -> Result<()> {
    ctx.answer_callback(None).await?;
    ctx.edit(format!("Профиль №{id}")).await
}
```

### Пошаговые диалоги

Включите `fsm`, чтобы использовать типизированные сессии и обработчики состояний. В примере регистрации имя сохраняется в сессии, пока бот ждёт ответ с возрастом. [Пример регистрации](https://github.com/Kaleert/nyagram-rust/blob/HEAD/examples/registration.rs)

```sh
cargo run -p nyagram --features fsm --example registration
```

## 🧩 Дополнительные возможности

| Возможность Cargo | Что включает |
| --- | --- |
| `webhook` | Сервер и маршрутизатор Axum, проверку секретного токена и дедупликацию обновлений |
| `sqlite`, `redis`, `mariadb` | Постоянное хранение сессий и позиций polling |
| `config`, `i18n` | Настройку через TOML и локализацию ответов |
| `multipart`, `files` | Загрузку файлов и потоковое скачивание |
| `validation`, `numbers`, `socks` | Проверку регулярными выражениями, аргументы произвольной точности и SOCKS-прокси |

## 🤝 Как помочь проекту

Создайте [issue](https://github.com/Kaleert/nyagram-rust/issues) или отправьте pull request. Запустите проверки из корня репозитория. Интеграционные HTTP-тесты используют локальный интерфейс loopback.

```sh
cargo fmt --all --check
cargo clippy --workspace --all-features --all-targets --locked -- -D warnings
cargo test --workspace --all-features --locked
```


Этот проект распространяется под лицензией MIT. Подробнее см. в файле [LICENSE-MIT](https://github.com/Kaleert/nyagram-rust/blob/HEAD/LICENSE-MIT).

---

<div align="center">
    <strong>Made with ❤️ by Kaleert</strong><br>
    2026

</div>
