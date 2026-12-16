---
title: 設定
description: 環境変数、シークレット、バインディングの一覧。
---

Spantail のインスタンスで設定できる項目の一覧です。デプロイの手順は [Cloudflare へデプロイ](/ja/self-hosting/deploy/)を参照してください。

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
| `BETTER_AUTH_SECRET` | **はい** | セッショントークンの署名に使います。**32 文字以上**が必要です。未設定や短すぎる場合、Worker は認証が関わるリクエストをすべてエラーにします。`openssl rand -base64 32` で作れます。 |
| `BETTER_AUTH_URL` | 任意 | 利用者が開くアドレス（例: `https://spantail.example.com`）。メール内のリンク、Google・GitHub でのサインイン、アプリからの接続に使われます。Worker のアドレスが 1 つだけで、利用者がそれを開くなら設定は不要です。アドレスはリクエストごとに判断されます。`*.workers.dev` とカスタムドメインのように複数のアドレスで開ける場合や、前段のプロキシがホスト名を書き換える場合に設定します。 |
| `GOOGLE_OAUTH_CLIENT_ID` | 任意 | Google でのサインインに必要です。設定したあと、管理者がアプリでオンにします。 |
| `GOOGLE_OAUTH_CLIENT_SECRET` | 任意 | Google のクライアント ID と組で使います。 |
| `GITHUB_OAUTH_CLIENT_ID` | 任意 | GitHub でのサインインに必要です。 |
| `GITHUB_OAUTH_CLIENT_SECRET` | 任意 | GitHub のクライアント ID と組で使います。 |
| `AGENT_INGEST_ENABLED` | 任意 | `false` にすると、デプロイ全体でエージェント活動の取り込みを止めます。端末でのサインインとエージェント活動の送信は拒否され（`403`）、何も保存されません。公開デモのように誰でもサインアップできるインスタンス向けです。未設定、またはそれ以外の値なら取り込みます。 |
| `APP_ENV` | — | そのままにします。`wrangler.jsonc` の `development` は手元で動かすための値で、デプロイ コマンドが `production` に設定します。 |

資格情報を設定していないプロバイダは使えません。一部だけを設定しても、サインインには使えません。

## Google・GitHub でのサインイン

パスワードより、Google か GitHub でのサインインをおすすめします。どちらか一方だけでも、両方でも構いません。設定は 3 ステップです。プロバイダに OAuth アプリを登録し、クライアント ID とクライアントシークレットを Worker に設定して、アプリでオンにします。

**1. プロバイダに OAuth アプリを登録する。** コールバック URL の `<your-origin>` は、インスタンスのオリジンに置き換えます。`BETTER_AUTH_URL` を設定している場合はその値、していない場合はアプリを開くときのオリジン（`*.workers.dev` かカスタムドメイン）です。

- **Google** — Google Cloud コンソールで、種類 **ウェブ アプリケーション** の **OAuth 2.0 クライアント ID** を作成し、**承認済みのリダイレクト URI** に `<your-origin>/api/auth/callback/google` を登録します。公式ガイド: [OAuth 2.0 の設定](https://support.google.com/cloud/answer/6158849?hl=ja)。
- **GitHub** — **Settings → Developer settings → OAuth Apps** で **New OAuth App** を作成し、**Authorization callback URL** に `<your-origin>/api/auth/callback/github` を登録します。公式ガイド: [OAuth アプリの作成](https://docs.github.com/ja/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app)。

作成すると、**クライアント ID** と**クライアントシークレット**が発行されます。

**2. 資格情報を Worker に設定する。** [上の方法](#設定する場所)で、Google は `GOOGLE_OAUTH_CLIENT_ID` と `GOOGLE_OAUTH_CLIENT_SECRET`、GitHub は `GITHUB_OAUTH_CLIENT_ID` と `GITHUB_OAUTH_CLIENT_SECRET` を設定します。

**3. アプリでプロバイダをオンにする。** 管理者が、[セットアップウィザード](/ja/self-hosting/setup-wizard/)か、あとから[メールとサインイン](/ja/admin/email-sign-in/#サインインの方法)で行います。オンにできるのは、資格情報を設定したプロバイダだけです。

Google か GitHub を使い始めたら、管理者は[パスワードでのサインインをオフ](/ja/admin/email-sign-in/#パスワードでのサインインをオフにする)にすることもできます。オフにしたあとも、資格情報は消さないでください。どちらの資格情報もなくなると、誰もサインインできなくなるのを防ぐため、パスワードでのサインインがまた使えるようになります。

## バインディング

`wrangler.jsonc` で定義されています。ボタンでデプロイすると、データベースとバケットが作られ、その名前と ID が書き込まれます。

| バインディング | 種別 | 役割 |
| --- | --- | --- |
| `DB` | D1 データベース | 主データベース。 |
| `UPLOADS` | R2 バケット | ユーザーがアップロードした画像（アバター、ワークスペースのロゴ、プロジェクトのアイコン）の保存。 |
| `USER_HUB` | Durable Object | 画面をリアルタイムに更新するための通知。ユーザーごとに WebSocket で送ります。通知がない間は休止するので、接続が開いたままでも、Durable Object の実行時間を消費するのは通知を送るときだけです。 |
| `EMAIL` | Email Service | メールの送信。Workers Paid プランで送信ドメインを登録するまでは動作しません。 |
| `INGEST_RATE_LIMITER` | レートリミッター | 外部から届くエージェント活動の受け付け回数を、資格情報ごとに 60 秒あたり 120 リクエストに制限。漏えいしたトークンで大量に送られても、D1 に負荷が集中しないようにします。 |
