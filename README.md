# PM2.5 Map

24時間分のPM2.5データを時系列で可視化するWebアプリケーション。MapLibre GLとPMTilesを使用して、軽量かつ高速なインタラクティブマップを実現しています。

## 特徴

- **時系列データ可視化**: 24時間分（00:00〜23:00）のPM2.5濃度データをスライダーで切り替え
- **PMTiles形式**: 効率的なタイル配信により高速な地図表示を実現
- **レスポンシブデザイン**: デスクトップ、タブレット、スマートフォンに対応
- **ダークモード対応**: システムの設定に応じて自動切り替え
- **視覚的な凡例**: PM2.5濃度を6段階の色で表示、トグルボタンで表示/非表示切替

## デモ

https://hirofumikanda.github.io/pm2p5-map

## PM2.5濃度の色分け

- 🟢 **0 μg/m³**: Good（良好）
- 🟡 **12 μg/m³**: Moderate（普通）
- 🟠 **35 μg/m³**: Unhealthy for Sensitive Groups（敏感なグループには不健康）
- 🔴 **55 μg/m³**: Unhealthy（不健康）
- 🟣 **150 μg/m³**: Very Unhealthy（非常に不健康）
- 🔴 **250+ μg/m³**: Hazardous（危険）

※米国の環境基準で評価

## 開発環境のセットアップ

### インストール

```bash
# リポジトリをクローン
git clone https://github.com/hirofumikanda/pm2p5-map.git
cd pm2p5-map

# 依存パッケージをインストール
npm install
```

### 開発サーバーの起動

```bash
npm run dev
```

ブラウザで `http://localhost:5173` を開きます。

## プロジェクト構造

```
pm2p5-map/
├── public/
│   ├── data/              # PMTilesファイル（24時間分）
│   └── styles/
│       └── style.json     # MapLibre GLスタイル定義
├── src/
│   ├── components/
│   │   ├── Legend.tsx     # 凡例コンポーネント
│   │   ├── MapView.tsx    # 地図表示コンポーネント
│   │   └── TimeSlider.tsx # 時刻選択スライダー
│   ├── hooks/
│   │   └── useMap.ts      # 地図初期化とレイヤー制御
│   ├── styles/            # CSSファイル
│   ├── App.tsx
│   └── main.tsx
├── vite.config.ts         # Vite設定
└── package.json
```

## データソース

PM2.5データは[CAMS global atmospheric composition forecasts](https://ads.atmosphere.copernicus.eu/datasets/cams-global-atmospheric-composition-forecasts)から取得・加工しています。

- データ日時: 2025年11月29日00:00 UTC
- 経過時間: 1時間ごと（00:00〜23:00 UTC）
- データ形式: netCDF

## ライセンス

このプロジェクトはMITライセンスの下で公開されています。
