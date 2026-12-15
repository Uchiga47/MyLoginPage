const API_BASE = "http://localhost:5001";

// Small fetch wrapper: sends/receives JSON and turns
// backend error messages into thrown Errors for the UI.
export async function api(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(options.headers || {}) }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Request failed. Please try again.");
  }
  return data;
}
