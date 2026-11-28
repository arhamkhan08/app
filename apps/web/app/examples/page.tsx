import Link from "next/link";

const examples = [
  {
    category: "Purchases",
    title: "Choose a laptop",
    description: "Compare battery life, performance, display quality, and total cost.",
  },
  {
    category: "Career",
    title: "Accept a new job",
    description: "Weigh compensation, growth, commute, team fit, and work-life balance.",
  },
  {
    category: "Education",
    title: "Select a degree program",
    description: "Compare curriculum, reputation, cost, location, and career outcomes.",
  },
];

export default function ExamplesPage() {
  return (
    <main className="formShell decisionsShell">
      <Link className="backLink" href="/">← Home</Link>
      <section className="workspaceHeader">
        <div>
          <p className="eyebrow">Examples</p>
          <h1>Decision starters</h1>
        </div>
        <Link className="primaryButton" href="/decisions/new">Create your own</Link>
      </section>
      <section className="decisionList">
        {examples.map((example) => (
          <article className="decisionRow" key={example.title}>
            <div>
              <p className="eyebrow">{example.category}</p>
              <h2>{example.title}</h2>
              <p>{example.description}</p>
            </div>
          </article>
        ))}
      </section>
    </main>
  );
}
