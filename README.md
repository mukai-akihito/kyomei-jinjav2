# KYOMEI JINJA - Emotion Observatory

SNSの公開トレンドと投稿感情を、発光する文字・星座・流星・オーロラとして観測する3Dメタバース神社のMVPです。Mastodon、Misskey、Hacker Newsの認証不要公開APIを集約し、取得失敗時はデモデータへ自動的に切り替わります。

## 起動方法

```bash
npm install
npm run dev
```

ブラウザで `http://localhost:3000` を開いてください。

本番ビルド:

```bash
npm run build
npm start
```

## Netlify

ZIPを展開してGitリポジトリへ追加し、Netlifyの「Import an existing project」から接続してください。ZIP直下に `package.json` と `netlify.toml` が入っています。

- Build command: `npm run build`
- Publish directory: `.next`
- Next.js Runtime: Netlifyが自動検出
- Node.js: 22

このアプリは動的な `/api/trends` を利用するため、静的ファイルの手動ドラッグ＆ドロップではなく、Git連携によるビルドデプロイを使用してください。

### 旧Next.jsプラグインが登録されている場合

Netlify管理画面の `Project configuration > Build & deploy > Build plugins` で、`@netlify/plugin-nextjs` バージョン4をアンインストールしてください。現行NetlifyはOpenNextアダプターを自動適用するため、手動登録は不要です。

## 操作

- `WASD` / 矢印キー: 境内を移動
- マウスドラッグ: 視点移動
- 星をクリック: トレンドまたは願いの詳細を表示
- 画面下のフォーム: 願いを新しい星として奉納
- スマートフォン: 左下の簡易移動ボタンと画面ドラッグ

## 実装機能

- 鳥居、参道、灯籠、拝殿、木々、霧、月、星空を含む3D神社
- 話題量と感情に応じて大小・色・光彩が変わるワードクラウド型トレンド星
- mstdn.jp / mastodon.social / techhub.social / mastodon.art の公開トレンド集約
- misskey.io の公開ローカルタイムラインから頻出語を抽出
- Hacker News公式APIの上位投稿から頻出語と反応量を抽出
- 5分ごとの自動更新とLIVE / DEMO表示
- 関連ワードを結ぶ「未来不安座」「希望座」
- 急上昇ワードを表示するランダム流星群
- 支配的な感情に連動するオーロラ
- 現在の感情指数HUD
- 星の詳細パネル
- 願い投稿とローカルストレージ保存
- PC / スマートフォン向け簡易操作

## 主な構成

```text
app/
  page.tsx                 # データ取得とトップページ
  globals.css              # 全体スタイル
components/
  ObservatoryApp.tsx       # UIと3D空間の統合
  scene/                   # Three.js / React Three Fiber
  ui/                      # HUD、詳細、投稿、モバイル操作
data/
  mockTrends.ts            # ダミートレンド・感情指数
lib/
  trendService.ts          # データ取得インターフェース
  prayerStorage.ts         # 願いの保存層
  emotions.ts              # 感情の色・表示定義
types/
  index.ts                 # 共通型
```

## X API接続方針

`lib/trendService.ts` の `TrendProvider` を境界としているため、現在の無料Mastodon集約からX APIへ、UIや3D表現を変更せずにデータソースを交換できます。

1. `XTrendProvider` を追加し、X APIからトレンド候補と投稿を取得
2. APIキーはVercel Environment Variablesで管理し、取得処理はServer ComponentまたはRoute Handler内だけで実行
3. GPTなどの分類器で投稿を6感情へ正規化
4. 集計結果を `TrendSnapshot` 形式に変換
5. API制限対策としてVercel Cron + Supabaseにスナップショットを保存
6. フロントは保存済み最新スナップショットを取得

願い投稿は、`prayerStorage.ts` と同じインターフェースを持つSupabase版リポジトリへ置き換える想定です。公開投稿ではモデレーション、レート制限、匿名ID、削除方針も追加してください。
