# Todos

Vite + React で作った TodoMVC 風の ToDo アプリです。タスクの追加・編集・完了・削除、ステータス別の絞り込みができます。タスク名はダブルクリック、またはフォーカスして Enter で編集できます。

タスクはブラウザの `localStorage` に保存されます。バックエンドは不要です。初回はサンプルタスクが表示されます。

## ローカルで実行

Vite 8 の実行には Node.js 20.19+ または 22.12+ が必要です。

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
