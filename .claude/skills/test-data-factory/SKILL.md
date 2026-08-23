---
name: test-data-factory
description: テストデータファクトリの設計・実装ルール。createTest[Entity]関数の命名、options パターンによるデフォルト値設定、グローバルファクトリとローカルラッパーの二段階構造、複合エンティティの生成方法を定義。「テストデータを作る」「ファクトリ関数を作成」「テストデータのセット方法」などのリクエストで使用。
---

# テストデータファクトリ 実装ルール

## ディレクトリ構成

```
test/
├── shared/
│   └── test-data-factories/
│       ├── employee.ts        ← エンティティごとに1ファイル
│       ├── company.ts
│       └── retirementPay.ts
├── small/
└── medium/
```

- `test/shared/test-data-factories/` に配置し、small/medium テスト双方から参照する
- エンティティごとに専用ファイルを作成する（単一責任）
- 複数エンティティにまたがる複合データは上位エンティティのファイルにまとめる

## ファクトリ関数の命名

```
createTest[EntityName]()
```

**例:**
- `createTestEmployee()`
- `createTestCompanyBasicInfo()`
- `createTestRetirementPaymentCalculationGroup()`

複合エンティティ（Aggregate）の場合:

```
createComplete[Entity]TestData()
createTest[Primary][Secondary]Aggregate()
```

## 基本実装パターン

### シグネチャ

```typescript
export function createTestEmployee(
    options: {
        tenantCode?: string;
        id?: EmployeeId;
        code?: string;
        familyName?: string;
        givenName?: string;
    } = {},   // ← 引数なしで呼べるようにデフォルト空オブジェクト
): Employee {
```

- すべてのプロパティを `?` でオプショナルにする
- 引数のデフォルト値は `= {}` で空オブジェクト
- 戻り値型は必ず明示する

### デフォルト値の設定

Nullish Coalescing（`??`）でデフォルト値を設定する。

```typescript
const employee = Employee.createEmployee({
    id: options.id ?? (randomUUID() as EmployeeId),
    code: options.code ?? 'EMP001',
    familyName: options.familyName ?? '山田',
    givenName: options.givenName ?? '太郎',
});

Object.assign(employee, {
    tenantCode: options.tenantCode ?? 'testTenant',
    updateUserId: options.updateUserId ?? randomUUID(),
    updateUserName: options.updateUserName ?? 'テストユーザー',
});
```

**共通デフォルト値:**
- `tenantCode`: `'testTenant'`
- `id`: `randomUUID()` を使用（固定値ではなくランダム）
- テスト全体で統一ユーザーIDを使う場合は定数として定義する

### コンストラクタで設定できないプロパティ

エンティティのコンストラクタが非公開のプロパティや、コンストラクタ後に設定が必要なプロパティは `Object.assign` で追加する。

```typescript
const entity = new Entity(/* コンストラクタ引数 */);

Object.assign(entity, {
    tenantCode: options.tenantCode ?? 'testTenant',
});
```

オプションが指定された時のみ上書きしたい場合:

```typescript
if (options.status !== undefined) {
    Object.assign(entity, { status: options.status });
}
```

## 複合エンティティの生成

複数エンティティが関連する場合、上位エンティティのファクトリ関数で子を生成し返す。

```typescript
export interface CompleteEmployeeTestData {
    employee: Employee;
    employmentPeriod: EmploymentPeriod;
}

export function createCompleteEmployeeTestData(
    options: {
        tenantCode?: string;
        employee?: { code?: string; familyName?: string };
        employmentPeriod?: { startDate?: Date };
    } = {},
): CompleteEmployeeTestData {
    const tenantCode = options.tenantCode ?? 'testTenant';

    // 1. 主体エンティティを作成
    const employee = createTestEmployee({
        ...options.employee,
        tenantCode,
    });

    // 2. 子エンティティ作成時に親のIDを渡す
    const employmentPeriod = createTestEmploymentPeriod(employee.id, {
        ...options.employmentPeriod,
        tenantCode,
    });

    return { employee, employmentPeriod };
}
```

**ポイント:**
- `tenantCode` は最初に決定し、全子エンティティに伝播させる
- 子エンティティには親のIDを引数で渡す
- Cascade 保存が設定されている場合は親エンティティのみ返す

## DB 保存の責務

**ファクトリ関数はエンティティを生成するだけで、DB への保存は呼び出し側が行う。**

```typescript
// NG: ファクトリが保存する
export function createTestEmployee(options = {}) {
    const employee = new Employee(...);
    await repository.save(employee); // ← ファクトリがDBに保存しない
    return employee;
}

// OK: 呼び出し側が保存する
const employee = createTestEmployee({ tenantCode });
await employeeRepository.save(employee); // ← 呼び出し側が保存
```

例外: DB 保存が前提の medium テスト専用ヘルパーの場合は `async` 関数として定義し、命名で明示する。

```typescript
// medium テスト専用の保存込みヘルパー（テストファイル内のローカル関数）
async function saveTestEmployee(id: string): Promise<Employee> {
    const employee = createTestEmployee({ id: id as EmployeeId, tenantCode });
    await employeeRepository.save(employee);
    return employee;
}
```

## テストケースでの使用パターン

### 二段階構造（推奨）

グローバルファクトリ関数 + テストファイル内のローカルラッパー関数という二段階構造を使う。

```typescript
// test/small/employee/Employee.spec.ts

describe('Employee', () => {
    // ローカルラッパー: テスト固有のデフォルト値を定義
    const createEmployee = (overrides?: { familyName?: string; givenName?: string }): Employee => {
        return createTestEmployee({
            tenantCode: 'test-tenant',
            id: 'test-employee-id' as EmployeeId,
            familyName: overrides?.familyName ?? '山田',
            givenName: overrides?.givenName ?? '太郎',
        });
    };

    it('姓と名をスペース区切りで連結した氏名を取得できる', () => {
        // Arrange: ローカルラッパーで生成（引数なし = テスト専用デフォルト値）
        const employee = createEmployee();

        // Act & Assert
        expect(employee.fullName).toBe('山田 太郎');
    });

    it('異なる名前でも氏名が正しく結合される', () => {
        // Arrange: 変更したいプロパティのみ指定
        const employee = createEmployee({ familyName: '田中', givenName: '花子' });

        expect(employee.fullName).toBe('田中 花子');
    });
});
```

**ローカルラッパーの役割:**
- テストケースに無関係なプロパティをデフォルト固定値で隠す
- テストの意図を明確にする（何を変えて何を変えないかが分かる）
- `it` ブロック内の Arrange を簡潔にする

### `beforeEach` との組み合わせ

同一 `describe` 内で同じセットアップが繰り返される場合は `beforeEach` にまとめる。

```typescript
describe('Employee ドメインサービス', () => {
    let employee: Employee;

    beforeEach(() => {
        employee = createTestEmployee({ tenantCode, id: 'emp-001' as EmployeeId });
    });

    it('...', () => {
        // employee をそのまま使う
    });
});
```

## 型のエクスポート

他のファクトリから参照しやすいよう、options の型をエクスポートする。

```typescript
export type EmployeeCreationOptions = Parameters<typeof createTestEmployee>[0];
```

複合オブジェクトの戻り値型も明示的にエクスポートする。

```typescript
export interface CompleteEmployeeTestData {
    employee: Employee;
    employmentPeriod: EmploymentPeriod;
}
```

## モックファクトリ関数

依存関係（リポジトリ・クエリサービス等）のモックもファクトリ関数として定義する。

```typescript
// createMock[Entity]() 命名
const createMockEmployeeRepository = (): EmployeeRepository =>
    ({
        findById: vi.fn(),
        save: vi.fn(),
    }) satisfies Partial<EmployeeRepository> as unknown as EmployeeRepository;
```

- `satisfies Partial<T>` で型チェックを通しつつ、`as unknown as T` でキャスト
- 返却型はインターフェース型を明示する
- `vi.fn()` を使い、テスト内で `mockResolvedValue` 等を設定できるようにしておく

## サービスファクトリの overrides パターン

ドメインサービスや ApplicationService 等のテスト対象クラスも overrides パターンで生成する。

```typescript
const createDomainService = (overrides?: {
    employeeRepository?: EmployeeRepository;
    employmentPeriodRepository?: EmploymentPeriodRepository;
}): EmployeeDomainService => {
    return new EmployeeDomainService(
        overrides?.employeeRepository ?? createMockEmployeeRepository(),
        overrides?.employmentPeriodRepository ?? createMockEmploymentPeriodRepository(),
    );
};
```

- デフォルトはモックファクトリの戻り値、必要な依存だけ差し替える
- テスト対象クラスの生成とモック定義が分離され、各テストが最小限の Arrange で済む

## setupXxx ヘルパー（モック + spy を同時に返す）

モックの動作設定とスパイ参照を同時に返すヘルパー関数を定義する。

```typescript
const setupEmployeeRepositoryMock = (
    employee: Employee | null,
): {
    mockRepository: EmployeeRepository;
    mockedFindById: ReturnType<typeof vi.fn>;
} => {
    const mockRepository = createMockEmployeeRepository();
    const mockedFindById = vi.fn();
    mockRepository.findById = mockedFindById;
    mockedFindById.mockResolvedValue(employee);
    return { mockRepository, mockedFindById };
};
```

呼び出し側:

```typescript
it('社員が存在しない場合、例外をスローする', async () => {
    // Arrange
    const { mockRepository, mockedFindById } = setupEmployeeRepositoryMock(null);
    const service = createDomainService({ employeeRepository: mockRepository });

    // Act & Assert
    await expect(service.getEmployee('emp-001')).rejects.toThrow(DomainRuleViolationException);
    expect(mockedFindById).toHaveBeenCalledWith('emp-001');
});
```

- `mockRepository` はサービス生成に渡す
- `mockedFindById` は `toHaveBeenCalledWith()` 検証に使う
- セットアップの複雑さをテストケース外に追い出せる

## チェックリスト

新しいファクトリ関数を作成する際に確認する。

- [ ] 命名が `createTest[EntityName]` になっている
- [ ] 引数がすべてオプショナルで `= {}` がデフォルト
- [ ] `tenantCode` のデフォルトが `'testTenant'`
- [ ] `id` は未指定時に `randomUUID()` で生成
- [ ] ファクトリ関数内で DB 保存していない
- [ ] `test/shared/test-data-factories/` に配置している
- [ ] 型 `[Entity]CreationOptions` をエクスポートしている
- [ ] モックファクトリは `createMock[Entity]()` 命名で `satisfies Partial<T>` を使っている
- [ ] サービスファクトリは overrides パターンになっている