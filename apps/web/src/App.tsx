import { useEffect, useState } from "react";
import "./App.css";

type HealthResponse = {
  success: boolean;
  data?: {
    status?: string;
  };
};

const columns = [
  {
    title: "To do",
    color: "blue",
    tasks: [
      { title: "Plan the first sprint", tag: "Planning", owner: "AK" },
      { title: "Review team requests", tag: "Team", owner: "SK" },
    ],
  },
  {
    title: "In progress",
    color: "amber",
    tasks: [{ title: "Build the task board", tag: "Product", owner: "AK" }],
  },
  {
    title: "Done",
    color: "green",
    tasks: [
      { title: "Set up GuardBoard API", tag: "Engineering", owner: "AK" },
    ],
  },
];

function App() {
  const [apiStatus, setApiStatus] = useState("Checking API…");

  useEffect(() => {
    let isActive = true;

    fetch("/api/health")
      .then(async (response) => {
        if (!response.ok) {
          throw new Error("API request failed");
        }

        return (await response.json()) as HealthResponse;
      })
      .then((result) => {
        if (isActive) {
          setApiStatus(
            result.success && result.data?.status === "ok"
              ? "API connected"
              : "Unexpected API response",
          );
        }
      })
      .catch(() => {
        if (isActive) {
          setApiStatus("API unavailable");
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-mark">G</span>
          <span>GuardBoard</span>
        </a>
        <span className="workspace-label">Workspace / Product</span>
        <button className="avatar" aria-label="User profile">
          AK
        </button>
      </header>

      <section className="page-content">
        <div className="page-heading">
          <div>
            <p className="eyebrow">TEAM WORKSPACE</p>
            <h1>Task board</h1>
            <p className="subtitle">
              A clear view of what the team is working on.
            </p>
          </div>

          <div className="api-status">
            <span
              className={`status-dot ${
                apiStatus === "API connected" ? "is-online" : ""
              }`}
            />
            {apiStatus}
          </div>
        </div>

        <section className="summary-grid" aria-label="Task summary">
          <article className="summary-card">
            <span className="summary-label">Total tasks</span>
            <strong>4</strong>
            <span className="summary-note">Across this workspace</span>
          </article>
          <article className="summary-card">
            <span className="summary-label">In progress</span>
            <strong>1</strong>
            <span className="summary-note">Being worked on now</span>
          </article>
          <article className="summary-card">
            <span className="summary-label">Completed</span>
            <strong>1</strong>
            <span className="summary-note">Finished this sprint</span>
          </article>
        </section>

        <section className="board" aria-label="Task board columns">
          {columns.map((column) => (
            <div className="board-column" key={column.title}>
              <div className="column-heading">
                <div className="column-title">
                  <span className={`column-dot ${column.color}`} />
                  <h2>{column.title}</h2>
                </div>
                <span className="task-count">{column.tasks.length}</span>
              </div>

              <div className="task-list">
                {column.tasks.map((task) => (
                  <article className="task-card" key={task.title}>
                    <span className={`task-tag ${column.color}`}>
                      {task.tag}
                    </span>
                    <h3>{task.title}</h3>
                    <div className="task-footer">
                      <span className="task-owner">{task.owner}</span>
                      <span className="task-owner-label">Assignee</span>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>

        <p className="prototype-note">
          Preview board — task data will be connected to the API next.
        </p>
      </section>
    </main>
  );
}

export default App;
