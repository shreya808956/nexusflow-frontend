
const API_BASE_URL = "http://localhost:5000/api";

// Reusable API request helper with a 10-second timeout
const apiRequest = async (url, options = {}) => {
  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 10000);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || `Request failed with status ${response.status}`
      );
    }

    return result;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error(
        "Backend request timed out. Please try again."
      );
    }

    if (error instanceof TypeError) {
      throw new Error(
        "Unable to connect to the backend. Please check your connection."
      );
    }

    throw error;
  } finally {
    clearTimeout(timeout);
  }
};

// Save a new workflow
export const saveWorkflowToBackend = async (workflow) => {
  return apiRequest(`${API_BASE_URL}/workflows`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(workflow),
  });
};

// Update an existing workflow
export const updateWorkflowOnBackend = async (id, workflow) => {
  return apiRequest(`${API_BASE_URL}/workflows/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(workflow),
  });
};

// Get all workflows
export const getWorkflowsFromBackend = async () => {
  const result = await apiRequest(`${API_BASE_URL}/workflows`);
  return result.data;
};

// Delete a workflow
export const deleteWorkflowFromBackend = async (id) => {
  return apiRequest(`${API_BASE_URL}/workflows/${id}`, {
    method: "DELETE",
  });
};
