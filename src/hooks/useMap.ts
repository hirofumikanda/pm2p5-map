import { useEffect, useRef, useCallback } from "react";
import maplibregl from "maplibre-gl";
import { Protocol } from "pmtiles";

export const useMap = () => {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  // レイヤーの可視性を制御する関数
  const setTimeLayerVisibility = useCallback((timeIndex: number) => {
    const map = mapRef.current;
    if (!map) return;

    // 全ての時刻レイヤーを非表示にする
    for (let i = 0; i <= 23; i++) {
      const timeStr = i.toString().padStart(3, '0');
      const pm2p5LayerId = `pm2p5-relief_${timeStr}`;

      // レイヤーが存在する場合のみ可視性を設定
      if (map.getLayer(pm2p5LayerId)) {
        map.setLayoutProperty(pm2p5LayerId, 'visibility', 'none');
      }
    }

    // 選択された時刻のレイヤーを表示する
    const selectedTimeStr = timeIndex.toString().padStart(3, '0');
    const selectedPm2p5LayerId = `pm2p5-relief_${selectedTimeStr}`;

    if (map.getLayer(selectedPm2p5LayerId)) {
      map.setLayoutProperty(selectedPm2p5LayerId, 'visibility', 'visible');
    }
  }, []);

  // 地図の初期化（一度だけ実行）
  useEffect(() => {
    const protocol = new Protocol();
    maplibregl.addProtocol("pmtiles", protocol.tile);

    const map = new maplibregl.Map({
      container: mapContainerRef.current!,
      style: "styles/style.json",
      center: [139.8, 35.9],
      zoom: 2,
      minZoom: 0,
      pitch: 0,
      hash: true,
    });

    mapRef.current = map;

    map.addControl(new maplibregl.NavigationControl(), "top-right");

    return () => {
      map.remove();
    };
  }, []); // 依存関係を空にして一度だけ実行

  return { 
    mapContainerRef, 
    mapRef,
    setTimeLayerVisibility
  };
};
