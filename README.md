# 学年名簿

Google アカウントでログインし、Firestore に保存した名簿を閲覧する Web アプリです。閲覧専用で、読めるアカウントは Firestore のルールで 1 つに限定しています。

- 名前・ふりがな・番号・クラスでの検索（全角半角、ひらがなとカタカナの違いは区別しない）
- クラス順・ふりがな順の並べ替え、クラスへのジャンプ

## 技術構成

React、TypeScript、Vite、Tailwind CSS、Firebase（Authentication / Firestore）、Vitest。公開先は Vercel です。

## 開発

```bash
npm install
npm run dev:demo
```

`dev:demo` は架空の名簿で動き、Firebase に接続しません。URL に次の値を付けると、各状態の画面を確認できます（例: `http://localhost:5173/?state=denied`）。

`signedOut` / `loading` / `empty` / `denied` / `network` / `invalid` / `issues`

| コマンド | 内容 |
|---|---|
| `npm run dev` | 実際の Firebase に接続して起動 |
| `npm run dev:demo` | 架空の名簿で起動 |
| `npm run check` | 型チェック、lint、テスト、ビルドをまとめて実行 |
| `npm run build` | `dist/` へビルド |

`npm run check` と同じ検査を、PR ごとに GitHub Actions で実行します。

## 構成

```text
src/
├── domain/      # 名簿の読み取り・検索・並べ替え（React と Firebase に依存しない）
├── firebase/    # Firebase による backend.ts の実装
├── lib/         # Firebase の接続設定
├── features/
│   ├── auth/    # ログイン画面、ログイン状態、アカウントメニュー
│   └── roster/  # 名簿の取得状態、一覧、検索・並べ替えの操作
├── ui/          # 共通の部品
├── dev/         # 架空の名簿（公開版には含まれない）
├── backend.ts   # 画面が必要とする外部サービスの窓口
└── App.tsx      # ログイン状態による画面の切り替え
firestore.rules  # Firestore のルールの控え
```

## 名簿データ

Firestore の `roster/current` に、全員分を 1 つの文書として保存します。

```json
{ "students": [{ "class": 1, "number": 1, "name": "架空 花子", "kana": "カクウ ハナコ" }] }
```

`class` は `"1組"`、`students` は `list`、`kana` は `reading` でも読み取れます。クラス・番号・氏名を読み取れない人がいる場合は、一覧に残したまま件数を画面に表示します。

## Firebase の設定

- **Authentication**: Google プロバイダを有効にし、公開 URL を承認済みドメインに追加する。
- **Firestore のルール**: Firebase コンソールで設定する。`firestore.rules` は控えで、自動では反映されない。変更したら両方をそろえる。

## 公開

`main` への変更は、Vercel が自動でビルドして公開します。
