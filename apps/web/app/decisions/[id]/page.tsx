"use client";

import { FormEvent, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { apiRequest } from "../../../lib/api";

type Option = {
  id: string;
  name: string;
  description?: string;
  evaluations?: {
    criterionId: string;
    score: number;
    rationale?: string;
  }[];
};

type Criterion = {
  id: string;
  name: string;
  importance: number;
  description?: string;
};

type Decision = {
  id: string;
  title: string;
  description?: string;
  category: string;
  whyItMatters?: string;
  status: string;
  deadline?: string;
  options: Option[];
  criteria: Criterion[];
  researchItems: ResearchItem[];
  outcome?: Outcome;
  review?: Review;
};

type ResearchItem = {
  id: string;
  type: string;
  title: string;
  content?: string;
  url?: string;
  optionId?: string;
};

type Outcome = {
  selectedOptionId: string;
  reason: string;
  considerations: string[];
  remainingConcerns: string[];
  whatCouldChangeMind?: string;
  expectedOutcome?: string;
};

type Review = {
  whatActuallyHappened?: string;
  correctExpectations: string[];
  whatChanged: string;
  lessonsLearned: string[];
};

export default function DecisionWorkspacePage() {
  const params = useParams<{ id: string }>();
  const [decision, setDecision] = useState<Decision | null>(null);
  const [optionName, setOptionName] = useState("");
  const [optionDescription, setOptionDescription] = useState("");
  const [criterionName, setCriterionName] = useState("");
  const [importance, setImportance] = useState(3);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [researchTitle, setResearchTitle] = useState("");
  const [researchType, setResearchType] = useState("NOTE");
  const [researchContent, setResearchContent] = useState("");
  const [selectedOptionId, setSelectedOptionId] = useState("");
  const [outcomeReason, setOutcomeReason] = useState("");
  const [outcomeConcerns, setOutcomeConcerns] = useState("");
  const [reviewChanged, setReviewChanged] = useState("");
  const [reviewLessons, setReviewLessons] = useState("");

  async function load() {
    try {
      setDecision(await apiRequest<Decision>(`/decisions/${params.id}`));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load the decision.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, [params.id]);

  async function addOption(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await apiRequest(`/decisions/${params.id}/options`, {
        method: "POST",
        body: JSON.stringify({
          name: optionName,
          description: optionDescription || undefined,
          advantages: [],
          disadvantages: [],
          position: decision?.options.length ?? 0,
        }),
      });
      setOptionName("");
      setOptionDescription("");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not add option.");
    }
  }

  async function addCriterion(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await apiRequest(`/decisions/${params.id}/criteria`, {
        method: "POST",
        body: JSON.stringify({
          name: criterionName,
          importance,
          position: decision?.criteria.length ?? 0,
        }),
      });
      setCriterionName("");
      setImportance(3);
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not add criterion.");
    }
  }

  async function deleteOption(optionId: string) {
    setError("");
    try {
      await apiRequest(`/decisions/${params.id}/options/${optionId}`, {
        method: "DELETE",
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete option.");
    }
  }

  async function deleteCriterion(criterionId: string) {
    setError("");
    try {
      await apiRequest(`/decisions/${params.id}/criteria/${criterionId}`, {
        method: "DELETE",
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete priority.");
    }
  }

  async function setEvaluation(optionId: string, criterionId: string, score: number) {
    setError("");
    try {
      await apiRequest(`/decisions/${params.id}/options/${optionId}/criteria/${criterionId}/evaluation`, {
        method: "PUT",
        body: JSON.stringify({ score }),
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save evaluation.");
    }
  }

  async function addResearch(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await apiRequest(`/decisions/${params.id}/research`, {
        method: "POST",
        body: JSON.stringify({
          type: researchType,
          title: researchTitle,
          content: researchContent || undefined,
        }),
      });
      setResearchTitle("");
      setResearchContent("");
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not add research.");
    }
  }

  async function deleteResearch(researchId: string) {
    setError("");
    try {
      await apiRequest(`/decisions/${params.id}/research/${researchId}`, { method: "DELETE" });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete research.");
    }
  }

  async function saveOutcome(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await apiRequest(`/decisions/${params.id}/outcome`, {
        method: "PUT",
        body: JSON.stringify({
          selectedOptionId,
          reason: outcomeReason,
          considerations: [],
          remainingConcerns: outcomeConcerns
            ? outcomeConcerns.split("\n").map((item) => item.trim()).filter(Boolean)
            : [],
        }),
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save outcome.");
    }
  }

  async function saveReview(event: FormEvent) {
    event.preventDefault();
    setError("");
    try {
      await apiRequest(`/decisions/${params.id}/review`, {
        method: "PUT",
        body: JSON.stringify({
          correctExpectations: [],
          whatChanged: reviewChanged,
          lessonsLearned: reviewLessons
            ? reviewLessons.split("\n").map((item) => item.trim()).filter(Boolean)
            : [],
        }),
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not save review.");
    }
  }

  async function updateStatus(status: string) {
    setError("");
    try {
      await apiRequest(`/decisions/${params.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not update status.");
    }
  }

  async function deleteDecision() {
    if (!window.confirm("Delete this decision and all of its options and priorities?")) return;
    setError("");
    try {
      await apiRequest(`/decisions/${params.id}`, { method: "DELETE" });
      window.location.assign("/decisions");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not delete decision.");
    }
  }

  if (loading) return <main className="formShell"><p>Loading decision...</p></main>;
  if (!decision) {
    return (
      <main className="formShell">
        <p className="formError">{error || "Decision not found."}</p>
        <a className="backLink" href="/decisions">← My Decisions</a>
      </main>
    );
  }

  return (
    <main className="workspaceShell">
      <aside className="workspaceNav" aria-label="Decision workspace">
        <a className="backLink" href="/decisions">← My Decisions</a>
        <nav>
          <a className="workspaceTab active" href={`/decisions/${decision.id}`}>Overview</a>
          <a className="workspaceTab" href={`/decisions/${decision.id}#options`}>Options</a>
          <a className="workspaceTab" href={`/decisions/${decision.id}#priorities`}>Priorities</a>
          <a className="workspaceTab" href={`/decisions/${decision.id}#comparison`}>Compare</a>
          <a className="workspaceTab" href={`/decisions/${decision.id}#research`}>Research</a>
          <a className="workspaceTab" href={`/decisions/${decision.id}#outcome`}>Outcome</a>
          <a className="workspaceTab" href={`/decisions/${decision.id}#review`}>Review</a>
        </nav>
      </aside>

      <section className="workspaceContent">
        <header className="workspaceHeader">
          <div>
            <p className="eyebrow">{decision.category.replaceAll("_", " ")}</p>
            <h1>{decision.title}</h1>
          </div>
          <div className="workspaceActions">
            <select
              className="statusSelect"
              aria-label="Decision status"
              value={decision.status}
              onChange={(event) => updateStatus(event.target.value)}
            >
              {["DRAFT", "ACTIVE", "AWAITING_COMPARISON", "COMPLETED", "ARCHIVED"].map((status) => (
                <option value={status} key={status}>{status.replaceAll("_", " ")}</option>
              ))}
            </select>
            <button className="dangerButton" type="button" onClick={deleteDecision}>Delete</button>
          </div>
        </header>

        {decision.description ? <p className="lead">{decision.description}</p> : null}
        {decision.whyItMatters ? (
          <section className="infoSection">
            <h2>Why this matters</h2>
            <p>{decision.whyItMatters}</p>
          </section>
        ) : null}

        {error ? <p className="formError">{error}</p> : null}

        <section className="workspaceGrid" id="options">
          <div>
            <h2>Options</h2>
            {decision.options.length === 0 ? (
              <p className="muted">Add at least two alternatives to compare.</p>
            ) : (
              <div className="compactList">
                {decision.options.map((option) => (
                  <article className="compactItem" key={option.id}>
                    <h3>{option.name}</h3>
                    {option.description ? <p>{option.description}</p> : null}
                    <button className="textDangerButton" type="button" onClick={() => deleteOption(option.id)}>
                      Remove
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>

          <form className="inlineForm" onSubmit={addOption}>
            <h3>Add an option</h3>
            <label>
              Name
              <input
                value={optionName}
                onChange={(event) => setOptionName(event.target.value)}
                required
                minLength={2}
              />
            </label>
            <label>
              Description
              <textarea
                value={optionDescription}
                onChange={(event) => setOptionDescription(event.target.value)}
                rows={3}
              />
            </label>
            <button className="primaryButton" type="submit">Add option</button>
          </form>
        </section>

        <section className="workspaceGrid" id="priorities">
          <div>
            <h2>Priorities</h2>
            {decision.criteria.length === 0 ? (
              <p className="muted">Define what matters in this decision.</p>
            ) : (
              <div className="compactList">
                {decision.criteria.map((criterion) => (
                  <article className="compactItem" key={criterion.id}>
                    <h3>{criterion.name}</h3>
                    <p>Importance: {criterion.importance} / 5</p>
                    <button className="textDangerButton" type="button" onClick={() => deleteCriterion(criterion.id)}>
                      Remove
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>

          <form className="inlineForm" onSubmit={addCriterion}>
            <h3>Add a priority</h3>
            <label>
              Criterion
              <input
                value={criterionName}
                onChange={(event) => setCriterionName(event.target.value)}
                required
                minLength={2}
              />
            </label>
            <label>
              Importance
              <select
                value={importance}
                onChange={(event) => setImportance(Number(event.target.value))}
              >
                {[1, 2, 3, 4, 5].map((value) => (
                  <option value={value} key={value}>{value}</option>
                ))}
              </select>
            </label>
            <button className="primaryButton" type="submit">Add priority</button>
          </form>
        </section>

        {decision.options.length > 0 && decision.criteria.length > 0 ? (
          <section className="workspaceGrid" id="comparison">
            <div className="wideSection">
              <h2>Compare options</h2>
              <div className="comparisonTable">
                {decision.options.map((option) => (
                  <article className="comparisonRow" key={option.id}>
                    <h3>{option.name}</h3>
                    {decision.criteria.map((criterion) => {
                      const evaluation = option.evaluations?.find(
                        (item) => item.criterionId === criterion.id,
                      );
                      return (
                        <label key={criterion.id}>
                          {criterion.name}
                          <select
                            value={evaluation?.score ?? ""}
                            onChange={(event) =>
                              setEvaluation(option.id, criterion.id, Number(event.target.value))
                            }
                          >
                            <option value="" disabled>Rate</option>
                            {[1, 2, 3, 4, 5].map((score) => (
                              <option value={score} key={score}>{score}</option>
                            ))}
                          </select>
                        </label>
                      );
                    })}
                  </article>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className="workspaceGrid" id="research">
          <div>
            <h2>Research</h2>
            {decision.researchItems.length === 0 ? (
              <p className="muted">Capture notes, sources, and evidence.</p>
            ) : (
              <div className="compactList">
                {decision.researchItems.map((item) => (
                  <article className="compactItem" key={item.id}>
                    <p className="eyebrow">{item.type}</p>
                    <h3>{item.title}</h3>
                    {item.content ? <p>{item.content}</p> : null}
                    {item.url ? <a className="backLink" href={item.url}>Open source</a> : null}
                    <button className="textDangerButton" type="button" onClick={() => deleteResearch(item.id)}>
                      Remove
                    </button>
                  </article>
                ))}
              </div>
            )}
          </div>
          <form className="inlineForm" onSubmit={addResearch}>
            <h3>Add research</h3>
            <label>
              Type
              <select value={researchType} onChange={(event) => setResearchType(event.target.value)}>
                {["NOTE", "ARTICLE", "DATA", "CONVERSATION", "SOURCE"].map((type) => (
                  <option value={type} key={type}>{type}</option>
                ))}
              </select>
            </label>
            <label>
              Title
              <input value={researchTitle} onChange={(event) => setResearchTitle(event.target.value)} required />
            </label>
            <label>
              Notes
              <textarea value={researchContent} onChange={(event) => setResearchContent(event.target.value)} rows={3} />
            </label>
            <button className="primaryButton" type="submit">Add research</button>
          </form>
        </section>

        <section className="workspaceGrid" id="outcome">
          <div>
            <h2>Outcome</h2>
            {decision.outcome ? (
              <div className="compactItem">
                <p>{decision.outcome.reason}</p>
                {decision.outcome.remainingConcerns.length > 0 ? (
                  <p>Concerns: {decision.outcome.remainingConcerns.join("; ")}</p>
                ) : null}
              </div>
            ) : (
              <p className="muted">Record the choice once it is made.</p>
            )}
          </div>
          <form className="inlineForm" onSubmit={saveOutcome}>
            <h3>Record outcome</h3>
            <label>
              Selected option
              <select value={selectedOptionId} onChange={(event) => setSelectedOptionId(event.target.value)} required>
                <option value="" disabled>Choose option</option>
                {decision.options.map((option) => (
                  <option value={option.id} key={option.id}>{option.name}</option>
                ))}
              </select>
            </label>
            <label>
              Reason
              <textarea value={outcomeReason} onChange={(event) => setOutcomeReason(event.target.value)} required rows={3} />
            </label>
            <label>
              Remaining concerns
              <textarea value={outcomeConcerns} onChange={(event) => setOutcomeConcerns(event.target.value)} rows={3} />
            </label>
            <button className="primaryButton" type="submit">Save outcome</button>
          </form>
        </section>

        <section className="workspaceGrid" id="review">
          <div>
            <h2>Review</h2>
            {decision.review ? (
              <div className="compactItem">
                <p>{decision.review.whatChanged}</p>
                {decision.review.lessonsLearned.length > 0 ? (
                  <p>Lessons: {decision.review.lessonsLearned.join("; ")}</p>
                ) : null}
              </div>
            ) : (
              <p className="muted">Revisit this decision after the outcome has unfolded.</p>
            )}
          </div>
          <form className="inlineForm" onSubmit={saveReview}>
            <h3>Record review</h3>
            <label>
              What changed?
              <textarea value={reviewChanged} onChange={(event) => setReviewChanged(event.target.value)} required rows={3} />
            </label>
            <label>
              Lessons learned
              <textarea value={reviewLessons} onChange={(event) => setReviewLessons(event.target.value)} rows={3} />
            </label>
            <button className="primaryButton" type="submit">Save review</button>
          </form>
        </section>
      </section>
    </main>
  );
}
