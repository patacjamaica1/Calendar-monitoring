import React from "react";
import { formatDateTime } from "../lib/date";

export default function AuditTrail({ logs }) {
  return (
    <div className="panel-card">
      <h3>Logs History </h3>
      <p className="section-subtitle">
        Users can monitor all changes in the system.
      </p>

      <div className="audit-list">
        {logs.length === 0 ? (
          <div className="empty-state">No activity logs yet.</div>
        ) : null}

        {logs.map((log) => (
          <div className="audit-item" key={log.id}>
            <div className="audit-top-row">
              <strong>{log.action}</strong>
              <span>{formatDateTime(log.created_at)}</span>
            </div>
            <p>{log.details}</p>
            <small>By: {log.actor_name}</small>
          </div>
        ))}
      </div>
    </div>
  );
}