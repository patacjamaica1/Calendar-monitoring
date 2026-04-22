import React, { useEffect, useMemo, useState } from "react";
import {
  Bell,
  LogOut,
  Users,
  CalendarDays,
  RefreshCw,
  PlusSquare,
  ListTodo,
  UserCircle2,
  FileClock,
  Pencil,
  Save,
  X,
} from "lucide-react";
import Legend from "./Legend";
import CalendarGrid from "./CalendarGrid";
import EventForm from "./EventForm";
import EventList from "./EventList";
import AuditTrail from "./AuditTrail";
import useInactivityLogout from "../hooks/useInactivityLogout";
import {
  addAuditLog,
  createEvent,
  deleteEventById,
  fetchAuditLogs,
  fetchEvents,
  fetchProfiles,
  updateAuthorizedProfile,
  updateEventById,
} from "../lib/auth";
import {
  requestNotificationPermission,
  showBrowserNotification,
} from "../lib/date";

export const CATEGORY_META = {
  SIB: { color: "#e9e170", text: "#1f2937" },
  EDES: { color: "#359b46", text: "#ffffff" },
  CRFPSP: { color: "#3b82f6", text: "#ffffff" },
  "M&E": { color: "#ef4444", text: "#ffffff" },
  SPLIT: { color: "#f97316", text: "#ffffff" },
  IPARC: { color: "#8b5cf6", text: "#ffffff" },
  "Other Agencies": { color: "#f9a8d4", text: "#1f2937" },
  Holiday: { color: "#8b5e3c", text: "#ffffff" },
};


const MENU_ITEMS = [
  { key: "calendar", label: "Calendar", icon: CalendarDays },
  { key: "add", label: "Add Event", icon: PlusSquare },
  { key: "activities", label: "Upcoming", icon: ListTodo },
  { key: "account", label: "User Account", icon: UserCircle2 },
  { key: "audit", label: "History", icon: FileClock },
];

export default function Dashboard({ profile, onLogout }) {
  const [events, setEvents] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [editingEvent, setEditingEvent] = useState(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [refreshing, setRefreshing] = useState(false);
  const [activeView, setActiveView] = useState("calendar");

  const [isEditingAccount, setIsEditingAccount] = useState(false);
  const [accountForm, setAccountForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "admin",
  });

  useInactivityLogout({
    isActive: Boolean(profile),
    hours: 10,
    onLogout,
  });

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const firstUser = profiles[0];
    if (firstUser && !isEditingAccount) {
      setAccountForm({
        full_name: firstUser.full_name || "",
        email: firstUser.email || "",
        password: firstUser.password || "",
        role: firstUser.role || "admin",
      });
    }
  }, [profiles, isEditingAccount]);

  async function loadData() {
    setRefreshing(true);
    try {
      const [eventRows, auditRows, profileRows] = await Promise.all([
        fetchEvents(),
        fetchAuditLogs(),
        fetchProfiles(),
      ]);

      setEvents(eventRows);
      setAuditLogs(auditRows);
      setProfiles(profileRows);
    } catch (error) {
      console.error("Failed to load local dashboard data:", error);
    } finally {
      setRefreshing(false);
    }
  }

  const mergedEvents = useMemo(() => {
  return [...events].sort(
    (a, b) => new Date(a.start_date) - new Date(b.start_date)
  );
}, [events]);

  async function writeAudit(action, details) {
    await addAuditLog({
      action,
      actor_name: profile.full_name,
      details,
    });
    setAuditLogs(await fetchAuditLogs());
  }

  async function handleCreateEvent(payload) {
    const saved = await createEvent({
      ...payload,
      created_by_name: profile.full_name,
      updated_by_name: profile.full_name,
    });

    await writeAudit("CREATE_EVENT", `Created event: ${saved.title}`);
    showBrowserNotification(
      "New calendar event",
      `${profile.full_name} created ${saved.title}.`
    );
    setActiveView("activities");
    await loadData();
  }

  async function handleUpdateEvent(payload) {
    if (!editingEvent) return;

    await updateEventById(editingEvent.id, {
      ...payload,
      updated_by_name: profile.full_name,
      updated_at: new Date().toISOString(),
    });

    await writeAudit("UPDATE_EVENT", `Updated event: ${payload.title}`);
    showBrowserNotification(
      "Event updated",
      `${profile.full_name} updated ${payload.title}.`
    );
    setEditingEvent(null);
    setActiveView("activities");
    await loadData();
  }

  async function handleDeleteEvent(id) {
    const found = mergedEvents.find((item) => item.id === id);
    if (!found || String(found.id).startsWith("seed-")) return;

    const confirmed = window.confirm(`Delete event: ${found.title}?`);
    if (!confirmed) return;

    await deleteEventById(id);
    await writeAudit("DELETE_EVENT", `Deleted event: ${found.title}`);
    showBrowserNotification(
      "Event deleted",
      `${profile.full_name} deleted ${found.title}.`
    );
    await loadData();
  }

  async function handleSaveAccount() {
    if (!accountForm.full_name || !accountForm.email || !accountForm.password) {
      alert("Please complete the account fields.");
      return;
    }

    await updateAuthorizedProfile(accountForm);
    await writeAudit("UPDATE_ACCOUNT", "Updated user account details.");
    setIsEditingAccount(false);
    await loadData();
  }

  function handleCancelAccountEdit() {
    const firstUser = profiles[0];
    if (firstUser) {
      setAccountForm({
        full_name: firstUser.full_name || "",
        email: firstUser.email || "",
        password: firstUser.password || "",
        role: firstUser.role || "admin",
      });
    }
    setIsEditingAccount(false);
  }

  async function handleManualLogout() {
    await writeAudit("LOGOUT", "User logged out.");
    await onLogout();
  }

  function renderAccountPanel() {
    const currentUser = profiles[0];

    return (
      <div className="panel-card">
        <div className="account-card-header">
          <div>
            <h3>User Account</h3>
            <p className="section-subtitle">
              Edit the authorized local account details.
            </p>
          </div>

          {!isEditingAccount ? (
            <button
              type="button"
              className="ghost-btn"
              onClick={() => setIsEditingAccount(true)}
            >
              <Pencil size={16} />
              Edit
            </button>
          ) : null}
        </div>

        {currentUser ? (
          isEditingAccount ? (
            <div className="account-editor">
              <div className="account-grid">
                <div className="form-group">
                  <label>Full Name</label>
                  <input
                    type="text"
                    value={accountForm.full_name}
                    onChange={(e) =>
                      setAccountForm((prev) => ({
                        ...prev,
                        full_name: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Email</label>
                  <input
                    type="email"
                    value={accountForm.email}
                    onChange={(e) =>
                      setAccountForm((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Password</label>
                  <input
                    type="text"
                    value={accountForm.password}
                    onChange={(e) =>
                      setAccountForm((prev) => ({
                        ...prev,
                        password: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-group">
                  <label>Role</label>
                  <select
                    value={accountForm.role}
                    onChange={(e) =>
                      setAccountForm((prev) => ({
                        ...prev,
                        role: e.target.value,
                      }))
                    }
                  >
                    <option value="admin">admin</option>
                    <option value="user">user</option>
                  </select>
                </div>
              </div>

              <div className="action-row">
                <button
                  type="button"
                  className="primary-btn"
                  onClick={handleSaveAccount}
                >
                  <Save size={16} />
                  Save
                </button>

                <button
                  type="button"
                  className="ghost-btn"
                  onClick={handleCancelAccountEdit}
                >
                  <X size={16} />
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="user-list">
              <div className="user-item" key={currentUser.id}>
                <div>
                  <strong>{currentUser.full_name}</strong>
                  <p>{currentUser.email}</p>
                  <p>Password: {currentUser.password}</p>
                </div>
                <span className="pill neutral">{currentUser.role}</span>
              </div>
            </div>
          )
        ) : (
          <div className="empty-state">No account found.</div>
        )}
      </div>
    );
  }

  function renderActivePanel() {
    switch (activeView) {
      case "calendar":
        return (
          <div className="content-stack">
            <Legend categories={CATEGORY_META} />
            <CalendarGrid
              currentMonth={currentMonth}
              setCurrentMonth={setCurrentMonth}
              events={mergedEvents}
              categories={CATEGORY_META}
              onSelectEvent={setSelectedEvent}
            />
          </div>
        );

      case "add":
        return (
          <EventForm
            categories={CATEGORY_META}
            editingEvent={editingEvent}
            onCreate={handleCreateEvent}
            onUpdate={handleUpdateEvent}
            onCancelEdit={() => setEditingEvent(null)}
          />
        );

      case "activities":
        return (
          <EventList
            events={mergedEvents}
            categories={CATEGORY_META}
            onEdit={(event) => {
              if (String(event.id).startsWith("seed-")) {
                alert("Reference events are for viewing only.");
                return;
              }
              setEditingEvent(event);
              setSelectedEvent(event);
              setActiveView("add");
            }}
            onDelete={handleDeleteEvent}
          />
        );

      case "account":
        return renderAccountPanel();

      case "audit":
        return <AuditTrail logs={auditLogs} />;

      default:
        return null;
    }
  }

  return (
    <div className="dashboard-page">
      <header className="topbar">
        <div>
          <h1>Calendar Event Dashboard</h1>
          <p>
            Logged in as <strong>{profile.full_name}</strong> ({profile.role}) •{" "}
            {profile.email}
          </p>
        </div>

        <div className="topbar-actions">
          <button className="ghost-btn" onClick={loadData} disabled={refreshing}>
            <RefreshCw size={16} />
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>

          <button className="danger-btn" onClick={handleManualLogout}>
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <div className="summary-grid">
        <div className="summary-card">
          <CalendarDays size={18} />
          <div>
            <span>Total Events</span>
            <strong>{mergedEvents.length}</strong>
          </div>
        </div>

        <div className="summary-card">
          <Bell size={18} />
          <div>
            <span>Logs</span>
            <strong>{auditLogs.length}</strong>
          </div>
        </div>

        <div className="summary-card">
          <Users size={18} />
          <div>
            <span>Authorized User</span>
            <strong>{profiles.length}</strong>
          </div>
        </div>
      </div>

      <div className="dashboard-layout">
        <aside className="dashboard-menu panel-card">
          <div className="dashboard-menu-header">
            <h3>Menu</h3>
            <p>Open one section at a time.</p>
          </div>

          <div className="dashboard-menu-list">
            {MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.key;

              return (
                <button
                  key={item.key}
                  type="button"
                  className={`menu-item ${isActive ? "active" : ""}`}
                  onClick={() => setActiveView(item.key)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="dashboard-content">{renderActivePanel()}</section>
      </div>

      {selectedEvent ? (
        <div className="modal-overlay" onClick={() => setSelectedEvent(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h3>{selectedEvent.title}</h3>
                <p>{selectedEvent.category}</p>
              </div>
              <button
                className="ghost-btn"
                onClick={() => setSelectedEvent(null)}
              >
                Close
              </button>
            </div>

            <div className="detail-list">
              <div className="detail-row">
                <label>Description</label>
                <span>{selectedEvent.description}</span>
              </div>

              <div className="detail-row">
                <label>Venue</label>
                <span>{selectedEvent.venue}</span>
              </div>

              <div className="detail-row">
                <label>Date Range</label>
                <span>
                  {selectedEvent.start_date} to {selectedEvent.end_date}
                </span>
              </div>

              <div className="detail-row">
                <label>Created By</label>
                <span>{selectedEvent.created_by_name || "System"}</span>
              </div>

              <div className="detail-row">
                <label>Updated By</label>
                <span>{selectedEvent.updated_by_name || "System"}</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}