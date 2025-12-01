import React, { useState, useCallback } from "react";
import { useMap } from "../hooks/useMap";
import TimeSlider from "./TimeSlider";
import Legend from "./Legend";
import "../styles/map.css";
import "../styles/popup.css";

const MapView: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(0);
  const { 
    mapContainerRef,
    setTimeLayerVisibility
  } = useMap();

  const handleTimeChange = useCallback(async (time: number) => {
    setCurrentTime(time);
    await setTimeLayerVisibility(time);
  }, [setTimeLayerVisibility]);

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh' }}>
      <div 
        ref={mapContainerRef} 
        style={{ width: "100%", height: "100%" }} 
      />
      <Legend />
      <TimeSlider 
        currentTime={currentTime}
        onTimeChange={handleTimeChange}
      />
    </div>
  );
};

export default MapView;
