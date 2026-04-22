import React, { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { buildMonthGrid, formatDateLong, isDateInRange } from "../lib/date";

export default function CalendarGrid({
  currentMonth,
  setCurrentMonth,
  events,
  categories,
  onSelectEvent,
}) {
  const cells = useMemo(() => buildMonthGrid(currentMonth), [currentMonth]);
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>Calendar Overview</h3>
          <p>Displayed activities are visible before encoding a new event.</p>
        </div>

        <div className="month-controls">
          <button
            type="button"
            onClick={() =>
              setCurrentMonth(
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1)
              )
            }
          >
            <ChevronLeft size={16} />
          </button>

          <strong>
            {currentMonth.toLocaleDateString(undefined, {
              month: "long",
              year: "numeric",
            })}
          </strong>

          <button
            type="button"
            onClick={() =>
              setCurrentMonth(
                new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1)
              )
            }
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="weekday-row">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div key={day} className="weekday-cell">
            {day}
          </div>
        ))}
      </div>

      <div className="calendar-grid">
        {cells.map((cell, index) => {
          const dayKey = cell ? cell.toISOString().slice(0, 10) : null;

          const dayEvents = cell
            ? events.filter((item) =>
                isDateInRange(dayKey, item.start_date, item.end_date)
              )
            : [];

          return (
            <div
              key={index}
              className={`calendar-cell ${dayKey === today ? "today" : ""} ${
                !cell ? "empty" : ""
              }`}
            >
              {cell ? (
                <>
                  <div className="cell-header">
                    <span>{cell.getDate()}</span>
                    {dayEvents.length ? <small>{dayEvents.length}</small> : null}
                  </div>

                  <div className="event-chip-list">
                    {dayEvents.slice(0, 3).map((event) => {
                      const meta = categories[event.category] || {
                        color: "#cbd5e1",
                        text: "#111827",
                      };

                      return (
                        <button
                          key={`${event.id}-${dayKey}`}
                          type="button"
                          className="event-chip"
                          style={{
                            backgroundColor: meta.color,
                            color: meta.text,
                          }}
                          title={`${event.title} • ${formatDateLong(
                            event.start_date
                          )} to ${formatDateLong(event.end_date)}`}
                          onClick={() => onSelectEvent(event)}
                        >
                          {event.title}
                        </button>
                      );
                    })}

                    {dayEvents.length > 3 ? (
                      <div className="more-chip">
                        +{dayEvents.length - 3} more
                      </div>
                    ) : null}
                  </div>
                </>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}