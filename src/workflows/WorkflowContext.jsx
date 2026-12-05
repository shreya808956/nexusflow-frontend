
import { createContext, useContext, useEffect, useState } from "react";

const WorkflowContext = createContext();

export const useWorkflows = () => {
  return useContext(WorkflowContext);
};

const WORKFLOWS_STORAGE_KEY = "nexusflow-workflows";

export function WorkflowProvider({ children }) {

  const [workflows, setWorkflows] = useState(() => {
    try {
      const savedWorkflows = localStorage.getItem(WORKFLOWS_STORAGE_KEY);
      return savedWorkflows ? JSON.parse(savedWorkflows) : [];
    } catch (error) {
      console.error("Error loading workflows:", error);
      return [];
    }
  });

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

  
  const createWorkflow = (name) => {
    const newWorkflow = {
      id: crypto.randomUUID(),
      name: name,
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
  };

  // Delete a workflow
  const deleteWorkflow = (workflowId) => {
    setWorkflows((currentWorkflows) =>
      currentWorkflows.filter(
        (workflow) => workflow.id !== workflowId
      )
    );
  };


  return (
    <WorkflowContext.Provider
      value={{
  workflows,
  setWorkflows,
  createWorkflow,
  deleteWorkflow,
}}
    >
      {children}
    </WorkflowContext.Provider>
  );
}
