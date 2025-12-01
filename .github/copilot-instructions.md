# PM2.5 Map - AI Coding Instructions

## Project Overview
React 19 + TypeScript時系列可視化アプリケーション。CAMS（Copernicus Atmosphere Monitoring Service）のPM2.5予測データ（24時間分）をPMTiles（Terrain RGBエンコード）で配信し、MapLibre GLで可視化。ユーザーはスライダーで時刻を選択してレイヤーを切り替え。

## Architecture

### Data Flow
1. **PMTiles Protocol**: `useMap.ts`で`maplibregl.addProtocol("pmtiles", protocol.tile)`を実行してpmtilesプロトコルを登録
2. **24 Time Layers**: `public/styles/style.json`に24時間分のsource（`pm2p5_000`〜`pm2p5_023`、各sourceのURLは`pmtiles:///pm2p5-map/data/pm2p5_20251129_t{時刻}_3857_terrainrgb.pmtiles`）と、対応するlayer（`pm2p5-relief_000`〜`pm2p5-relief_023`、type: `color-relief`）を定義
3. **Layer Visibility Toggle**: `TimeSlider`でユーザーが時刻を選択 → `MapView`の`handleTimeChange`が`setTimeLayerVisibility(time)`を呼び出し → 全24レイヤーをループして`map.setLayoutProperty(layerId, 'visibility', 'none')`で非表示にしてから、選択レイヤーのみ`'visible'`に設定

### Component Structure & Responsibilities
- `App.tsx`: ルートコンポーネント、`MapView`のみレンダリング
- `MapView.tsx`: 地図コンテナ、`currentTime`状態管理、`Legend`と`TimeSlider`を配置、`handleTimeChange`でレイヤー切替
- `Legend.tsx`: PM2.5凡例（左上配置）、`useState`でトグル状態管理、スライドトグルボタンで表示/非表示切替
- `TimeSlider.tsx`: 時刻選択スライダー（min:0, max:23）、画面下部に配置、`onChange`で親に時刻を通知、レスポンシブ対応（モバイルでは時刻マーカー表示を12時間ごとに調整）
- `useMap.ts`: カスタムフック、MapLibre GL初期化（`useEffect`で1回のみ実行、依存配列`[]`）、`mapRef`でMapインスタンス保持、`setTimeLayerVisibility`関数をエクスポート

## Key Conventions

### Layer Naming Pattern
レイヤーIDは`pm2p5-relief_{3桁の時刻}`形式（例: `pm2p5-relief_001`、`pm2p5-relief_023`）。時刻インデックスは**必ず**3桁ゼロパディング（`timeIndex.toString().padStart(3, '0')`）で処理。source名も同様のパターン（`pm2p5_{3桁}`）。

### MapLibre GL Lifecycle（重要）
- `useMap`フックは**依存配列を空`[]`**にして地図を1度だけ初期化（React 19 Strict Modeでも2回目の初期化を防ぐ）
- `mapRef.current`でMapインスタンスを保持、コンポーネント再レンダリングで再初期化しない
- レイヤー可視性の変更は`map.setLayoutProperty(layerId, 'visibility', 'visible'|'none')`で実行
- `useEffect`のクリーンアップで`map.remove()`を必ず実行（メモリリーク防止）

### Styling & UI Patterns
- 各コンポーネントに対応する個別CSSファイル（`src/styles/legend.css`, `timeSlider.css`, `map.css`, `popup.css`）
- レスポンシブブレークポイント: `768px`（タブレット）、`480px`（スマートフォン）
- ダークモード: `@media (prefers-color-scheme: dark)`で自動切替、背景色や文字色を調整
- トグルボタン: `.legend-toggle`クラスでスライド式トグルスイッチを実装（`input[type="checkbox"]`を隠してカスタムスライダーを表示）

### Color Scale Definition（USA AQI基準）
PM2.5の色スケールは`Legend.tsx`の`colorStops`配列と`public/styles/style.json`の`color-relief-color`の両方で**同一の値**を定義：
```typescript
// Legend.tsx
{ value: 0, color: "rgba(146, 208, 80, 0.25)", label: "0 : Good" }
{ value: 12, color: "rgba(255, 255, 0, 0.40)", label: "12 : Moderate" }
{ value: 35, color: "rgba(255, 192, 0, 0.55)", label: "35 : Unhealthy for Sensitive Groups" }
{ value: 55, color: "rgba(255, 0, 0, 0.70)", label: "55 : Unhealthy" }
{ value: 150, color: "rgba(112, 48, 160, 0.80)", label: "150 : Very Unhealthy" }
{ value: 250, color: "rgba(192, 0, 0, 0.90)", label: "250+ : Hazardous" }
```
色スケールを変更する場合は両方のファイルを同期して更新する。

## Development Workflow

### Commands
```bash
npm run dev        # Vite開発サーバー起動（http://localhost:5173）
npm run build      # TypeScriptコンパイル（tsc -b） + Viteビルド
npm run preview    # ビルド結果をプレビュー（dist/をローカルサーバーで配信）
npm run deploy     # gh-pagesを使用してGitHub Pagesにデプロイ（predeploy → build → deploy）
npm run lint       # ESLintでコードチェック
```

### Deployment Configuration
- `vite.config.ts`: `base: "/pm2p5-map/"` をGitHub Pagesのリポジトリ名に合わせて設定（重要：PMTiles URLパスに影響）
- `package.json`: `homepage`フィールドで公開URL指定
- PMTilesファイルは`public/data/`に配置（Viteビルド時に自動的に`dist/data/`にコピーされる）
- GitHub Pages設定: リポジトリの`Settings > Pages > Source`で`gh-pages`ブランチを選択

### Adding New Time Layers（時刻数を変更する場合）
1. `public/data/`に新しい`.pmtiles`ファイル追加（命名: `pm2p5_YYYYMMDD_tHH_3857_terrainrgb.pmtiles`）
2. `public/styles/style.json`の`sources`セクションに新sourceを追加、`layers`セクションに新layer（type: `color-relief`）を追加
3. `useMap.ts`の`setTimeLayerVisibility`関数のループ範囲を調整（`for (let i = 0; i <= 23; i++)`の上限値を変更）
4. `TimeSlider.tsx`の`<input type="range" max="23" />`の`max`属性を調整
5. 色スケール定義（`color-relief-color`）は既存レイヤーからコピー

## Common Pitfalls & Troubleshooting

### PMTiles URL Path（重要）
- `style.json`内のPMTilesパスは`pmtiles:///pm2p5-map/data/pm2p5_20251129_t00_3857_terrainrgb.pmtiles`形式
- 先頭の`/pm2p5-map/`は`vite.config.ts`の`base`設定と**必ず一致**させる（GitHub Pagesのサブパス）
- ローカル開発では`pmtiles:///data/...`でも動作するが、本番では`base`パスが必要
- PMTilesプロトコルは`useMap.ts`の`maplibregl.addProtocol("pmtiles", ...)`で登録済み

### Layer Visibility Race Condition
- レイヤーの可視性を変更する前に`map.getLayer(layerId)`でレイヤー存在確認**必須**
- 地図初期化直後（`map.on('load')`前）はレイヤーがまだ読み込まれていない可能性
- `setTimeLayerVisibility`内で`if (map.getLayer(layerId))`でガード

### React 19 Strict Mode & Double Rendering
- 開発環境では`useEffect`が2回実行される（Strict Mode）
- `useMap`内のクリーンアップ処理（`return () => { map.remove(); }`）が重要（2回目の初期化でエラーを防ぐ）
- `mapRef.current`チェックで既に初期化済みの場合はスキップ

### Data Source
- データソース: CAMS（Copernicus Atmosphere Monitoring Service）global atmospheric composition forecasts
- データ形式: netCDF → Terrain RGB形式にエンコード → PMTiles形式で配信
- 更新方法: netCDFデータを処理してPMTilesを生成するスクリプトは別途管理（このリポジトリには含まれない）
