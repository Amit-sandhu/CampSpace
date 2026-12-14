
const API_URL = "/api/focus";

async function request(endpoint, options = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers
      }
    });
  } catch {
    throw new Error(
      "Cannot connect to the Focus API. Check that the backend is running."
    );
  }

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok || result.status === "error") {
    throw new Error(
      result.message || `Request failed (${response.status}).`
    );
  }

  return result.data;
}

// Get all saved focus sessions from MySQL.
export async function getFocusSessions() {
  const sessions = await request("/sessions");

  return Array.isArray(sessions) ? sessions : [];
}

// Save one completed focus session in MySQL.
export async function createFocusSession(session) {
  return request("/sessions", {
    method: "POST",
    body: JSON.stringify({
      taskId: session.taskId,
      duration: session.duration,
      sessionType: session.sessionType,
      startedAt: session.startedAt
    })
  });
}
