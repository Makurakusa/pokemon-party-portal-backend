# Pokemon Party Portal — バックエンド

## 技術スタック

| 項目 | 内容 |
|---|---|
| Runtime | Node.js（mise 管理） |
| Framework | Hono + @hono/zod-openapi |
| ORM | Drizzle ORM（PostgreSQL / Railway） |
| 認証 | JWT（hono/jwt） |
| テスト | Vitest |
| パッケージ管理 | pnpm |
| エラー監視 | Sentry |

## ディレクトリ構成

```
api/src/
  auth/           ← register / login / me / logout
  links/          ← 公開リンク一覧・詳細
  shared/
    errors/       ← AppError 派生クラス
    middlewares/  ← 認証ミドルウェア
    types/        ← UserRole 等の共通型
    utils/        ← jwt / password（純粋関数のみ）← 汎用命名なので修正予定
  index.ts        ← Hono エントリーポイント

database/
  schemas/        ← Drizzle スキーマ定義
  index.ts        ← DB クライアント初期化
```

## 主要コマンド

```bash
pnpm dev       # 開発サーバー起動
pnpm lint      # ESLint（eslint-plugin-boundaries でレイヤー境界を強制）
pnpm typecheck # tsc --noEmit
pnpm test      # Vitest
```

## Skills（バックエンド固有）

- `/coding-rules` — アーキテクチャ・Drizzle・エラー・命名の固有ルール
- `/readable-code` — リーダブルコード基準（共通）
- `/test-data-factory` — テストデータファクトリ（共通）
