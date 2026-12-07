
import { useWorkflows } from "../workflows/WorkflowContext";
import { Workflow, Calendar, Trash2 } from "lucide-react";

function WorkflowList({ onOpenWorkflow }) {
  const {
  workflows,
  deleteWorkflow,
  openWorkflow,
  renameWorkflow,
  duplicateWorkflow,
} = useWorkflows();

  return (
    <div className="workflow-list-page">

      <div className="workflow-list-heading">
        <div>
          <h1>My Workflows</h1>
          <p>Manage and organize your IoT workflows.</p>
        </div>

        <span>{workflows.length} Workflows</span>
      </div>

      {workflows.length === 0 ? (

        <div className="empty-workflows">
          <Workflow size={45} />
          <h2>No workflows yet</h2>
          <p>Create your first workflow to get started.</p>
        </div>

      ) : (

        <div className="workflow-cards">

          {workflows.map((workflow) => (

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

              <div className="workflow-card-footer">

                <span>
                  {workflow.nodes.length} Nodes
                </span>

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
                    onClick={() => {
                    duplicateWorkflow(workflow.id);
              }}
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
