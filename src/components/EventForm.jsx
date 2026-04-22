import React, { useEffect, useState } from "react";

const getDefaultForm = () => ({
  title: "",
  description: "",
  venue: "",
  start_date: new Date().toISOString().slice(0, 10),
  end_date: new Date().toISOString().slice(0, 10),
  category: "SIB",
});

export default function EventForm({
  categories,
  editingEvent,
  onCreate,
  onUpdate,
  onCancelEdit,
}) {
  const [form, setForm] = useState(getDefaultForm());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editingEvent) {
      setForm({
        title: editingEvent.title || "",
        description: editingEvent.description || "",
        venue: editingEvent.venue || "",
        start_date:
          editingEvent.start_date || new Date().toISOString().slice(0, 10),
        end_date:
          editingEvent.end_date || new Date().toISOString().slice(0, 10),
        category: editingEvent.category || "SIB",
      });
    } else {
      setForm(getDefaultForm());
    }
  }, [editingEvent]);

  function updateField(name, value) {
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (
      !form.title ||
      !form.description ||
      !form.venue ||
      !form.start_date ||
      !form.end_date
    ) {
      alert("Please complete all event fields.");
      return;
    }

    if (new Date(form.end_date) < new Date(form.start_date)) {
      alert("End date cannot be earlier than start date.");
      return;
    }

    setLoading(true);

    try {
      if (editingEvent) {
        await onUpdate(form);
      } else {
        await onCreate(form);
      }

      setForm(getDefaultForm());
    } catch (error) {
      alert(error.message || "Failed to save event.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="panel-card">
      <h3>{editingEvent ? "Update Event" : "Add Event"}</h3>

      <form className="event-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Title</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => updateField("title", e.target.value)}
            placeholder="Enter event title"
            required
          />
        </div>

        <div className="form-group">
          <label>Description</label>
          <textarea
            rows="4"
            value={form.description}
            onChange={(e) => updateField("description", e.target.value)}
            placeholder="Enter event description"
            required
          />
        </div>

        <div className="form-group">
          <label>Venue</label>
          <input
            type="text"
            value={form.venue}
            onChange={(e) => updateField("venue", e.target.value)}
            placeholder="Enter venue"
            required
          />
        </div>

        <div className="two-col-grid">
          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              value={form.start_date}
              onChange={(e) => updateField("start_date", e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              value={form.end_date}
              onChange={(e) => updateField("end_date", e.target.value)}
              required
            />
          </div>
        </div>

        <div className="form-group">
          <label>Category</label>
          <select
            value={form.category}
            onChange={(e) => updateField("category", e.target.value)}
          >
            {Object.keys(categories).map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="action-row">
          <button className="primary-btn" type="submit" disabled={loading}>
            {loading
              ? "Saving..."
              : editingEvent
              ? "Save Changes"
              : "Add Event"}
          </button>

          {editingEvent ? (
            <button
              className="ghost-btn"
              type="button"
              onClick={() => {
                setForm(getDefaultForm());
                onCancelEdit();
              }}
            >
              Cancel Edit
            </button>
          ) : null}
        </div>
      </form>
    </div>
  );
}