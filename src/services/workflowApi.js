
const API_BASE_URL = "http://localhost:5000/api";

// Save a new workflow to the backend
export const saveWorkflowToBackend = async (workflow) => {
  try {
    const response = await fetch(`${API_BASE_URL}/workflows`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(workflow),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Failed to save workflow."
      );
    }

    return result;
  } catch (error) {
    console.error("Backend save error:", error);
    throw error;
  }
};

// Update an existing workflow in the backend
export const updateWorkflowOnBackend = async (id, workflow) => {
  try {
    const response = await fetch(`${API_BASE_URL}/workflows/${id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(workflow),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Failed to update workflow."
      );
    }

    return result;
  } catch (error) {
    console.error("Backend update error:", error);
    throw error;
  }
};

// Get all workflows from the backend
export const getWorkflowsFromBackend = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/workflows`);

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Failed to fetch workflows."
      );
    }

    return result.data;
  } catch (error) {
    console.error("Backend fetch error:", error);
    throw error;
  }
};

// Delete a workflow from the backend
export const deleteWorkflowFromBackend = async (id) => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/workflows/${id}`,
      {
        method: "DELETE",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || "Failed to delete workflow."
      );
    }

    return result;
  } catch (error) {
    console.error("Backend delete error:", error);
    throw error;
  }
};

