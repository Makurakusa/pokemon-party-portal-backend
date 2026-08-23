# バックエンド コーディングルール

このプロジェクト（Hono + Drizzle + TypeScript）固有のルール。
一般的な可読性ルールは `/readable-code` skill を参照。

---

## 1. アーキテクチャ（レイヤー依存ルール）

```
routes.ts → service.ts → repository.ts → database/
```

- `routes` は `service` のみ呼ぶ。`repository` を直接呼ばない
- `service` は `repository` のみ呼ぶ。`routes` の型に依存しない
- `repository` は `database/` のみ呼ぶ
- `shared/` はどのレイヤーからも参照可。逆方向（shared → feature）は禁止

違反は `eslint-plugin-boundaries` が CI で検出する。

---

## 2. Drizzle ORM パターン

### `.returning()` は必ず undefined ガードを書く

```typescript
// ❌ 配列が空なら createdUser は undefined
const [createdUser] = await db.insert(users).values(newUser).returning();
return createdUser;

// ✅
const [createdUser] = await db.insert(users).values(newUser).returning();
if (!createdUser) throw new Error("INSERT failed: no row returned");
return createdUser;
```

### 戻り値の型は明示する

```typescript
// ❌ 推論に頼ると undefined が漏れる
export async function insertUser(newUser: InsertableUser) { ... }

// ✅
export async function insertUser(newUser: InsertableUser): Promise<typeof users.$inferSelect> { ... }
```

---

## 3. 型定義

### shared の型を使う。インライン union を直書きしない

```typescript
// ❌
function toDto(user: { role: "user" | "admin" }): UserDto { ... }

// ✅
import type { UserRole } from "../shared/types/index.js";
function toDto(user: { role: UserRole }): UserDto { ... }
```

### DTO 変換は必ず名前付き関数にする

DB 行 → レスポンス DTO の変換をインラインで書かない。命名規則: `to[EntityName]Dto`。

```typescript
// ❌ インライン
return rows.map((r) => ({ id: r.id, name: r.name }));

// ✅ 名前付き関数
function toUserDto(row: typeof users.$inferSelect): UserDto {
    return { id: row.id, name: row.name };
}
return rows.map(toUserDto);
```

---

## 4. エラーハンドリング

### `Error` を直接 throw しない。`AppError` 派生クラスを使う

```typescript
// ❌
throw new Error("Not found");

// ✅
throw new NotFoundError("リンクが見つかりません");
```

### AppError 派生クラス一覧

| クラス | Status | 用途 |
|---|---|---|
| `BadRequestError` | 400 | 入力値の論理エラー |
| `UnauthorizedError` | 401 | 未認証・トークン無効 |
| `ForbiddenError` | 403 | 権限不足 |
| `NotFoundError` | 404 | リソースが存在しない |
| `ConflictError` | 409 | 重複登録等 |

---

## 5. 定数・文字列

### 同一文字列を複数箇所に書かない

```typescript
// ❌ セキュリティ目的で同一メッセージを使う場合でも直書きは禁止
throw new UnauthorizedError("メールアドレスまたはパスワードが正しくありません");
// ...同じ文字列をもう一度

// ✅
const INVALID_CREDENTIALS_MESSAGE = "メールアドレスまたはパスワードが正しくありません";
throw new UnauthorizedError(INVALID_CREDENTIALS_MESSAGE);
```

---

## 6. `shared/` ディレクトリのルール

### `utils/`・`helpers/` というディレクトリ名を使わない

`utils` は `Manager`・`Helper` と同質の汎称。何でも入れる場所になりやすく、命名で意図を伝えられない。

```
❌ shared/utils/password.ts
❌ shared/utils/jwt.ts

✅ shared/password.ts   （ファイルが1つなら shared 直下）
✅ shared/crypto/       （複数ファイルになる場合は目的を表すディレクトリ名）
```

新しいファイルを追加するときは「この関数の目的を一言で表すディレクトリ名は何か」を先に決める。答えが `utils` になるなら命名を再考する。

### エラーレスポンス Schema は `shared/types/` に置く

各 feature の `types.ts` に `z.object({ error: z.string() })` を重複定義しない。

```typescript
// shared/types/index.ts に置く
export const ErrorResponseSchema = z.object({ error: z.string() }).openapi("ErrorResponse");
```

---

## 7. 命名（バックエンド固有）

| 種類 | 規則 | 例 |
|---|---|---|
| repository の取得関数 | `find` prefix | `findUserByEmail`, `findPublishedLinks` |
| service の取得関数 | `fetch` prefix | `fetchAuthenticatedUser`, `fetchPublishedLinks` |
| throw する取得関数 | `require` prefix | `requireJwtSecret` |
| DTO 変換関数 | `to[Entity]Dto` | `toAuthUserDto`, `toPartyPokemonDto` |
| 環境変数取得（必須） | `require` prefix | `requireJwtSecret()` |
