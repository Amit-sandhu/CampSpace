import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  createApiTask,
  deleteApiTask,
  getApiTasks,
  updateApiTask,
} from "./taskApi";
import "./ApiTasksPanel.css";

const PAGE_SIZE = 5;

const SORT_OPTIONS = {
  newest: { sort: "createdAt", order: "desc", label: "Newest first" },
  oldest: { sort: "createdAt", order: "asc", label: "Oldest first" },
  titleAsc: { sort: "title", order: "asc", label: "Title A–Z" },
  titleDesc: { sort: "title", order: "desc", label: "Title Z–A" },
};

function ApiTasksPanel() {
  const [tasks, setTasks] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [displayMode, setDisplayMode] = useState("pagination");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Study");
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const loadMoreRef = useRef(null);

  const hasMore = tasks.length < totalCount;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const loadTasks = useCallback(async ({
    requestedPage = 1,
    append = false,
    query = debouncedSearch,
    categoryValue = categoryFilter,
    statusValue = statusFilter,
    sortValue = sortOrder,
  } = {}) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }

    setError("");

    const sort = SORT_OPTIONS[sortValue] || SORT_OPTIONS.newest;

    try {
      const result = await getApiTasks({
        page: requestedPage,
        limit: PAGE_SIZE,
        search: query,
        category: categoryValue,
        status: statusValue,
        sort: sort.sort,
        order: sort.order,
      });

      if (!result || !Array.isArray(result.data)) {
        throw new Error("The task list could not be loaded.");
      }

      setTasks((previous) => {
        if (!append) return result.data;

        const combined = [...previous];
        const knownIds = new Set(previous.map((task) => String(task.id)));
        result.data.forEach((task) => {
          if (!knownIds.has(String(task.id))) combined.push(task);
        });
        return combined;
      });
      setTotalCount(Number.isFinite(result.total) ? result.total : result.data.length);
      setPage(requestedPage);
    } catch (requestError) {
      setError(requestError.message || "Could not load tasks.");
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [debouncedSearch, categoryFilter, statusFilter, sortOrder]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 350);

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadTasks({
        requestedPage: 1,
        append: false,
        query: debouncedSearch,
        categoryValue: categoryFilter,
        statusValue: statusFilter,
        sortValue: sortOrder,
      });
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadTasks, debouncedSearch, categoryFilter, statusFilter, sortOrder]);

  const loadMore = useCallback(() => {
    if (!loading && !loadingMore && hasMore && !error) {
      loadTasks({ requestedPage: page + 1, append: true });
    }
  }, [loading, loadingMore, hasMore, error, loadTasks, page]);

  useEffect(() => {
    if (displayMode !== "infinite" || !hasMore || loading || loadingMore || error) {
      return undefined;
    }

    const node = loadMoreRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return undefined;

    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) loadMore();
    }, { rootMargin: "140px" });

    observer.observe(node);
    return () => observer.disconnect();
  }, [displayMode, hasMore, loading, loadingMore, error, loadMore, tasks.length]);

  const visibleCountLabel = useMemo(() => {
    if (loading && tasks.length === 0) return "Loading tasks";
    if (totalCount === 0) return "0 tasks";
    return `${totalCount} ${totalCount === 1 ? "task" : "tasks"}`;
  }, [loading, tasks.length, totalCount]);

  async function handleAdd(event) {
    event.preventDefault();
    const cleanTitle = title.trim();

    if (cleanTitle.length < 3 || cleanTitle.length > 100) {
      setError("Task title must contain between 3 and 100 characters.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const matches = await getApiTasks({ page: 1, limit: 1000, search: cleanTitle });
      const duplicate = matches.data.some(
        (task) => task.title?.trim().toLocaleLowerCase() === cleanTitle.toLocaleLowerCase()
      );

      if (duplicate) {
        setError("A task with this title already exists.");
        return;
      }

      await createApiTask({
        title: cleanTitle,
        category,
        completed: false,
        createdAt: new Date().toISOString(),
      });

      setTitle("");
      setSearch("");
      setDebouncedSearch("");
      setCategoryFilter("all");
      setStatusFilter("all");
      setSortOrder("newest");
      setDisplayMode("pagination");
      setPage(1);
      setMessage("Task added successfully.");
      await loadTasks({
        requestedPage: 1,
        query: "",
        categoryValue: "all",
        statusValue: "all",
        sortValue: "newest",
      });
    } catch (requestError) {
      setError(requestError.message || "Could not create the task.");
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdate(task) {
    const cleanTitle = editTitle.trim();

    if (cleanTitle.length < 3 || cleanTitle.length > 100) {
      setError("Task title must contain between 3 and 100 characters.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updated = await updateApiTask(task.id, { ...task, title: cleanTitle });
      setTasks((previous) => previous.map((item) => (
        String(item.id) === String(task.id) ? updated : item
      )));
      setEditingId(null);
      setEditTitle("");
      setMessage("Task updated successfully.");
    } catch (requestError) {
      setError(requestError.message || "Could not update the task.");
    } finally {
      setSaving(false);
    }
  }

  async function handleToggle(task) {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updated = await updateApiTask(task.id, {
        ...task,
        completed: !task.completed,
      });
      setTasks((previous) => previous.map((item) => (
        String(item.id) === String(task.id) ? updated : item
      )));
      setMessage("Task status updated successfully.");
    } catch (requestError) {
      setError(requestError.message || "Could not update task status.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(task) {
    setSaving(true);
    setError("");
    setMessage("");

    try {
      await deleteApiTask(task.id);
      setTasks((previous) => previous.filter((item) => String(item.id) !== String(task.id)));
      setTotalCount((previous) => Math.max(0, previous - 1));
      setMessage("Task deleted successfully.");

      if (displayMode === "pagination" && tasks.length === 1 && page > 1) {
        await loadTasks({ requestedPage: page - 1 });
      } else if (displayMode === "pagination" && tasks.length > 1) {
        await loadTasks({ requestedPage: page });
      }
    } catch (requestError) {
      setError(requestError.message || "Could not delete the task.");
    } finally {
      setSaving(false);
    }
  }

  function changeFilter(setter, value) {
    setter(value);
    setPage(1);
  }

  return (
    <section className="api-tasks-panel" aria-labelledby="api-tasks-title">
      <header className="api-tasks-heading">
        <div className="api-tasks-title-wrap">
          <p className="api-tasks-eyebrow">TASKS</p>
          <h2 id="api-tasks-title">Task Manager</h2>
          <p className="api-tasks-subtitle">Add, organize and track your tasks.</p>
        </div>

        <div className="api-tasks-header-actions">
          <button
            className="api-button api-button-secondary"
            type="button"
            onClick={() => loadTasks({ requestedPage: 1 })}
            disabled={loading || saving}
          >
            {loading ? "Refreshing…" : "Refresh"}
          </button>
        </div>
      </header>

      <div className="api-tasks-summary-row">
        <span className="api-results-count">{visibleCountLabel}</span>
      </div>

      {error && (
        <div className="api-message api-error" role="alert">
          <div>
            <strong>Something needs attention</strong>
            <span>{error}</span>
          </div>
          <button
            type="button"
            className="api-button api-button-secondary"
            onClick={() => loadTasks({ requestedPage: 1 })}
            disabled={loading || saving}
          >
            Retry
          </button>
        </div>
      )}

      {message && !error && (
        <div className="api-message api-success" role="status">
          <span className="api-message-icon" aria-hidden="true">✓</span>
          {message}
          <button type="button" aria-label="Dismiss message" onClick={() => setMessage("")}>×</button>
        </div>
      )}

      <form className="api-task-form" onSubmit={handleAdd}>
        <label className="api-field api-field-title">
          <span>Task title</span>
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="e.g. Revise Java collections"
            minLength={3}
            maxLength={100}
            required
          />
          <small>Use 3–100 characters. Duplicate titles are blocked.</small>
        </label>

        <label className="api-field api-field-category">
          <span>Category</span>
          <select value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>Study</option>
            <option>Academic</option>
            <option>Learning</option>
            <option>Personal</option>
          </select>
        </label>

        <button className="api-button api-button-primary api-add-button" type="submit" disabled={saving}>
          {saving ? "Saving…" : "+ Add Task"}
        </button>
      </form>

      <div className="api-list-toolbar">
        <label className="api-search-field">
          <span className="api-search-icon" aria-hidden="true">⌕</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tasks…"
            aria-label="Search tasks"
          />
          {search && (
            <button type="button" className="api-clear-search" onClick={() => setSearch("")} aria-label="Clear search">×</button>
          )}
        </label>

        <label className="api-compact-field">
          <span>Category</span>
          <select value={categoryFilter} onChange={(event) => changeFilter(setCategoryFilter, event.target.value)}>
            <option value="all">All categories</option>
            <option value="Study">Study</option>
            <option value="Academic">Academic</option>
            <option value="Learning">Learning</option>
            <option value="Personal">Personal</option>
          </select>
        </label>

        <label className="api-compact-field">
          <span>Status</span>
          <select value={statusFilter} onChange={(event) => changeFilter(setStatusFilter, event.target.value)}>
            <option value="all">All statuses</option>
            <option value="pending">Pending</option>
            <option value="completed">Completed</option>
          </select>
        </label>

        <label className="api-compact-field api-sort-field">
          <span>Sort by</span>
          <select value={sortOrder} onChange={(event) => changeFilter(setSortOrder, event.target.value)}>
            {Object.entries(SORT_OPTIONS).map(([value, option]) => (
              <option key={value} value={value}>{option.label}</option>
            ))}
          </select>
        </label>
      </div>

      <div className="api-list-mode-row">
        <span className="api-mode-label">Display mode</span>
        <div className="api-mode-switch" role="group" aria-label="Task display mode">
          <button
            type="button"
            className={displayMode === "pagination" ? "is-active" : ""}
            aria-pressed={displayMode === "pagination"}
            onClick={() => {
              setDisplayMode("pagination");
              setPage(1);
              loadTasks({ requestedPage: 1, append: false });
            }}
          >
            Pagination
          </button>
          <button
            type="button"
            className={displayMode === "infinite" ? "is-active" : ""}
            aria-pressed={displayMode === "infinite"}
            onClick={() => {
              setDisplayMode("infinite");
              setPage(1);
              loadTasks({ requestedPage: 1, append: false });
            }}
          >
            Infinite scroll
          </button>
        </div>
      </div>

      {loading && tasks.length === 0 ? (
        <div className="api-loading-state" role="status">
          <span className="api-spinner" />
          <span>Loading tasks…</span>
        </div>
      ) : tasks.length === 0 && !error ? (
        <div className="api-empty-state">
          <span className="api-empty-icon" aria-hidden="true">✓</span>
          <strong>No tasks match these filters</strong>
          <p>Try a different search, clear the filters, or add a new task.</p>
          <button
            className="api-button api-button-secondary"
            type="button"
            onClick={() => {
              setSearch("");
              setDebouncedSearch("");
              setCategoryFilter("all");
              setStatusFilter("all");
              setSortOrder("newest");
            }}
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <ul className="api-task-list">
            {tasks.map((task) => (
              <li key={task.id} className="api-task-item">
                {editingId === task.id ? (
                  <form
                    className="api-edit-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      handleUpdate(task);
                    }}
                  >
                    <label className="api-edit-label">
                      <span className="sr-only">Edit task title</span>
                      <input
                        value={editTitle}
                        onChange={(event) => setEditTitle(event.target.value)}
                        minLength={3}
                        maxLength={100}
                        required
                        autoFocus
                      />
                    </label>
                    <div className="api-task-actions">
                      <button className="api-button api-button-primary" type="submit" disabled={saving}>Save</button>
                      <button className="api-button api-button-secondary" type="button" onClick={() => { setEditingId(null); setEditTitle(""); }} disabled={saving}>Cancel</button>
                    </div>
                  </form>
                ) : (
                  <>
                    <label className="api-task-info">
                      <input type="checkbox" checked={Boolean(task.completed)} onChange={() => handleToggle(task)} disabled={saving} />
                      <span className={task.completed ? "api-task-done" : "api-task-name"}>{task.title}</span>
                    </label>

                    <div className="api-task-meta">
                      <span className={`api-task-category api-category-${String(task.category || "general").toLowerCase()}`}>
                        {task.category || "General"}
                      </span>
                      <span className={`api-task-status ${task.completed ? "is-completed" : "is-pending"}`}>
                        {task.completed ? "Completed" : "Pending"}
                      </span>
                    </div>

                    <div className="api-task-actions">
                      <button className="api-button api-button-secondary" type="button" onClick={() => { setEditingId(task.id); setEditTitle(task.title); setError(""); }} disabled={saving}>Edit</button>
                      <button className="api-button api-button-danger-quiet" type="button" onClick={() => handleDelete(task)} disabled={saving}>Delete</button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>

          {displayMode === "pagination" ? (
            <nav className="api-pagination" aria-label="Task pages">
              <span>Page <strong>{page}</strong> of <strong>{totalPages}</strong></span>
              <div className="api-pagination-actions">
                <button className="api-button api-button-secondary" type="button" onClick={() => loadTasks({ requestedPage: page - 1 })} disabled={page <= 1 || loading || saving}>Previous</button>
                <button className="api-button api-button-primary" type="button" onClick={() => loadTasks({ requestedPage: page + 1 })} disabled={page >= totalPages || loading || saving}>Next page</button>
              </div>
            </nav>
          ) : (
            <div className="api-load-more" ref={loadMoreRef}>
              {loadingMore ? (
                <span className="api-load-more-status"><span className="api-spinner api-spinner-small" /> Loading more tasks…</span>
              ) : hasMore ? (
                <button className="api-button api-button-secondary" type="button" onClick={loadMore}>Load more tasks</button>
              ) : (
                <span className="api-load-more-status">You've reached the end of the list.</span>
              )}
            </div>
          )}
        </>
      )}

    </section>
  );
}

export default ApiTasksPanel;