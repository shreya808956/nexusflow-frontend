
import { useState } from "react";
import { useWorkflows } from "../workflows/WorkflowContext";
import { Workflow, Calendar, Trash2, Search } from "lucide-react";

function WorkflowList({ onOpenWorkflow }) {
  const {
    workflows,
    deleteWorkflow,
    openWorkflow,
    renameWorkflow,
    duplicateWorkflow,
  } = useWorkflows();

  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");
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

        <span>{workflows.length} Workflows</span>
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

              <h3>{workflow.name}</h3>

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
                        deleteWorkflow(workflow.id);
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

    </div>
  );
}

export default WorkflowList;
