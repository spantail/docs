---
title: 設定
description: 環境変数・シークレット・バインディング。
---

このページは Spantail インスタンスで設定するすべての項目のリファレンスです。デプロイの手順
そのものは [Cloudflare へデプロイ](/ja/self-hosting/deploy/)を参照してください。

## 設定する場所

- **シークレットと任意の設定**は、Worker に置きます。Cloudflare ダッシュボードで Worker の **設定 → 変数とシークレット** を開き、種類を**シークレット**にして追加します。下の表の項目は、秘密ではない値もすべてこの種類にしてください。通常の変数としてここに追加したものは、次のデプロイで消えます。
- **名前・ID・バインディング**は `wrangler.jsonc` にあります。ボタンで作成したリポジトリでは最上位、`spantail/spantail` のクローンでは `apps/web` の中です。編集してデプロイします。シークレットは書かないでください。

シークレットは、`wrangler.jsonc` があるディレクトリで、ターミナルからも設定できます。

```bash
pnpm exec wrangler secret put <NAME>
```

手元のパソコンで動かすときは、同じディレクトリの `.dev.vars` に同じ名前で書きます。このファイルはコミットされません。

## 環境変数・シークレット

| 名前 | 必須 | 用途 |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | **はい** | セッショントークンの署名。**32 文字以上**が必須で、未設定や短すぎる値では Worker がフェイルクローズします。`openssl rand -base64 32` で生成。 |
| `BETTER_AUTH_URL` | 任意 | 利用者が開くアドレス（例: `https://spantail.example.com`）。メール内のリンク、Google・GitHub でのサインイン、アプリからの接続に使われます。Worker のアドレスが 1 つだけで、利用者がそれを開くなら設定は不要です。アドレスはリクエストごとに判断されます。`*.workers.dev` とカスタムドメインのように複数のアドレスで開ける場合や、前段のプロキシがホスト名を書き換える場合に設定します。 |
| `GOOGLE_OAUTH_CLIENT_ID` | 任意 | Google でのサインインを利用可能にします。有効化は管理者がアプリ内で行います。 |
| `GOOGLE_OAUTH_CLIENT_SECRET` | 任意 | Google クライアント ID と対で使用。 |
| `GITHUB_OAUTH_CLIENT_ID` | 任意 | GitHub でのサインインを利用可能にします。 |
| `GITHUB_OAUTH_CLIENT_SECRET` | 任意 | GitHub クライアント ID と対で使用。 |
| `AGENT_INGEST_ENABLED` | 任意 | `false` にすると、デプロイ全体でエージェント活動の取り込みを止めます。端末でのサインインとエージェント活動の送信は拒否され(`403`)、何も保存されません。公開デモのように誰でもサインアップできるインスタンス向けです。未設定、またはそれ以外の値なら取り込みます。 |
| `APP_ENV` | — | そのままにします。`wrangler.jsonc` の `development` は手元で動かすための値で、デプロイ コマンドが `production` に設定します。 |

プロバイダの資格情報を空のままにすると、そのプロバイダは利用不可のままになります。中途半端に設定
されたサインイン経路は存在しません。

## Google・GitHub でのサインイン

パスワードより、Google か GitHub でのサインインをおすすめします。それぞれ 3 ステップで設定します。プロバイダに OAuth アプリを
登録し、クライアント ID とクライアントシークレットを Worker に設定し、アプリ内でプロバイダを
有効化します。どちらか一方だけでも、両方でも構いません。

**1. プロバイダに OAuth アプリを登録する。** コールバック URL にはインスタンスのオリジン —
`BETTER_AUTH_URL` を設定していればその値、未設定なら配信元のオリジン(`*.workers.dev` の URL
またはカスタムドメイン) — を使います。

- **Google** — Google Cloud コンソールで、種類 **ウェブ アプリケーション** の
  **OAuth 2.0 クライアント ID** を作成し、**承認済みのリダイレクト URI** に
  `<your-origin>/api/auth/callback/google` を登録します。公式ガイド:
  [OAuth 2.0 の設定](https://support.google.com/cloud/answer/6158849?hl=ja)。
- **GitHub** — **Settings → Developer settings → OAuth Apps** で **New OAuth App** を作成し、
  **Authorization callback URL** に `<your-origin>/api/auth/callback/github` を登録します。
  公式ガイド:
  [OAuth アプリの作成](https://docs.github.com/ja/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)。

作成すると、どちらのプロバイダも**クライアント ID** と**クライアントシークレット**を発行します。

**2. 資格情報を Worker に設定する。** [上の方法](#設定する場所)で、Google は `GOOGLE_OAUTH_CLIENT_ID` と
`GOOGLE_OAUTH_CLIENT_SECRET`、GitHub は `GITHUB_OAUTH_CLIENT_ID` と `GITHUB_OAUTH_CLIENT_SECRET` を設定します。

**3. アプリ内でプロバイダを有効化する。** これはアプリ内の管理者操作です。
[セットアップウィザード](/ja/self-hosting/setup-wizard/)の途中、または後から管理者ガイドの
[メールとサインイン](/ja/admin/email-sign-in/#サインインの方法)で行います。プロバイダのトグルは、
資格情報が設定されて初めて有効化できるようになります。

Google か GitHub を使い始めたら、管理者は
[パスワードでのサインインをオフ](/ja/admin/email-sign-in/#パスワードでのサインインをオフにする)に
することもできます。その後も資格情報は残しておいてください。どちらの資格情報もなくなると、
インスタンスを復旧できるように、パスワードでのサインインがまた使えるようになります。

## バインディング

`wrangler.jsonc` で定義されています。ボタンでデプロイすると、データベースとバケットが作られ、その名前と ID が書き込まれます。

| バインディング | 種別 | 役割 |
| --- | --- | --- |
| `DB` | D1 データベース | 主データベース。 |
| `UPLOADS` | R2 バケット | ユーザーがアップロードしたメディア(アバター、ワークスペースロゴ)。 |
| `USER_HUB` | Durable Object | WebSocket による無効化シグナルのユーザー単位リアルタイム配信。ハブはイベントの合間は休止するため、接続が開いていても Durable Object の実行時間を消費するのは変更を配信するときだけです。 |
| `EMAIL` | Email Service | 送信メール。Workers Paid プランで送信ドメインを登録するまでは無効(inert)。 |
| `INGEST_RATE_LIMITER` | レートリミッター | 信頼できない取り込み経路の資格情報単位の上限(120 リクエスト / 60 秒)。漏えいしたトークンが D1 を圧迫しないようにします。 |
