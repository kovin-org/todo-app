# ひとつずつ — Todo

Vite と React で作った日本語の Todo アプリです。バックエンドは不要で、タスクはブラウザの `localStorage` に保存されます。初回はサンプルタスクを表示します。

```sh
npm ci
npm run dev
```

```sh
npm run typecheck
npm run build
npm test  # Playwright の Chromium が必要
```

既存の Chromium 実行ファイルを使う場合は、`CHROMIUM_EXECUTABLE_PATH=/path/to/chromium npm test` を実行します。
