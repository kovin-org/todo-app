# 余白 (YOHAKU)

Vite + React で作った日本語の ToDo アプリです。タスクの追加・完了・削除、ステータス別の絞り込み、完了率の確認ができます。

タスクはブラウザの `localStorage` に保存されます。バックエンドは不要です。初回はサンプルタスクが表示されます。

## ローカルで実行
Vite 8 の実行には Node.js 20.19 以降、または 22.12 以降が必要です。

```sh
npm ci
npm run dev
```

## 検証

```sh
npm run typecheck
npm run build
# Chromium が未導入の場合: npx playwright install chromium
npm test
```
