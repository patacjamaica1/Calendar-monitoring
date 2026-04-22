import React from "react";
import { Pencil, Trash2, MapPin, CalendarDays } from "lucide-react";
import { formatDateLong } from "../lib/date";

export default function EventList({ events, categories, onEdit, onDelete }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Upcoming</h3>
          <p>Reference activities and saved events appear here.</p>
        </div>
        <span className="pill neutral">{events.length} total</span>
      </div>

      <div className="event-list">
        {events.map((event) => {
          const meta = categories[event.category] || {
            color: "#cbd5e1",
            text: "#111827",
          };

          const isReference = String(event.id).startsWith("seed-");

          const eventEnd = new Date(event.end_date);
          eventEnd.setHours(0, 0, 0, 0);

          const isPast = eventEnd < today;

          return (
            <div className="event-card" key={event.id}>
              <div className="event-main">
                <div className="event-title-row">
                  <h4>{event.title}</h4>

                  <span
                    className="pill"
                    style={{
                      backgroundColor: meta.color,
                      color: meta.text,
                    }}
                  >
                    {event.category}
                  </span>

                  <span className={`pill ${isPast ? "past-pill" : "upcoming-pill"}`}>
                    {isPast ? "Past" : "Upcoming"}
                  </span>

                  {isReference ? (
                    <span className="pill neutral">Reference</span>
                  ) : null}
                </div>

                <p>{event.description}</p>

                <div className="event-meta-row">
                  <span>
                    <MapPin size={14} /> {event.venue}
                  </span>

                  <span>
                    <CalendarDays size={14} />{" "}
                    {formatDateLong(event.start_date)} -{" "}
                    {formatDateLong(event.end_date)}
                  </span>
                </div>
              </div>

              {!isReference ? (
                <div className="event-actions">
                  <button
                    type="button"
                    className="ghost-btn"
                    onClick={() => onEdit(event)}
                  >
                    <Pencil size={15} /> Edit
                  </button>

                  <button
                    type="button"
                    className="danger-btn"
                    onClick={() => onDelete(event.id)}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}