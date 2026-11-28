"use client";

import { useEffect, useState } from "react";
import { apiRequest, getAccessToken } from "../lib/api";

type DecisionSummary = {
  id: string;
  title: string;
  status: string;
  updatedAt: string;
  _count: { options: number };
};

export default function Home() {
  const [decisions, setDecisions] = useState<DecisionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getAccessToken()) {
      setLoading(false);
      return;
    }

    apiRequest<DecisionSummary[]>("/decisions")
      .then(setDecisions)
      .catch((caught) =>
        setError(caught instanceof Error ? caught.message : "Could not load decisions."),
      )
      .finally(() => setLoading(false));
  }, []);

  const authenticated = Boolean(getAccessToken());

  return (
    <main className="shell">
      <aside className="sidebar" aria-label="Main navigation">
        <div className="brand">Decision Studio</div>
        <nav>
          <a className="navItem active" href="/">Home</a>
          <a className="navItem" href="/decisions">My Decisions</a>
          <a className="navItem" href="/examples">Examples</a>
          <a className="navItem" href="/settings">Settings</a>
        </nav>
      </aside>

      <section className="content">
        <header className="header">
          <div>
            <p className="eyebrow">Workspace</p>
            <h1>Good morning</h1>
          </div>
          <a
            className="primaryButton"
            href={authenticated ? "/decisions/new" : "/register"}
          >
            Create Decision
          </a>
        </header>

        {!authenticated ? (
          <section className="emptyState" aria-labelledby="empty-title">
            <div className="emptyMark" aria-hidden="true">D</div>
            <h2 id="empty-title">Start with a decision</h2>
            <p>
              Create a clear record of the choice, compare the real trade-offs,
              and revisit what you learned later.
            </p>
            <a className="primaryButton" href="/register">Create an account</a>
          </section>
        ) : loading ? (
          <section className="emptyState">
            <p>Loading decisions...</p>
          </section>
        ) : error ? (
          <section className="emptyState">
            <h2>Could not load decisions</h2>
            <p className="formError">{error}</p>
          </section>
        ) : decisions.length === 0 ? (
          <section className="emptyState" aria-labelledby="empty-title">
            <div className="emptyMark" aria-hidden="true">D</div>
            <h2 id="empty-title">Start with a decision</h2>
            <p>
              Create a clear record of the choice, compare the real trade-offs,
              and revisit what you learned later.
            </p>
            <a className="primaryButton" href="/decisions/new">Create your first decision</a>
          </section>
        ) : (
          <section className="decisionList" aria-label="Active decisions">
            {decisions.map((decision) => (
              <a className="decisionRow" href={`/decisions/${decision.id}`} key={decision.id}>
                <div>
                  <h2>{decision.title}</h2>
                  <p>{decision._count.options} alternatives</p>
                </div>
                <div className="decisionMeta">
                  <span>{decision.status.replaceAll("_", " ").toLowerCase()}</span>
                  <time dateTime={decision.updatedAt}>
                    Updated {new Date(decision.updatedAt).toLocaleDateString()}
                  </time>
                </div>
              </a>
            ))}
          </section>
        )}
      </section>
    </main>
  );
}
