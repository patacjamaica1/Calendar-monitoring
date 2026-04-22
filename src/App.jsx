import React, { useEffect, useMemo, useState } from "react";
import LoginPage from "./components/LoginPage";
import Dashboard from "./components/Dashboard";
import { getCurrentSessionProfile, signOutUser } from "./lib/auth";
import { subscribeToEventChanges } from "./hooks/useRealtimeEvents";

export default function App() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let mounted = true;

    async function loadSession() {
      try {
        const result = await getCurrentSessionProfile();
        if (mounted) {
          setProfile(result);
        }
      } catch (error) {
        console.error("Failed to load local session:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadSession();

    return () => {
      mounted = false;
    };
  }, [refreshKey]);

  useEffect(() => {
    const unsubscribe = subscribeToEventChanges(() => {
      setRefreshKey((prev) => prev + 1);
    });

    return () => {
      unsubscribe?.();
    };
  }, []);

  const content = useMemo(() => {
    if (loading) {
      return (
        <div className="loading-screen">
          <div className="spinner" />
          <p>Loading calendar monitoring system...</p>
        </div>
      );
    }

    if (!profile) {
      return (
        <LoginPage onLoginSuccess={() => setRefreshKey((prev) => prev + 1)} />
      );
    }

    return (
      <Dashboard
        profile={profile}
        onLogout={async () => {
          await signOutUser();
          setProfile(null);
        }}
      />
    );
  }, [loading, profile]);

  return <>{content}</>;
}