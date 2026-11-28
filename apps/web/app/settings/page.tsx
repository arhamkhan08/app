"use client";

import Link from "next/link";
import { useState } from "react";
import { apiRequest, clearAccessToken, getAccessToken } from "../../lib/api";

export default function SettingsPage() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const authenticated = Boolean(getAccessToken());

  async function logout() {
    setBusy(true);
    setError("");
    try {
      await apiRequest("/auth/logout", { method: "POST" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not finish signing out.");
    } finally {
      clearAccessToken();
      window.location.assign("/login");
    }
  }

  return (
    <main className="formShell">
      <Link className="backLink" href="/">← Home</Link>
      <section className="formCard">
        <p className="eyebrow">Account</p>
        <h1>Settings</h1>
        {authenticated ? (
          <>
            <p className="lead">Manage your current Decision Studio session.</p>
            {error ? <p className="formError">{error}</p> : null}
            <button className="dangerButton" type="button" onClick={logout} disabled={busy}>
              {busy ? "Signing out..." : "Sign out"}
            </button>
          </>
        ) : (
          <>
            <p className="lead">You are currently signed out.</p>
            <Link className="primaryButton" href="/login">Sign in</Link>
          </>
        )}
      </section>
    </main>
  );
}
