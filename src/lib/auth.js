const STORAGE_KEYS = {
  session: "calendar_local_session",
  profiles: "calendar_local_profiles",
  events: "calendar_local_events",
  audit: "calendar_local_audit",
};

const AUTHORIZED_ACCOUNT = {
  id: "local-admin-001",
  full_name: "Authorized User",
  email: "admin@gmail.com",
  password: "admin123",
  role: "admin",
};

function canUseStorage() {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function createId() {
  if (
    typeof crypto !== "undefined" &&
    crypto &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function readJSON(key, fallback) {
  if (!canUseStorage()) return fallback;

  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJSON(key, value) {
  if (!canUseStorage()) return;

  localStorage.setItem(key, JSON.stringify(value));
  window.dispatchEvent(new CustomEvent("calendar-storage-updated"));
}

function getStoredAuthorizedAccount() {
  const profiles = readJSON(STORAGE_KEYS.profiles, []);
  const stored = profiles.find((item) => item.id === AUTHORIZED_ACCOUNT.id);

  return (
    stored || {
      id: AUTHORIZED_ACCOUNT.id,
      full_name: AUTHORIZED_ACCOUNT.full_name,
      email: AUTHORIZED_ACCOUNT.email,
      password: AUTHORIZED_ACCOUNT.password,
      role: AUTHORIZED_ACCOUNT.role,
      last_login: null,
    }
  );
}

function initializeLocalData() {
  if (!canUseStorage()) return;

  const profiles = readJSON(STORAGE_KEYS.profiles, null);

  if (!profiles || !Array.isArray(profiles) || profiles.length === 0) {
    writeJSON(STORAGE_KEYS.profiles, [
      {
        id: AUTHORIZED_ACCOUNT.id,
        full_name: AUTHORIZED_ACCOUNT.full_name,
        email: AUTHORIZED_ACCOUNT.email,
        password: AUTHORIZED_ACCOUNT.password,
        role: AUTHORIZED_ACCOUNT.role,
        last_login: null,
      },
    ]);
  } else {
    const repairedProfiles = profiles.map((item) =>
      item.id === AUTHORIZED_ACCOUNT.id
        ? {
            ...item,
            full_name: item.full_name || AUTHORIZED_ACCOUNT.full_name,
            email: item.email || AUTHORIZED_ACCOUNT.email,
            password: item.password || AUTHORIZED_ACCOUNT.password,
            role: item.role || AUTHORIZED_ACCOUNT.role,
          }
        : item
    );

    writeJSON(STORAGE_KEYS.profiles, repairedProfiles);
  }

  const events = readJSON(STORAGE_KEYS.events, null);
  if (!Array.isArray(events)) {
    writeJSON(STORAGE_KEYS.events, []);
  }

  const audit = readJSON(STORAGE_KEYS.audit, null);
  if (!Array.isArray(audit)) {
    writeJSON(STORAGE_KEYS.audit, []);
  }
}

initializeLocalData();

export async function signInUser({ email, password }) {
  const authorized = getStoredAuthorizedAccount();

  if (
    email.trim().toLowerCase() !== authorized.email.toLowerCase() ||
    password !== authorized.password
  ) {
    throw new Error("Invalid email or password for the authorized local account.");
  }

  const session = {
    id: authorized.id,
    full_name: authorized.full_name,
    email: authorized.email,
    password: authorized.password,
    role: authorized.role,
    login_at: new Date().toISOString(),
  };

  writeJSON(STORAGE_KEYS.session, session);

  const profiles = readJSON(STORAGE_KEYS.profiles, []);
  const nextProfiles = profiles.map((item) =>
    item.id === authorized.id
      ? {
          ...item,
          full_name: authorized.full_name,
          email: authorized.email,
          password: authorized.password,
          role: authorized.role,
          last_login: new Date().toISOString(),
        }
      : item
  );

  writeJSON(STORAGE_KEYS.profiles, nextProfiles);

  return session;
}

export async function updateAuthorizedProfile(payload) {
  const profiles = readJSON(STORAGE_KEYS.profiles, []);
  const current = getStoredAuthorizedAccount();

  const updatedProfile = {
    ...current,
    full_name: payload.full_name?.trim() || current.full_name,
    email: payload.email?.trim() || current.email,
    password: payload.password || current.password,
    role: payload.role || current.role,
  };

  const nextProfiles = profiles.map((item) =>
    item.id === current.id ? { ...item, ...updatedProfile } : item
  );

  writeJSON(STORAGE_KEYS.profiles, nextProfiles);

  const currentSession = readJSON(STORAGE_KEYS.session, null);
  if (currentSession && currentSession.id === current.id) {
    writeJSON(STORAGE_KEYS.session, {
      ...currentSession,
      full_name: updatedProfile.full_name,
      email: updatedProfile.email,
      password: updatedProfile.password,
      role: updatedProfile.role,
    });
  }

  return updatedProfile;
}

export async function signOutUser() {
  if (!canUseStorage()) return;
  localStorage.removeItem(STORAGE_KEYS.session);
  window.dispatchEvent(new CustomEvent("calendar-storage-updated"));
}

export async function getCurrentSessionProfile() {
  return readJSON(STORAGE_KEYS.session, null);
}

export async function fetchProfiles() {
  return readJSON(STORAGE_KEYS.profiles, []);
}

export async function fetchEvents() {
  return readJSON(STORAGE_KEYS.events, []);
}

export async function createEvent(payload) {
  const events = readJSON(STORAGE_KEYS.events, []);

  const newEvent = {
    id: createId(),
    ...payload,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const nextEvents = [...events, newEvent];
  writeJSON(STORAGE_KEYS.events, nextEvents);

  return newEvent;
}

export async function updateEventById(id, payload) {
  const events = readJSON(STORAGE_KEYS.events, []);
  let updatedEvent = null;

  const nextEvents = events.map((item) => {
    if (item.id !== id) return item;

    updatedEvent = {
      ...item,
      ...payload,
      updated_at: new Date().toISOString(),
    };

    return updatedEvent;
  });

  writeJSON(STORAGE_KEYS.events, nextEvents);
  return updatedEvent;
}

export async function deleteEventById(id) {
  const events = readJSON(STORAGE_KEYS.events, []);
  const nextEvents = events.filter((item) => item.id !== id);
  writeJSON(STORAGE_KEYS.events, nextEvents);
}

export async function fetchAuditLogs() {
  return readJSON(STORAGE_KEYS.audit, []);
}

export async function addAuditLog(payload) {
  const logs = readJSON(STORAGE_KEYS.audit, []);

  const newLog = {
    id: createId(),
    ...payload,
    created_at: new Date().toISOString(),
  };

  const nextLogs = [newLog, ...logs];
  writeJSON(STORAGE_KEYS.audit, nextLogs);

  return newLog;
}