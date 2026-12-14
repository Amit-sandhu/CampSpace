
const API_URL = "/api/focus";

// Send requests to the Express backend.
async function sendRequest(endpoint, options = {}) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers
    }
  });

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result;
}

// Convert MySQL API data into the format
// already used by the Focus React components.
function formatTask(task) {
  return {
    id: Number(task.id),
    title: task.title,
    type: task.category,
    completed: task.status === "Completed",
    createdAt: task.createdAt,
    completedAt: task.completedAt
  };
}

// Retrieve all available categories.
let categoriesCache = null;

async function getCategories() {
  if (!categoriesCache) {
    const result = await sendRequest("/categories");
    categoriesCache = result.data;
  }

  return categoriesCache;
}

// Find the database ID for a category name.
async function getCategoryId(categoryName) {
  const categories = await getCategories();

  const category = categories.find(
    (item) => item.name === categoryName
  );

  if (!category) {
    throw new Error("Invalid task category.");
  }

  return category.id;
}

// GET: Retrieve all tasks.
export async function getFocusTasks() {
  const result = await sendRequest("/tasks");

  return result.data.map(formatTask);
}

// POST: Create a new task.
export async function createFocusTask(task) {
  const categoryId = await getCategoryId(task.type);

  const result = await sendRequest("/tasks", {
    method: "POST",
    body: JSON.stringify({
      title: task.title,
      categoryId
    })
  });

  return formatTask(result.data);
}

// PUT: Update an existing task.
export async function updateFocusTask(id, task) {
  const categoryId = await getCategoryId(task.type);

  const result = await sendRequest(`/tasks/${id}`, {
    method: "PUT",
    body: JSON.stringify({
      title: task.title,
      categoryId
    })
  });

  return formatTask(result.data);
}

// PATCH: Change task completion status.
export async function updateFocusTaskStatus(id, completed) {
  const result = await sendRequest(`/tasks/${id}/complete`, {
    method: "PATCH",
    body: JSON.stringify({ completed })
  });

  return formatTask(result.data);
}

// DELETE: Soft-delete a task.
export async function deleteFocusTask(id) {
  return sendRequest(`/tasks/${id}`, {
    method: "DELETE"
  });
}