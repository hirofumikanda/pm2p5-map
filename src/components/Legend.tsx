import React, { useState } from "react";
import "../styles/legend.css";

const Legend: React.FC = () => {
  const [isOpen, setIsOpen] = useState(true);

  const colorStops = [
    { value: 0, color: "rgba(0,0,0,0)", label: "0 : Good" },
    { value: 12, color: "rgba(146, 208, 80, 0.25)", label: "12 : Moderate" },
    { value: 35, color: "rgba(255, 192, 0, 0.55)", label: "35 : Unhealthy for Sensitive Groups" },
    { value: 55, color: "rgba(255, 0, 0, 0.70)", label: "55 : Unhealthy" },
    { value: 150, color: "rgba(112, 48, 160, 0.80)", label: "150 : Very Unhealthy" },
    { value: 250, color: "rgba(192, 0, 0, 0.90)", label: "250+ : Hazardous" },
  ];

  return (
    <div className="legend">
      <div className="legend-header">
        <div className="legend-title">PM2.5 (μg/m³)</div>
        <label className="legend-toggle">
          <input
            type="checkbox"
            checked={isOpen}
            onChange={(e) => setIsOpen(e.target.checked)}
          />
          <span className="legend-toggle-slider"></span>
        </label>
      </div>
      {isOpen && (
        <div className="legend-scale">
          {colorStops.map((stop, index) => (
            <div key={index} className="legend-item">
              <div 
                className="legend-color" 
                style={{ backgroundColor: stop.color }}
              />
              <div className="legend-label">{stop.label}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Legend;
