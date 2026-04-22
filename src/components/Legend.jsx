import React from "react";

export default function Legend({ categories }) {
  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Legendary Activities / Category Legend</h3>
          <p>Category colors used in the dashboard.</p>
        </div>
      </div>

      <div className="legend-wrap">
        {Object.entries(categories).map(([name, meta]) => (
          <div
            key={name}
            className="legend-item"
            style={{ backgroundColor: meta.color, color: meta.text }}
          >
            {name}
          </div>
        ))}
      </div>
    </div>
  );
}