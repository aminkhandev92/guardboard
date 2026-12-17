// import { useEffect, useState, type FormEvent } from "react";
// import "./App.css";

// type TaskStatus = "todo" | "in-progress" | "done";

// type Task = {
//   id: string;
//   title: string;
//   description: string;
//   tag: string;
//   status: TaskStatus;
//   owner: string;
// };

// type ApiResponse<T> = {
//   success: boolean;
//   data?: T;
//   error?: {
//     message?: string;
//   };
// };

// async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
//   const response = await fetch(path, {
//     ...options,
//     headers: {
//       "Content-Type": "application/json",
//       ...options?.headers,
//     },
//   });

//   const result = (await response.json()) as ApiResponse<T>;

//   if (!response.ok || !result.success) {
//     throw new Error(result.error?.message ?? "The request failed.");
//   }

//   return result.data as T;
// }

// const columns: { status: TaskStatus; title: string; color: string }[] = [
//   { status: "todo", title: "To do", color: "blue" },
//   { status: "in-progress", title: "In progress", color: "amber" },
//   { status: "done", title: "Done", color: "green" },
// ];

// function App() {
//   const [tasks, setTasks] = useState<Task[]>([]);
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSaving, setIsSaving] = useState(false);
//   const [errorMessage, setErrorMessage] = useState("");
//   const [title, setTitle] = useState("");
//   const [description, setDescription] = useState("");
//   const [tag, setTag] = useState("");

//   useEffect(() => {
//     let isActive = true;

//     apiRequest<Task[]>("/api/tasks")
//       .then((loadedTasks) => {
//         if (isActive) {
//           setTasks(loadedTasks);
//         }
//       })
//       .catch(() => {
//         if (isActive) {
//           setErrorMessage(
//             "Could not load tasks. Check that the API is running.",
//           );
//         }
//       })
//       .finally(() => {
//         if (isActive) {
//           setIsLoading(false);
//         }
//       });

//     return () => {
//       isActive = false;
//     };
//   }, []);

//   async function handleCreateTask(event: FormEvent<HTMLFormElement>) {
//     event.preventDefault();
//     setErrorMessage("");
//     setIsSaving(true);

//     try {
//       const newTask = await apiRequest<Task>("/api/tasks", {
//         method: "POST",
//         body: JSON.stringify({ title, description, tag }),
//       });

//       setTasks((currentTasks) => [newTask, ...currentTasks]);
//       setTitle("");
//       setDescription("");
//       setTag("");
//     } catch (error) {
//       setErrorMessage(
//         error instanceof Error ? error.message : "Could not create the task.",
//       );
//     } finally {
//       setIsSaving(false);
//     }
//   }

//   async function handleStatusChange(taskId: string, status: TaskStatus) {
//     setErrorMessage("");

//     try {
//       const updatedTask = await apiRequest<Task>(
//         `/api/tasks/${taskId}/status`,
//         {
//           method: "PATCH",
//           body: JSON.stringify({ status }),
//         },
//       );

//       setTasks((currentTasks) =>
//         currentTasks.map((task) =>
//           task.id === updatedTask.id ? updatedTask : task,
//         ),
//       );
//     } catch (error) {
//       setErrorMessage(
//         error instanceof Error ? error.message : "Could not update the task.",
//       );
//     }
//   }

//   async function handleDeleteTask(taskId: string) {
//     setErrorMessage("");

//     try {
//       await apiRequest<{ id: string }>(`/api/tasks/${taskId}`, {
//         method: "DELETE",
//       });

//       setTasks((currentTasks) =>
//         currentTasks.filter((task) => task.id !== taskId),
//       );
//     } catch (error) {
//       setErrorMessage(
//         error instanceof Error ? error.message : "Could not delete the task.",
//       );
//     }
//   }

//   const inProgressCount = tasks.filter(
//     (task) => task.status === "in-progress",
//   ).length;
//   const completedCount = tasks.filter((task) => task.status === "done").length;

//   return (
//     <main className="app-shell">
//       <header className="topbar">
//         <a className="brand" href="/">
//           <span className="brand-mark">G</span>
//           <span>GuardBoard</span>
//         </a>
//         <span className="workspace-label">Workspace / Product</span>
//         <button className="avatar" aria-label="User profile">
//           AK
//         </button>
//       </header>

//       <section className="page-content">
//         <div className="page-heading">
//           <div>
//             <p className="eyebrow">TEAM WORKSPACE</p>
//             <h1>Task board</h1>
//             <p className="subtitle">
//               A clear view of what the team is working on.
//             </p>
//           </div>

//           <div className="api-status">
//             <span className={`status-dot ${isLoading ? "" : "is-online"}`} />
//             {isLoading ? "Loading tasks…" : "API connected"}
//           </div>
//         </div>

//         <section className="summary-grid" aria-label="Task summary">
//           <article className="summary-card">
//             <span className="summary-label">Total tasks</span>
//             <strong>{tasks.length}</strong>
//             <span className="summary-note">Across this workspace</span>
//           </article>
//           <article className="summary-card">
//             <span className="summary-label">In progress</span>
//             <strong>{inProgressCount}</strong>
//             <span className="summary-note">Being worked on now</span>
//           </article>
//           <article className="summary-card">
//             <span className="summary-label">Completed</span>
//             <strong>{completedCount}</strong>
//             <span className="summary-note">Finished this sprint</span>
//           </article>
//         </section>

//         <form className="task-form" onSubmit={handleCreateTask}>
//           <h2>Add a task</h2>
//           <div className="form-fields">
//             <input
//               aria-label="Task title"
//               placeholder="Task title"
//               minLength={3}
//               maxLength={100}
//               required
//               value={title}
//               onChange={(event) => setTitle(event.target.value)}
//             />
//             <input
//               aria-label="Description"
//               placeholder="Description"
//               maxLength={500}
//               value={description}
//               onChange={(event) => setDescription(event.target.value)}
//             />
//             <input
//               aria-label="Tag"
//               placeholder="Tag (optional)"
//               maxLength={30}
//               value={tag}
//               onChange={(event) => setTag(event.target.value)}
//             />
//             <button type="submit" disabled={isSaving}>
//               {isSaving ? "Adding…" : "Add task"}
//             </button>
//           </div>
//         </form>

//         {errorMessage && (
//           <p className="error-message" role="alert">
//             {errorMessage}
//           </p>
//         )}

//         <section className="board" aria-label="Task board columns">
//           {columns.map((column) => {
//             const columnTasks = tasks.filter(
//               (task) => task.status === column.status,
//             );

//             return (
//               <div className="board-column" key={column.status}>
//                 <div className="column-heading">
//                   <div className="column-title">
//                     <span className={`column-dot ${column.color}`} />
//                     <h2>{column.title}</h2>
//                   </div>
//                   <span className="task-count">{columnTasks.length}</span>
//                 </div>

//                 <div className="task-list">
//                   {columnTasks.map((task) => (
//                     <article className="task-card" key={task.id}>
//                       <span className={`task-tag ${column.color}`}>
//                         {task.tag}
//                       </span>
//                       <h3>{task.title}</h3>
//                       {task.description && (
//                         <p className="task-description">{task.description}</p>
//                       )}

//                       <div className="task-footer">
//                         <span className="task-owner">{task.owner}</span>
//                         <span className="task-owner-label">Assignee</span>
//                         <button
//                           className="delete-button"
//                           type="button"
//                           onClick={() => void handleDeleteTask(task.id)}
//                         >
//                           Delete
//                         </button>
//                       </div>

//                       <label className="status-control">
//                         <span>Move to</span>
//                         <select
//                           aria-label={`Change status for ${task.title}`}
//                           value={task.status}
//                           onChange={(event) =>
//                             void handleStatusChange(
//                               task.id,
//                               event.target.value as TaskStatus,
//                             )
//                           }
//                         >
//                           {columns.map((option) => (
//                             <option key={option.status} value={option.status}>
//                               {option.title}
//                             </option>
//                           ))}
//                         </select>
//                       </label>
//                     </article>
//                   ))}

//                   {!isLoading && columnTasks.length === 0 && (
//                     <p className="empty-column">No tasks here yet.</p>
//                   )}
//                 </div>
//               </div>
//             );
//           })}
//         </section>

//         <p className="prototype-note">
//           Tasks are currently stored in memory and reset when the API restarts.
//         </p>
//       </section>
//     </main>
//   );
// }

// export default App;

import { useEffect, useState, type FormEvent } from "react";
import "./App.css";

type TaskStatus = "todo" | "in-progress" | "done";

type TaskAttachment = {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
};

type Task = {
  id: string;
  title: string;
  description: string;
  tag: string;
  status: TaskStatus;
  owner: string;
  attachments: TaskAttachment[];
};

type TaskPage = {
  items: Task[];
  pagination: {
    page: number;
    limit: number;
    totalItems: number;
    totalPages: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
  };
};

type User = {
  id: string;
  email: string;
  displayName: string;
  roles: string[];
};

type ApiResponse<T> = {
  success: boolean;
  data?: T;
  error?: {
    message?: string;
  };
};

type LoginResult = {
  accessToken: string;
  user: User;
};

async function apiRequest<T>(
  path: string,
  token?: string,
  options?: RequestInit,
): Promise<T> {
  const headers = new Headers(options?.headers);
  // headers.set("Content-Type", "application/json");

  if (!(options?.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const result = (await response.json()) as ApiResponse<T>;

  if (!response.ok || !result.success) {
    throw new Error(result.error?.message ?? "The request failed.");
  }

  return result.data as T;
}

const columns: { status: TaskStatus; title: string; color: string }[] = [
  { status: "todo", title: "To do", color: "blue" },
  { status: "in-progress", title: "In progress", color: "amber" },
  { status: "done", title: "Done", color: "green" },
];

function App() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [email, setEmail] = useState("admin@guardboard.local");
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tag, setTag] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState<TaskPage["pagination"] | null>(
    null,
  );

  useEffect(() => {
    if (!token) {
      return;
    }

    let isActive = true;
    // setIsLoading(true);

    apiRequest<TaskPage>(`/api/tasks?page=${page}&limit=6`, token)
      .then((result) => {
        if (isActive) {
          setTasks(result.items);
          setPagination(result.pagination);
        }
      })
      .catch((error: unknown) => {
        if (isActive) {
          setErrorMessage(
            error instanceof Error ? error.message : "Could not load tasks.",
          );
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [token, page]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage("");
    setIsLoggingIn(true);

    try {
      const result = await apiRequest<LoginResult>(
        "/api/auth/login",
        undefined,
        {
          method: "POST",
          body: JSON.stringify({ email, password }),
        },
      );

      setToken(result.accessToken);
      setUser(result.user);
      setPassword("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not sign in.",
      );
    } finally {
      setIsLoggingIn(false);
    }
  }

  function handleLogout() {
    setToken(null);
    setUser(null);
    setTasks([]);
    setErrorMessage("");
  }

  async function handleCreateTask(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!token) {
      return;
    }

    setErrorMessage("");
    setIsSaving(true);

    try {
      const newTask = await apiRequest<Task>("/api/tasks", token, {
        method: "POST",
        body: JSON.stringify({ title, description, tag }),
      });

      setTasks((currentTasks) => [newTask, ...currentTasks]);
      setPagination((current) => {
        if (!current) {
          return current;
        }

        const totalItems = current.totalItems + 1;
        const totalPages = Math.ceil(totalItems / current.limit);

        return {
          ...current,
          page: 1,
          totalItems,
          totalPages,
          hasPreviousPage: false,
          hasNextPage: totalPages > 1,
        };
      });

      setPage(1);
      setTitle("");
      setDescription("");
      setTag("");
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not create the task.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleStatusChange(taskId: string, status: TaskStatus) {
    if (!token) {
      return;
    }

    setErrorMessage("");

    try {
      const updatedTask = await apiRequest<Task>(
        `/api/tasks/${taskId}/status`,
        token,
        {
          method: "PATCH",
          body: JSON.stringify({ status }),
        },
      );

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === updatedTask.id ? updatedTask : task,
        ),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not update the task.",
      );
    }
  }

  async function handleDeleteTask(taskId: string) {
    if (!token) {
      return;
    }

    setErrorMessage("");

    try {
      await apiRequest<{ id: string }>(`/api/tasks/${taskId}`, token, {
        method: "DELETE",
      });

      setTasks((currentTasks) =>
        currentTasks.filter((task) => task.id !== taskId),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not delete the task.",
      );
    }
  }

  async function handleUpload(taskId: string, file: File | undefined) {
    if (!token || !file) {
      return;
    }

    const formData = new FormData();
    formData.append("file", file);
    setErrorMessage("");

    try {
      const updatedTask = await apiRequest<Task>(
        `/api/tasks/${taskId}/attachments`,
        token,
        {
          method: "POST",
          body: formData,
        },
      );

      setTasks((currentTasks) =>
        currentTasks.map((task) =>
          task.id === updatedTask.id ? updatedTask : task,
        ),
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : "Could not upload the image.",
      );
    }
  }

  async function handleDownload(taskId: string, attachment: TaskAttachment) {
    if (!token) {
      return;
    }

    try {
      const response = await fetch(
        `/api/tasks/${taskId}/attachments/${attachment.id}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      if (!response.ok) {
        throw new Error("Could not download the attachment.");
      }

      const fileUrl = URL.createObjectURL(await response.blob());
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = attachment.originalName;
      link.click();
      URL.revokeObjectURL(fileUrl);
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Could not download the image.",
      );
    }
  }

  if (!token || !user) {
    return (
      <main className="auth-page">
        <form className="login-card" onSubmit={handleLogin}>
          <a className="brand" href="/">
            <span className="brand-mark">G</span>
            <span>GuardBoard</span>
          </a>

          <p className="eyebrow">TEAM WORKSPACE</p>
          <h1>Welcome back</h1>
          <p className="subtitle">Sign in to open your task board.</p>

          <label>
            Email
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>

          <label>
            Password
            <input
              type="password"
              autoComplete="current-password"
              minLength={8}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>

          {errorMessage && (
            <p className="error-message" role="alert">
              {errorMessage}
            </p>
          )}

          <button className="login-button" type="submit" disabled={isLoggingIn}>
            {isLoggingIn ? "Signing in…" : "Sign in"}
          </button>

          <p className="login-note">
            Use the demo admin email and password configured in the API’s local
            `.env` file.
          </p>
        </form>
      </main>
    );
  }

  const inProgressCount = tasks.filter(
    (task) => task.status === "in-progress",
  ).length;
  const completedCount = tasks.filter((task) => task.status === "done").length;

  return (
    <main className="app-shell">
      <header className="topbar">
        <a className="brand" href="/">
          <span className="brand-mark">G</span>
          <span>GuardBoard</span>
        </a>
        <span className="workspace-label">Workspace / Product</span>
        <div className="account-controls">
          <span className="account-name">{user.displayName}</span>
          <button
            className="logout-button"
            type="button"
            onClick={handleLogout}
          >
            Sign out
          </button>
        </div>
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
            <span className={`status-dot ${isLoading ? "" : "is-online"}`} />
            {isLoading ? "Loading tasks…" : "API connected"}
          </div>
        </div>

        <section className="summary-grid" aria-label="Task summary">
          <article className="summary-card">
            <span className="summary-label">Total tasks</span>
            <strong>{pagination?.totalItems ?? tasks.length}</strong>
            <span className="summary-note">Across this workspace</span>
          </article>
          <article className="summary-card">
            <span className="summary-label">In progress</span>
            <strong>{inProgressCount}</strong>
            <span className="summary-note">Being worked on now</span>
          </article>
          <article className="summary-card">
            <span className="summary-label">Completed</span>
            <strong>{completedCount}</strong>
            <span className="summary-note">Finished this sprint</span>
          </article>
        </section>

        <form className="task-form" onSubmit={handleCreateTask}>
          <h2>Add a task</h2>
          <div className="form-fields">
            <input
              aria-label="Task title"
              placeholder="Task title"
              minLength={3}
              maxLength={100}
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <input
              aria-label="Description"
              placeholder="Description"
              maxLength={500}
              value={description}
              onChange={(event) => setDescription(event.target.value)}
            />
            <input
              aria-label="Tag"
              placeholder="Tag (optional)"
              maxLength={30}
              value={tag}
              onChange={(event) => setTag(event.target.value)}
            />
            <button type="submit" disabled={isSaving}>
              {isSaving ? "Adding…" : "Add task"}
            </button>
          </div>
        </form>

        {errorMessage && (
          <p className="error-message" role="alert">
            {errorMessage}
          </p>
        )}

        <section className="board" aria-label="Task board columns">
          {columns.map((column) => {
            const columnTasks = tasks.filter(
              (task) => task.status === column.status,
            );

            return (
              <div className="board-column" key={column.status}>
                <div className="column-heading">
                  <div className="column-title">
                    <span className={`column-dot ${column.color}`} />
                    <h2>{column.title}</h2>
                  </div>
                  <span className="task-count">{columnTasks.length}</span>
                </div>

                <div className="task-list">
                  {columnTasks.map((task) => (
                    <article className="task-card" key={task.id}>
                      <span className={`task-tag ${column.color}`}>
                        {task.tag}
                      </span>
                      <h3>{task.title}</h3>
                      {task.description && (
                        <p className="task-description">{task.description}</p>
                      )}

                      {task.attachments.map((attachment) => (
                        <div className="attachment-row" key={attachment.id}>
                          <span>
                            {attachment.originalName} ·{" "}
                            {(attachment.sizeBytes / 1024).toFixed(0)} KB
                          </span>
                          <button
                            className="download-button"
                            type="button"
                            onClick={() =>
                              void handleDownload(task.id, attachment)
                            }
                          >
                            Download
                          </button>
                        </div>
                      ))}

                      <label className="attachment-control">
                        Attach image
                        <input
                          type="file"
                          accept="image/jpeg,image/png"
                          onChange={(event) => {
                            const file = event.currentTarget.files?.[0];
                            void handleUpload(task.id, file);
                            event.currentTarget.value = "";
                          }}
                        />
                      </label>

                      <div className="task-footer">
                        <span className="task-owner">{task.owner}</span>
                        <span className="task-owner-label">Assignee</span>
                        <button
                          className="delete-button"
                          type="button"
                          onClick={() => void handleDeleteTask(task.id)}
                        >
                          Delete
                        </button>
                      </div>

                      <label className="status-control">
                        <span>Move to</span>
                        <select
                          aria-label={`Change status for ${task.title}`}
                          value={task.status}
                          onChange={(event) =>
                            void handleStatusChange(
                              task.id,
                              event.target.value as TaskStatus,
                            )
                          }
                        >
                          {columns.map((option) => (
                            <option key={option.status} value={option.status}>
                              {option.title}
                            </option>
                          ))}
                        </select>
                      </label>
                    </article>
                  ))}

                  {!isLoading && columnTasks.length === 0 && (
                    <p className="empty-column">No tasks here yet.</p>
                  )}
                </div>
              </div>
            );
          })}
        </section>

        <p className="prototype-note">
          Tasks are stored in memory and reset when the API restarts.
        </p>

        {/* Pagination */}
        {pagination && pagination.totalPages > 1 && (
          <nav className="pagination-controls" aria-label="Task pages">
            <button
              type="button"
              disabled={!pagination.hasPreviousPage}
              onClick={() => {
                setIsLoading(true);
                setPage((currentPage) => currentPage - 1);
              }}
            >
              Previous
            </button>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={!pagination.hasNextPage}
              onClick={() => setPage((currentPage) => currentPage + 1)}
            >
              Next
            </button>
          </nav>
        )}
      </section>
    </main>
  );
}

export default App;
