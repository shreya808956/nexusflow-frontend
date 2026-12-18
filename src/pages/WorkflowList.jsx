
import { useState } from "react";
import {
  getWorkflowsFromBackend,
  deleteWorkflowFromBackend,
} from "../services/workflowApi";
import { useWorkflows } from "../workflows/WorkflowContext";
import {
  Workflow,
  Calendar,
  Trash2,
  Search,
  Eye,
  X,
  RefreshCw,
} from "lucide-react";

const convertBackendWorkflow = (workflow) => ({
  ...workflow,
  nodes: workflow.nodes.map((node) => ({
    ...node,
    data: {
      label: node.data?.label || node.id,
      nodeType: node.type,
      config: {
        ...(node.config || {}),
        ...(node.type === "filter"
          ? {
              threshold: node.config?.value,
            }
          : {}),
      },
    },
  })),
  edges: workflow.edges,
  nodeCounter: 2,
});


function WorkflowList({ onOpenWorkflow }) {
  const {
    workflows,
    setWorkflows,
    deleteWorkflow,
    openWorkflow,
    renameWorkflow,
    duplicateWorkflow,
  } = useWorkflows();

  const [searchTerm, setSearchTerm] = useState("");

const refreshFromBackend = async () => {
  try {
    const backendWorkflows = await getWorkflowsFromBackend();

    const convertedWorkflows = backendWorkflows.map(
      convertBackendWorkflow
    );

    setWorkflows((currentWorkflows) => {
      const backendIds = new Set(
        convertedWorkflows.map((workflow) => workflow.id)
      );

      const localOnlyWorkflows = currentWorkflows.filter(
        (workflow) => !backendIds.has(workflow.id)
      );

      return [...localOnlyWorkflows, ...convertedWorkflows];
    });

    alert("Workflows refreshed from backend successfully!");
  } catch (error) {
    console.error("Backend refresh error:", error);
    alert("Failed to refresh workflows: " + error.message);
  }
};

const handleDeleteWorkflow = async (workflow) => {
  try {
    const backendWorkflows = await getWorkflowsFromBackend();

    const existsInBackend = backendWorkflows.some(
      (item) => item.id === workflow.id
    );

    if (existsInBackend) {
      await deleteWorkflowFromBackend(workflow.id);
    }

    deleteWorkflow(workflow.id);

    alert("Workflow deleted successfully!");
  } catch (error) {
    console.error("Workflow delete error:", error);
    alert("Failed to delete workflow: " + error.message);
  }
};


  const [sortOrder, setSortOrder] = useState("newest");
  const [previewWorkflow, setPreviewWorkflow] = useState(null);
  const totalWorkflows = workflows.length;

const totalNodes = workflows.reduce(
  (total, workflow) => total + workflow.nodes.length,
  0
);

const totalConnections = workflows.reduce(
  (total, workflow) => total + workflow.edges.length,
  0
);

  const filteredWorkflows = workflows.filter((workflow) =>
    workflow.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  const sortedWorkflows = [...filteredWorkflows].sort((a, b) => {
  if (sortOrder === "newest") {
    return new Date(b.createdAt) - new Date(a.createdAt);
  }

  if (sortOrder === "oldest") {
    return new Date(a.createdAt) - new Date(b.createdAt);
  }

  if (sortOrder === "name") {
    return a.name.localeCompare(b.name);
  }

  return 0;
});

  return (
    <div className="workflow-list-page">

      
<div className="workflow-list-heading">
  <div>
    <h1>My Workflows</h1>
    <p>Manage and organize your IoT workflows.</p>
  </div>

  <div className="workflow-heading-actions">
    <button
  className="refresh-backend-btn"
  onClick={refreshFromBackend}
>
  <RefreshCw size={16} />
  Refresh from Backend
</button>

    <span>{workflows.length} Workflows</span>
  </div>
</div>

      <div className="workflow-stats">

  <div className="stat-card">
    <h3>Total Workflows</h3>
    <p>{totalWorkflows}</p>
  </div>

  <div className="stat-card">
    <h3>Total Nodes</h3>
    <p>{totalNodes}</p>
  </div>

  <div className="stat-card">
    <h3>Total Connections</h3>
    <p>{totalConnections}</p>
  </div>

</div>

     <div className="workflow-search">
  <Search className="workflow-search-icon" size={18} />

  <input
    type="text"
    placeholder="Search workflows..."
    value={searchTerm}
    onChange={(e) => setSearchTerm(e.target.value)}
  />
</div>
<div className="workflow-sort">
  <label htmlFor="workflow-sort">Sort by:</label>

  <select
    id="workflow-sort"
    value={sortOrder}
    onChange={(e) => setSortOrder(e.target.value)}
  >
    <option value="newest">Newest First</option>
    <option value="oldest">Oldest First</option>
    <option value="name">Name (A–Z)</option>
  </select>
</div>

      {workflows.length === 0 ? (

        <div className="empty-workflows">
          <Workflow size={45} />
          <h2>No workflows yet</h2>
          <p>Create your first workflow to get started.</p>
        </div>

      ) : filteredWorkflows.length === 0 ? (

        <div className="empty-workflows">
          <Workflow size={45} />
          <h2>No matching workflows</h2>
          <p>Try searching with a different workflow name.</p>
        </div>

      ) : (

        <div className="workflow-cards">

          {sortedWorkflows.map((workflow) => (

            <div className="workflow-card" key={workflow.id}>

              <div className="workflow-card-icon">
                <Workflow size={25} />
              </div>

              <div className="workflow-card-title">
  <h3>{workflow.name}</h3>

  <span
    className={`workflow-status ${
      workflow.nodes.length > 0 ? "configured" : "empty"
    }`}
  >
    {workflow.nodes.length > 0 ? "Configured" : "Empty"}
  </span>
</div>

              <p>
  <Calendar size={15} />
  Created:{" "}
  {new Date(workflow.createdAt).toLocaleDateString()}
</p>

<p>
  <Calendar size={15} />
  Last Updated:{" "}
  {new Date(
    workflow.updatedAt || workflow.createdAt
  ).toLocaleString()}
</p>

              <div className="workflow-card-footer">

                <span>{workflow.nodes.length} Nodes</span>

                <div className="workflow-card-actions">
                  <button
                 onClick={() => setPreviewWorkflow(workflow)}
                  >
                 <Eye size={16} />
                    Preview
                 </button>

                  <button
                    onClick={() => {
                      openWorkflow(workflow.id);
                      onOpenWorkflow();
                    }}
                  >
                    Open
                  </button>

                  <button
                    onClick={() => {
                      const newName = window.prompt(
                        "Enter new workflow name:",
                        workflow.name
                      );

                      if (newName !== null && newName.trim()) {
                        renameWorkflow(workflow.id, newName);
                      }
                    }}
                  >
                    Rename
                  </button>

                  
<button
  onClick={() => {
    const confirmDelete = window.confirm(
      `Are you sure you want to delete "${workflow.name}"?`
    );

    if (confirmDelete) {
      handleDeleteWorkflow(workflow);
    }
  }}
>
  <Trash2 size={16} />
  Delete
</button>


                  <button
                    onClick={() => duplicateWorkflow(workflow.id)}
                  >
                    Duplicate
                  </button>

                </div>
              </div>
            </div>

          ))}

        </div>

      )}
            

      {previewWorkflow && (
        <div className="preview-overlay">
          <div className="preview-modal">

            <div className="preview-header">
              <h2>{previewWorkflow.name}</h2>

              <button
                onClick={() => setPreviewWorkflow(null)}
              >
                <X size={20} />
              </button>
            </div>

            
<div className="preview-summary">
  <p>
    Total Nodes: {previewWorkflow.nodes.length}
  </p>

  <p>
    Total Connections: {previewWorkflow.edges.length}
  </p>

  <p>
    Created On:{" "}
    {new Date(previewWorkflow.createdAt).toLocaleDateString()}
  </p>

  <p>
    Last Updated:{" "}
    {new Date(
      previewWorkflow.updatedAt || previewWorkflow.createdAt
    ).toLocaleString()}
  </p>
</div>


            <h3>Workflow Nodes</h3>

            {previewWorkflow.nodes.length === 0 ? (
              <p>No nodes available in this workflow.</p>
            ) : (
              
             
previewWorkflow.nodes.map((node) => (
  <div className="preview-node" key={node.id}>
    <strong>
      {node.data?.label || node.data?.name || node.id}
    </strong>

    <span
            className={`preview-node-type ${
        node.data?.nodeType === "sensor"
          ? "sensor"
          : node.data?.nodeType === "filter"
          ? "filter"
          : node.data?.nodeType === "threshold"
          ? "threshold"
          : node.data?.nodeType === "alert"
          ? "alert"
          : "default"
      }`}
    >
      {node.data?.nodeType || node.type || "Unknown"}
    </span>

    <span>ID: {node.id}</span>

    <div className="preview-node-config">
      {node.data?.nodeType === "sensor" && (
        <>
          <span>Sensor Type: {node.data.config?.sensorType}</span>
          <span>Unit: {node.data.config?.unit}</span>
          <span>
            Sampling Interval: {node.data.config?.samplingInterval}
          </span>
        </>
      )}

      {node.data?.nodeType === "filter" && (
        <>
          <span>Operator: {node.data.config?.operator}</span>
          <span>Threshold: {node.data.config?.threshold}</span>
        </>
      )}
            {node.data?.nodeType === "threshold" && (
        <>
          <span>
            Sensor Field: {node.data.config?.field}
          </span>

          <span>
            Operator: {node.data.config?.operator}
          </span>

          <span>
            Threshold Value: {node.data.config?.value}
          </span>
        </>
      )}

      {node.data?.nodeType === "alert" && (
        <>
          <span>Message: {node.data.config?.message}</span>
          <span>Severity: {node.data.config?.severity}</span>
        </>
      )}
    </div>
  </div>
))

    
              
            )}

            {/* Preview Footer */}

<h3>Workflow Connections</h3>

{previewWorkflow.edges.length === 0 ? (
  <p>No connections available in this workflow.</p>
) : (
  <div className="preview-connections">
    {previewWorkflow.edges.map((edge) => {
      const sourceNode = previewWorkflow.nodes.find(
        (node) => node.id === edge.source
      );

      const targetNode = previewWorkflow.nodes.find(
        (node) => node.id === edge.target
      );

      return (
        <div className="preview-connection" key={edge.id}>
          <div>
            <strong>
              {sourceNode?.data?.label || edge.source}
            </strong>
          </div>

          <span className="connection-arrow">↓</span>

          <div>
            <strong>
              {targetNode?.data?.label || edge.target}
            </strong>
          </div>

          <span className="connection-type">
            Connection Type: {edge.type || "Default"}
          </span>
        </div>
      );
    })}
  </div>
)}

            <div className="preview-footer">
              <button
                className="preview-open-button"
                onClick={() => {
                  openWorkflow(previewWorkflow.id);
                  setPreviewWorkflow(null);
                  onOpenWorkflow();
                }}
              >
                Open Workflow
              </button>
            </div>

          </div>
        </div>
      )}



    </div>
  );
}

export default WorkflowList;



    