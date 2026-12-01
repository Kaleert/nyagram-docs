# Nyagram RS

[![Rust 1.95+](https://img.shields.io/badge/Rust-1.95%2B-orange?style=flat-square&logo=rust)](https://github.com/Kaleert/nyagram-rust/blob/HEAD/Cargo.toml)
[![Telegram Bot API 10.4](https://img.shields.io/badge/Telegram_Bot_API-10.4-229ED9?style=flat-square&logo=telegram)](https://github.com/Kaleert/nyagram-rust/blob/HEAD/schema/bot-api-10.4.json)
[![MIT License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](https://github.com/Kaleert/nyagram-rust/blob/HEAD/LICENSE-MIT)
[![Version 0.1.0](https://img.shields.io/badge/version-0.1.0-red?style=flat-square)](https://github.com/Kaleert/nyagram-rust/blob/HEAD/Cargo.toml)

[🇷🇺 Читать на русском](/docs/intro)

**Nyagram RS** is an asynchronous framework for Telegram bots written in Rust.
Register commands and button callbacks with attributes, call the Bot API with typed requests, and build multi-step conversations with typed sessions.

📚 [Documentation site](https://nyagram.kaleert.pro) · [Java edition](https://github.com/Kaleert/nyagram)

---

## ✨ Why Nyagram RS?

- **Declarative handlers.** Use `#[command]`, `#[callback]`, and `#[bot_controller]` to define routes. Nyagram parses command arguments, flags, and callback variables.
- **Typed Telegram API.** Send typed requests and receive typed responses. The API covers messages, media, payments, and business connections.
- **Two transports.** Start with long polling or enable the Axum webhook server.
- **Conversations and access.** Use a finite-state machine (FSM) for multi-step dialogs. Apply permissions, access levels, and rate limits to handlers.

## 📦 Installation

Requires **Rust 1.95 or newer**. With a checkout of `nyagram-rust` alongside your bot project, add these dependencies to its `Cargo.toml`.

```toml
[dependencies]
nyagram = { path = "../nyagram-rust" }
tokio = { version = "1", features = ["macros", "rt-multi-thread"] }
```

The default Cargo features are `macros`, `polling`, and `full-api`.

## ⚡ Quick start

### 1. Set the bot token

Get a token from `@BotFather` and set it in the environment. If you keep your token in a local `.env`, load that file in your shell before starting the bot.

```sh
export TELEGRAM_BOT_TOKEN='your_botfather_token'
```

### 2. Write your first bot

Save this as `src/main.rs`, run `cargo run`, and send `/start` to your bot in Telegram. Polling requires the bot to have no active webhook.

```rust,no_run
use nyagram::prelude::*;

#[command("/start", aliases = ["/hello"], description = "Say hello")]
async fn start(ctx: Context) -> Result<()> {
    ctx.reply("Hello from Nyagram RS!").await?;
    Ok(())
}

#[tokio::main]
async fn main() -> Result<()> {
    Nyagram::from_env()?.command(start).run().await
}
```

To try the bundled example, run `cargo run -p nyagram --example hello` from this repository.

## 🛠 Key features

### Typed arguments and flags

This handler accepts a command such as `/remind 30m "check the build" -s`. Nyagram parses `30m` into a `Duration` and sets `silent` when the flag is present.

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
    ctx.reply(format!("Reminder in {delay:?}: {text} (silent: {silent})"))
        .await?;
    Ok(())
}
```

### Inline button callbacks

A button with callback data `profile:open:42` passes `42` to the handler as an `i64`. Call `answer_callback` to clear Telegram’s loading indicator. [Complete button example](https://github.com/Kaleert/nyagram-rust/blob/HEAD/examples/hello.rs)

```rust
use nyagram::prelude::*;

#[callback("profile:open:{id}")]
async fn profile(ctx: Context, #[var] id: i64) -> Result<()> {
    ctx.answer_callback(None).await?;
    ctx.edit(format!("Profile #{id}")).await
}
```

### Multi-step conversations

Enable `fsm` for typed sessions and state handlers. The registration example keeps the name in the session while it waits for the age. [Registration example](https://github.com/Kaleert/nyagram-rust/blob/HEAD/examples/registration.rs)

```sh
cargo run -p nyagram --features fsm --example registration
```

## 🧩 Advanced features

| Cargo feature | Enables |
| --- | --- |
| `webhook` | Axum server and router, secret-token validation, and update deduplication |
| `sqlite`, `redis`, `mariadb` | Persistent storage for sessions and polling offsets |
| `config`, `i18n` | TOML configuration and localized replies |
| `multipart`, `files` | File uploads and streaming downloads |
| `validation`, `numbers`, `socks` | Regex validation, arbitrary-precision arguments, and SOCKS proxies |

## 🤝 Contributing

Open an [issue](https://github.com/Kaleert/nyagram-rust/issues) or send a pull request. Run the checks below from the repository root. HTTP integration tests use the local loopback interface.

```sh
cargo fmt --all --check
cargo clippy --workspace --all-features --all-targets --locked -- -D warnings
cargo test --workspace --all-features --locked
```

## 📄 License

Nyagram RS is licensed under the [MIT License](https://github.com/Kaleert/nyagram-rust/blob/HEAD/LICENSE-MIT).

---

<div align="center"><strong>Made with ❤️ by Kaleert</strong></div>
