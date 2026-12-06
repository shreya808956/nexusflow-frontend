
import { createContext, useContext, useEffect, useState } from "react";

const WorkflowContext = createContext();

export const useWorkflows = () => {
  return useContext(WorkflowContext);
};

const WORKFLOWS_STORAGE_KEY = "nexusflow-workflows";
const ACTIVE_WORKFLOW_KEY = "nexusflow-active-workflow";
const LEGACY_MIGRATION_KEY = "nexusflow-legacy-migrated";

// Load workflows and preserve the previously saved workflow
const loadWorkflows = () => {
  let loadedWorkflows = [];

  try {
    const savedWorkflows = localStorage.getItem(WORKFLOWS_STORAGE_KEY);

    loadedWorkflows = savedWorkflows
      ? JSON.parse(savedWorkflows)
      : [];

    if (!Array.isArray(loadedWorkflows)) {
      loadedWorkflows = [];
    }

    // Ensure every workflow has its required data
    loadedWorkflows = loadedWorkflows.map((workflow) => ({
      ...workflow,
      nodes: workflow.nodes ?? [],
      edges: workflow.edges ?? [],
      nodeCounter: workflow.nodeCounter ?? 2,
    }));

    // Migrate the older single-workflow data once
    const migrationDone = localStorage.getItem(LEGACY_MIGRATION_KEY);

    if (migrationDone !== "true") {
      const legacyData = localStorage.getItem("nexusflow-workflow");

      if (legacyData) {
        const oldWorkflow = JSON.parse(legacyData);

        if (
          oldWorkflow.nodes?.length > 0 ||
          oldWorkflow.edges?.length > 0
        ) {
          loadedWorkflows.push({
            id: crypto.randomUUID(),
            name: "My Existing Workflow",
            nodes: oldWorkflow.nodes ?? [],
            edges: oldWorkflow.edges ?? [],
            nodeCounter: oldWorkflow.nodeCounter ?? 2,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      }

      localStorage.setItem(LEGACY_MIGRATION_KEY, "true");
    }
  } catch (error) {
    console.error("Error loading workflows:", error);
  }

  return loadedWorkflows;
};

export function WorkflowProvider({ children }) {
  const [workflows, setWorkflows] = useState(loadWorkflows);

  const [activeWorkflowId, setActiveWorkflowId] = useState(() => {
    return localStorage.getItem(ACTIVE_WORKFLOW_KEY) || null;
  });

  // Save all workflows
  useEffect(() => {
    try {
      localStorage.setItem(
        WORKFLOWS_STORAGE_KEY,
        JSON.stringify(workflows)
      );
    } catch (error) {
      console.error("Error saving workflows:", error);
    }
  }, [workflows]);

  // Save the active workflow ID
  useEffect(() => {
    if (activeWorkflowId) {
      localStorage.setItem(ACTIVE_WORKFLOW_KEY, activeWorkflowId);
    } else {
      localStorage.removeItem(ACTIVE_WORKFLOW_KEY);
    }
  }, [activeWorkflowId]);

  // Create a new workflow
  const createWorkflow = (name) => {
    const newWorkflow = {
      id: crypto.randomUUID(),
      name,
      nodes: [],
      edges: [],
      nodeCounter: 2,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    setWorkflows((currentWorkflows) => [
      ...currentWorkflows,
      newWorkflow,
    ]);

    setActiveWorkflowId(newWorkflow.id);

    return newWorkflow;
  };

  // Open a workflow
  const openWorkflow = (workflowId) => {
    setActiveWorkflowId(workflowId);
  };

  // Delete a workflow
  const deleteWorkflow = (workflowId) => {
    const remainingWorkflows = workflows.filter(
      (workflow) => workflow.id !== workflowId
    );

    setWorkflows(remainingWorkflows);

    if (activeWorkflowId === workflowId) {
      setActiveWorkflowId(remainingWorkflows[0]?.id ?? null);
    }
  };

  return (
    <WorkflowContext.Provider
      value={{
        workflows,
        setWorkflows,
        activeWorkflowId,
        setActiveWorkflowId,
        createWorkflow,
        openWorkflow,
        deleteWorkflow,
      }}
    >
      {children}
    </WorkflowContext.Provider>
  );
}
