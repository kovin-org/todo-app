# マイタスク (Todo App)

Vite + React + TypeScript で作った、バックエンド不要のタスク管理アプリです。
タスクを追加・完了・削除でき、未完了と完了済みで絞り込めます。データは同じブラウザの `localStorage` に保存されます。

## 起動

Node.js 24 LTS（24.15.0 以降）を推奨します。

```sh
npm ci
npm run dev
```

ターミナルに表示された URL を開いてください。本番用の静的ファイルは `npm run build` で `dist/` に生成されます。

## 確認

```sh
npm run typecheck
npm run build
npm test
```
