# AGENTS.md

Claude Code と Codex が共通で読む、このリポジトリの作業ルール。

## ドキュメント

- 仕様書: `docs/Specification.md`
- MVPの実装方針: `docs/MVP.md`
- ADR（Architecture Decision Record）: `docs/adr/`
  - 新しく書くときは `docs/adr/Template.md` の形式とファイル命名規則に従う
  - Draft以外のADRは、ステータス情報以外を変更しない

## コマンド

- パッケージ管理もスクリプト実行も `bun` を使う（`npm`・`yarn`・`pnpm` は使わない）
- `bun run test` はXRPL Testnetへ接続し、faucetから入金した使い捨てウォレットで実際にトランザクションを送信する。
  XRPLへの接続が不要な変更では、`bun test tests/token-utils.test.ts` のように対象ファイルを指定する
- `db:reset:dev`・`auth:reset:dev`・`reset:dev`・`reset:dev:safe` はFirebaseのデータを全削除する。
  ユーザーから明示的に頼まれたときだけ実行する
  - `auth:reset:dev` の削除先は `firebase use` ではなく `.env` の `FIREBASE_PROJECT_ID` で決まる。
    development環境以外なら、スクリプトが削除前に中止する

## 秘密情報

- `.env` と `.env.preview`・`.env.production` などの実際の値が入ったファイルは読まない。
  必要な変数名は `.env.example` で確認する

## コードの記述ルール

- TypeScriptの型定義は `interface` ではなく `type` で行う
- 関数やメソッドの引数と戻り値には、できる限り型を指定する
- クラスのメソッドとプロパティには `public`・`private`・`protected` を明示する
