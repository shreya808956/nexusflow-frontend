
import { createContext, useContext, useEffect, useState } from "react";
import {
  getWorkflowsFromBackend,
  updateWorkflowOnBackend,
  saveWorkflowToBackend,
} from "../services/workflowApi";

const WorkflowContext = createContext();

export const useWorkflows = () => {
  return useContext(WorkflowContext);
};

const WORKFLOWS_STORAGE_KEY = "nexusflow-workflows";
const ACTIVE_WORKFLOW_KEY = "nexusflow-active-workflow";
const LEGACY_MIGRATION_KEY = "nexusflow-legacy-migrated";
// Convert backend workflows into frontend React Flow format
const convertBackendWorkflow = (workflow) => ({
  ...workflow,
  nodes: workflow.nodes.map((node) => ({
    ...node,
    data: {
      label: node.label || node.data?.label || node.id,
      nodeType: node.type,
      config: {
        ...(node.config || {}),
        ...(node.type === "filter"
          ? { threshold: node.config?.value }
          : {}),
      },
    },
  })),
  edges: workflow.edges || [],
  nodeCounter: 2,
});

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
  const [backendSyncVersion, setBackendSyncVersion] = useState(0);

  // Automatically load workflows from the backend when the app starts
  useEffect(() => {
    const loadBackendWorkflows = async () => {
      try {
        const backendWorkflows = await getWorkflowsFromBackend();

        const convertedWorkflows = backendWorkflows.map(
          convertBackendWorkflow
        );

        setWorkflows((currentWorkflows) => {
          const mergedWorkflows = [...currentWorkflows];

          convertedWorkflows.forEach((backendWorkflow) => {
            const existingIndex = mergedWorkflows.findIndex(
              (workflow) => workflow.id === backendWorkflow.id
            );

            if (existingIndex !== -1) {
              mergedWorkflows[existingIndex] = backendWorkflow;
            } else {
              mergedWorkflows.push(backendWorkflow);
            }
          });

          return mergedWorkflows;
        });

        setActiveWorkflowId((currentId) => {
          if (currentId) {
            return currentId;
          }

          return convertedWorkflows[0]?.id ?? null;
        });
        setBackendSyncVersion((version) => version + 1);
        console.log("Backend workflows loaded successfully!");
      } catch (error) {
        console.error("Could not load backend workflows:", error);
      }
    };

    loadBackendWorkflows();
  }, []);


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
  // Rename an existing workflow
  const renameWorkflow = async (workflowId, newName) => {
  const trimmedName = newName.trim();

  if (!trimmedName) {
    return;
  }

  const workflowToRename = workflows.find(
    (workflow) => workflow.id === workflowId
  );

  if (!workflowToRename) {
    return;
  }

  const updatedWorkflow = {
    ...workflowToRename,
    name: trimmedName,
    updatedAt: new Date().toISOString(),
  };

  // Update frontend state
  setWorkflows((currentWorkflows) =>
    currentWorkflows.map((workflow) =>
      workflow.id === workflowId ? updatedWorkflow : workflow
    )
  );

  // Update the backend
    
  try {
    const backendWorkflows = await getWorkflowsFromBackend();

    const existsInBackend = backendWorkflows.some(
      (workflow) => workflow.id === workflowId
    );

    if (existsInBackend) {
      const backendNodes = updatedWorkflow.nodes.map(
        ({ id, type, position, data }) => {
          const config = { ...(data.config || {}) };

          if (type === "filter") {
            config.field = config.field || "temperature";
            config.value = Number(config.threshold ?? 30);
            delete config.threshold;
          }

          return {
            id,
            type,
            position,
            label: data.label,
            config,
          };
        }
      );

      const backendWorkflowData = {
        ...updatedWorkflow,
        nodes: backendNodes,
        edges: updatedWorkflow.edges.map(
          ({ id, source, target }) => ({ id, source, target })
        ),
      };

      await updateWorkflowOnBackend(workflowId, backendWorkflowData);

      console.log("Workflow renamed in backend successfully!");
    }
  } catch (error) {
    console.error("Could not rename workflow in backend:", error);
  }
};
// Duplicate an existing workflow
const duplicateWorkflow = async (workflowId) => {
  const originalWorkflow = workflows.find(
    (workflow) => workflow.id === workflowId
  );

  if (!originalWorkflow) {
    return;
  }

  const newWorkflow = {
    ...originalWorkflow,
    id: crypto.randomUUID(),
    name: `${originalWorkflow.name} Copy`,
    nodes: JSON.parse(JSON.stringify(originalWorkflow.nodes)),
    edges: JSON.parse(JSON.stringify(originalWorkflow.edges)),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  // Add duplicate to frontend
  setWorkflows((currentWorkflows) => [
    ...currentWorkflows,
    newWorkflow,
  ]);

  // Save duplicate to backend if it is a valid workflow
  try {
    if (newWorkflow.nodes.length >= 2 && newWorkflow.edges.length >= 1) {
      const backendNodes = newWorkflow.nodes.map(
        ({ id, type, position, data }) => {
          const config = { ...(data.config || {}) };

          if (type === "filter") {
            config.field = config.field || "temperature";
            config.value = Number(config.threshold ?? 30);
            delete config.threshold;
          }

          return {
            id,
            type,
            position,
            label: data.label,
            config,
          };
        }
      );

      const backendWorkflowData = {
        ...newWorkflow,
        nodes: backendNodes,
        edges: newWorkflow.edges.map(
          ({ id, source, target }) => ({ id, source, target })
        ),
      };

      await saveWorkflowToBackend(backendWorkflowData);

      console.log("Duplicated workflow saved to backend!");
    }
  } catch (error) {
    console.error("Could not save duplicated workflow:", error);
  }
};
  return (
    <WorkflowContext.Provider
      value={{
        workflows,
        setWorkflows,
        activeWorkflowId,
        setActiveWorkflowId,
        backendSyncVersion,
        createWorkflow,
        openWorkflow,
        deleteWorkflow,
        renameWorkflow,
        duplicateWorkflow,
      }}
    >
      {children}
    </WorkflowContext.Provider>
  );
}
