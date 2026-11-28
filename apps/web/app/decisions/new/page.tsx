"use client";

import { FormEvent, useState } from "react";
import { apiRequest, getAccessToken } from "../../../lib/api";

const categories = [
  "Education",
  "Career",
  "Technology",
  "Purchases",
  "Business",
  "Personal",
  "Other",
];

export default function NewDecisionPage() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("Other");
  const [whyItMatters, setWhyItMatters] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!getAccessToken()) {
      window.location.assign("/login");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const decision = await apiRequest<{ id: string }>("/decisions", {
        method: "POST",
        body: JSON.stringify({
          title,
          description: description || undefined,
          category,
          whyItMatters: whyItMatters || undefined,
          deadline: deadline ? new Date(deadline).toISOString() : undefined,
        }),
      });
      window.location.assign(`/decisions/${decision.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not create decision.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="formShell">
      <a className="backLink" href="/">← Home</a>
      <section className="formCard">
        <p className="eyebrow">New decision</p>
        <h1>What are you deciding?</h1>
        <form onSubmit={submit}>
          <label>
            Decision title
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Which laptop should I buy?"
              minLength={2}
              maxLength={120}
              required
            />
          </label>
          <label>
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={2000}
              rows={3}
            />
          </label>
          <label>
            Category
            <select value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map((item) => (
                <option key={item} value={item}>{item}</option>
              ))}
            </select>
          </label>
          <label>
            Why it matters
            <textarea
              value={whyItMatters}
              onChange={(event) => setWhyItMatters(event.target.value)}
              maxLength={2000}
              rows={3}
            />
          </label>
          <label>
            Deadline <span className="optional">(optional)</span>
            <input
              type="date"
              value={deadline}
              onChange={(event) => setDeadline(event.target.value)}
            />
          </label>
          {error ? <p className="formError">{error}</p> : null}
          <button className="primaryButton" type="submit" disabled={busy}>
            {busy ? "Creating..." : "Create decision"}
          </button>
        </form>
      </section>
    </main>
  );
}
