"use client";

import { useEffect, useState } from "react";
import { apiRequest, getAccessToken } from "../../lib/api";

type Decision = {
  id: string;
  title: string;
  description?: string;
  status: string;
  updatedAt: string;
  _count?: { options: number };
};

export default function DecisionsPage() {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!getAccessToken()) {
      window.location.assign("/login");
      return;
    }
    apiRequest<Decision[]>("/decisions")
      .then(setDecisions)
      .catch((caught) =>
        setError(caught instanceof Error ? caught.message : "Could not load decisions."),
      )
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="formShell decisionsShell">
      <a className="backLink" href="/">← Home</a>
      <section className="workspaceHeader">
        <div>
          <p className="eyebrow">My Decisions</p>
          <h1>All decisions</h1>
        </div>
        <a className="primaryButton" href="/decisions/new">Create Decision</a>
      </section>
      {loading ? (
        <p>Loading decisions...</p>
      ) : error ? (
        <p className="formError">{error}</p>
      ) : decisions.length === 0 ? (
        <section className="emptyState">
          <h2>No decisions yet</h2>
          <p>Create a decision when you need to make a clear, considered choice.</p>
          <a className="primaryButton" href="/decisions/new">Create your first decision</a>
        </section>
      ) : (
        <section className="decisionList">
          {decisions.map((decision) => (
            <a className="decisionRow" href={`/decisions/${decision.id}`} key={decision.id}>
              <div>
                <h2>{decision.title}</h2>
                {decision.description ? <p>{decision.description}</p> : null}
              </div>
              <div className="decisionMeta">
                <span>{decision.status.replaceAll("_", " ").toLowerCase()}</span>
                <time dateTime={decision.updatedAt}>
                  {new Date(decision.updatedAt).toLocaleDateString()}
                </time>
              </div>
            </a>
          ))}
        </section>
      )}
    </main>
  );
}
