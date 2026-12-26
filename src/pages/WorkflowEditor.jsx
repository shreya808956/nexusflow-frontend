
import { useCallback, useEffect, useRef, useState } from "react";
import { useWorkflows } from "../workflows/WorkflowContext";
import {
  saveWorkflowToBackend,
  updateWorkflowOnBackend,
  getWorkflowsFromBackend,
} from "../services/workflowApi";

import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";
import PropertiesPanel from "../panels/PropertiesPanel";
import "../styles/workflow.css";

import SensorNode from "../nodes/SensorNode";
import FilterNode from "../nodes/FilterNode";
import AlertNode from "../nodes/AlertNode";
import ThresholdNode from "../nodes/ThresholdNode";
import MovingAverageNode from "../nodes/MovingAverageNode";

const initialNodes = [
  {
    id: "sensor-1",
    type: "sensor",
    position: { x: 100, y: 140 },
    data: {
      label: "Temperature Sensor",
      nodeType: "sensor",
      config: {
        sensorType: "Temperature",
        unit: "°C",
        samplingInterval: 5,
      },
    },
  },
  {
    id: "filter-1",
    type: "filter",
    position: { x: 400, y: 140 },
    data: {
      label: "Temperature Filter",
      nodeType: "filter",
      config: {
        operator: ">",
        threshold: 30,
      },
    },
  },
  
   
  {
    id: "threshold-1",
    type: "threshold",
    position: { x: 700, y: 140 },
    data: {
      label: "Temperature Threshold",
      nodeType: "threshold",
      config: {
        field: "temperature",
        operator: ">=",
        value: 35,
      },
    },
  },
  {
    id: "alert-1",
    type: "alert",
    position: { x: 1000, y: 140 },
    data: {
      label: "Alert Notification",
      nodeType: "alert",
      config: {
        message: "Temperature exceeded the safe limit!",
        severity: "Warning",
            },
    },
  },
];

const initialEdges = [
  {
    id: "edge-1",
    source: "sensor-1",
    target: "filter-1",
    animated: true,
  },
  {
    id: "edge-2",
    source: "filter-1",
    target: "threshold-1",
    animated: true,
  },
  {
    id: "edge-3",
    source: "threshold-1",
    target: "alert-1",
    animated: true,
  },
];


const nodeTypes = {
  sensor: SensorNode,
  filter: FilterNode,
  movingAverage: MovingAverageNode,
  threshold: ThresholdNode,
  alert: AlertNode,
};
const STORAGE_KEY = "nexusflow-workflow";

function WorkflowEditor() {
 const {
  workflows,
  activeWorkflowId,
  setWorkflows,
  setActiveWorkflowId,
  backendSyncVersion,
} = useWorkflows();
  console.log("Active Workflow ID:", activeWorkflowId);
  console.log("Workflows Array:", workflows);

  const activeWorkflow = workflows.find(
    (workflow) => workflow.id === activeWorkflowId
  );

  const [selectedNode, setSelectedNode] = useState(null);
  const [connectionError, setConnectionError] = useState("");
  const [invalidNodeIds, setInvalidNodeIds] = useState([]);
  const [validationErrors, setValidationErrors] = useState([]);

  const [nodes, setNodes, onNodesChange] = useNodesState(
    activeWorkflow?.nodes ?? initialNodes
  );

  const [edges, setEdges, onEdgesChange] = useEdgesState(
    activeWorkflow?.edges ?? initialEdges
  );

  const [nodeCounter, setNodeCounter] = useState(
    activeWorkflow?.nodeCounter ?? 3
  );

  const historyRef = useRef({
    past: [],
    future: [],
  });

  const pendingWorkflowLoadRef = useRef(null);
  const importFileRef = useRef(null);
  const reactFlowInstance = useRef(null);

  // Load the selected workflow whenever it changes.
  useEffect(() => {
    if (!activeWorkflowId || !activeWorkflow) {
      return;
    }

    pendingWorkflowLoadRef.current = activeWorkflowId;

    setNodes(activeWorkflow.nodes ?? initialNodes);
    setEdges(activeWorkflow.edges ?? initialEdges);
    setNodeCounter(activeWorkflow.nodeCounter ?? 2);

    setSelectedNode(null);

    historyRef.current = {
      past: [],
      future: [],
    };
  }, [activeWorkflowId, backendSyncVersion]);

  // Automatically save changes to the active workflow.
  useEffect(() => {
    if (!activeWorkflowId) {
      return;
    }

    if (pendingWorkflowLoadRef.current === activeWorkflowId) {
      pendingWorkflowLoadRef.current = null;
      return;
    }

    setWorkflows((currentWorkflows) =>
      currentWorkflows.map((workflow) =>
        workflow.id === activeWorkflowId
          ? {
              ...workflow,
              nodes,
              edges,
              nodeCounter,
              updatedAt: new Date().toISOString(),
            }
          : workflow
      )
    );
  }, [nodes, edges, nodeCounter, activeWorkflowId, setWorkflows]);

  const saveHistory = () => {
    historyRef.current.past.push({
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
    });

    historyRef.current.future = [];
  };

  const undo = () => {
    const history = historyRef.current;

    if (history.past.length === 0) {
      return;
    }

    const previousState = history.past.pop();

    history.future.push({
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
    });

    setNodes(previousState.nodes);
    setEdges(previousState.edges);

    setSelectedNode(
      previousState.nodes.find(
        (node) => node.id === selectedNode?.id
      ) || null
    );
  };

  const redo = () => {
    const history = historyRef.current;

    if (history.future.length === 0) {
      return;
    }

    const nextState = history.future.pop();

    history.past.push({
      nodes: JSON.parse(JSON.stringify(nodes)),
      edges: JSON.parse(JSON.stringify(edges)),
    });

    setNodes(nextState.nodes);
    setEdges(nextState.edges);

    setSelectedNode(
      nextState.nodes.find(
        (node) => node.id === selectedNode?.id
      ) || null
    );
  };

  
    const isValidConnection = useCallback(
  (connection) => {
    const sourceNode = nodes.find(
      (node) => node.id === connection.source
    );

    const targetNode = nodes.find(
      (node) => node.id === connection.target
    );

    if (!sourceNode || !targetNode) {
      return false;
    }

    const sourceType = sourceNode.data.nodeType;
    const targetType = targetNode.data.nodeType;

    const valid =
      (sourceType === "sensor" && targetType === "filter") ||
      (sourceType === "sensor" && targetType === "movingAverage") ||
      (sourceType === "filter" && targetType === "threshold") ||
      (sourceType === "filter" && targetType === "movingAverage") ||
      (sourceType === "movingAverage" && targetType === "threshold") ||
      (sourceType === "threshold" && targetType === "alert");

    if (!valid) {
      setConnectionError(
        `Invalid connection: ${sourceType} cannot connect to ${targetType}.`
      );
    } else {
      setConnectionError("");
    }

    return valid;
  },
  [nodes]
);
  const onConnect = useCallback(
    (connection) => {
      if (!isValidConnection(connection)) {
        return;
      }

      saveHistory();

      setEdges((currentEdges) =>
        addEdge(
          {
            ...connection,
            animated: true,
          },
          currentEdges
        )
      );
    },
    [setEdges, isValidConnection]
  );

  const onNodeClick = useCallback((event, node) => {
    setSelectedNode(node);
  }, []);
  const onSelectionChange = useCallback(({ nodes: selectedNodes }) => {
  setSelectedNode(selectedNodes[0] || null);
 }, []);

  // Keep compatibility with the existing node name input.
  const updateNode = (nodeId, updates) => {
    const updatedData =
      typeof updates === "string" ? { label: updates } : updates;

    const applyUpdate = (node) => {
      if (node.id !== nodeId) {
        return node;
      }

      return {
        ...node,
        data: {
          ...node.data,
          ...updatedData,
          config: {
            ...(node.data.config || {}),
            ...(updatedData.config || {}),
          },
        },
      };
    };

    setNodes((currentNodes) => currentNodes.map(applyUpdate));

    setSelectedNode((currentNode) =>
      currentNode ? applyUpdate(currentNode) : currentNode
    );
  };

 const addNode = (nodeName, position = null) => {
    const nodeType =
  nodeName === "Moving Average"
    ? "movingAverage"
    : nodeName.toLowerCase();
    const newNode = {
      id: `${nodeType}-${nodeCounter}`,
type: nodeType,
nodeType: nodeType,
      position: position || {
  x: 180 + nodeCounter * 40,
  y: 320 + nodeCounter * 25,
},
      data: {
  label: `${nodeName} ${nodeCounter}`,
  nodeType: nodeType,
        config:
          nodeName === "Sensor"
            ? {
                sensorType: "Temperature",
                unit: "°C",
                samplingInterval: 5,
              }
            : nodeName === "Filter"
              ? {
                  operator: ">",
                  threshold: 30,
                }
                            : nodeName === "Threshold"
                ? {
                    field: "temperature",
                    operator: ">=",
                    value: 35,
                  }
                  : nodeName === "Moving Average"
  ? {
      field: "temperature",
      windowSize: 5,
    }
                : nodeName === "Alert"
                  ? {
                      message: "Temperature exceeded the safe limit!",
                      severity: "Warning",
                    }
                  : {},
      },
    };

    saveHistory();

    setNodes((currentNodes) => [...currentNodes, newNode]);
    setNodeCounter((count) => count + 1);
  };
const onDragStart = (event, nodeName) => {
  event.dataTransfer.setData("application/reactflow", nodeName);
  event.dataTransfer.effectAllowed = "move";
};
  const resetWorkflow = () => {
    setNodes(initialNodes);
    setEdges(initialEdges);
    setNodeCounter(2);
    setSelectedNode(null);

    historyRef.current = {
      past: [],
      future: [],
    };
  };

  const deleteSelectedNode = () => {
    if (!selectedNode) {
      return;
    }

    saveHistory();

    setNodes((currentNodes) =>
      currentNodes.filter((node) => node.id !== selectedNode.id)
    );

    setEdges((currentEdges) =>
      currentEdges.filter(
        (edge) =>
          edge.source !== selectedNode.id &&
          edge.target !== selectedNode.id
      )
    );

    setSelectedNode(null);
  };

  useEffect(() => {
    const handleKeyDown = (event) => {
     
      // Undo: Ctrl + Z.
      if (event.ctrlKey && event.key.toLowerCase() === "z") {
        event.preventDefault();
        undo();
        return;
      }

      // Redo: Ctrl + Y.
      if (event.ctrlKey && event.key.toLowerCase() === "y") {
        event.preventDefault();
        redo();
        return;
      }

      // Don't delete nodes while typing in input fields.
      const target = event.target;

      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.tagName === "SELECT" ||
        target.isContentEditable
      ) {
        return;
      }

      // Delete selected edge or node.
     if (
  event.key === "Delete" ||
  event.key === "Backspace" ||
  event.code === "Delete" ||
  event.code === "NumpadDecimal"
) {
        const selectedEdges = edges.filter((edge) => edge.selected);

        if (selectedEdges.length > 0) {
          saveHistory();

          setEdges((currentEdges) =>
            currentEdges.filter((edge) => !edge.selected)
          );

          return;
        }

        deleteSelectedNode();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedNode, nodes, edges]);

  const validateWorkflow = () => {
    const errors = [];
    const invalidNodeIds = [];

    if (nodes.length === 0) {
      errors.push("Workflow must contain at least one node.");
    }

    nodes.forEach((node) => {
      const errorsBeforeNode = errors.length;
      const { label, nodeType, config } = node.data || {};

      if (!label || !label.trim()) {
        errors.push(`Node ${node.id} is missing a name.`);
      }

      if (!nodeType) {
        errors.push(`Node ${node.id} is missing its node type.`);
        invalidNodeIds.push(node.id);
        return;
      }

      if (!config) {
        errors.push(`Node ${node.id} is missing its configuration.`);
        invalidNodeIds.push(node.id);
        return;
      }

      if (nodeType === "sensor") {
        if (!config.sensorType || !config.unit) {
          errors.push(`${label}: Sensor type and unit are required.`);
        }

        if (
          config.samplingInterval === "" ||
          !Number.isFinite(Number(config.samplingInterval)) ||
          Number(config.samplingInterval) <= 0
        ) {
          errors.push(
            `${label}: Sampling interval must be greater than 0.`
          );
        }
      }

      if (nodeType === "filter") {
        const validOperators = [">", "<", ">=", "<=", "=="];

        if (!validOperators.includes(config.operator)) {
          errors.push(`${label}: Select a valid filter operator.`);
        }

        if (
          config.threshold === "" ||
          !Number.isFinite(Number(config.threshold))
        ) {
          errors.push(`${label}: Enter a valid filter threshold.`);
        }
      }

      if (nodeType === "threshold") {
        const validOperators = [">", "<", ">=", "<=", "=="];

        if (!config.field || !config.field.trim()) {
          errors.push(`${label}: Sensor field is required.`);
        }

        if (!validOperators.includes(config.operator)) {
          errors.push(`${label}: Select a valid threshold operator.`);
        }

        if (
          config.value === "" ||
          config.value === null ||
          !Number.isFinite(Number(config.value))
        ) {
          errors.push(`${label}: Enter a valid threshold value.`);
        }
      }

      if (nodeType === "movingAverage") {
        if (!config.field || !config.field.trim()) {
          errors.push(`${label}: Sensor field is required.`);
        }

        if (
          config.windowSize === "" ||
          !Number.isInteger(Number(config.windowSize)) ||
          Number(config.windowSize) < 1 ||
          Number(config.windowSize) > 1000
        ) {
          errors.push(
            `${label}: Window size must be an integer between 1 and 1000.`
          );
        }
      }


            if (nodeType === "alert") {
        if (!config.message || !config.message.trim()) {
          errors.push(`${label}: Alert message cannot be empty.`);
        }

        if (!["Info", "Warning", "Critical"].includes(config.severity)) {
          errors.push(`${label}: Select a valid alert severity.`);
        }
      }

      if (errors.length > errorsBeforeNode) {
        invalidNodeIds.push(node.id);
      }
    });

    const nodeMap = new Map(nodes.map((node) => [node.id, node]));

    edges.forEach((edge) => {
      const sourceNode = nodeMap.get(edge.source);
      const targetNode = nodeMap.get(edge.target);

      if (!sourceNode || !targetNode) {
        errors.push(
          `Connection ${edge.id} has an invalid node reference.`
        );
        return;
      }

      const sourceType = sourceNode.data.nodeType;
      const targetType = targetNode.data.nodeType;

const validConnection =
  (sourceType === "sensor" && targetType === "filter") ||
  (sourceType === "sensor" && targetType === "movingAverage") ||
  (sourceType === "filter" && targetType === "threshold") ||
  (sourceType === "filter" && targetType === "movingAverage") ||
  (sourceType === "movingAverage" && targetType === "threshold") ||
  (sourceType === "threshold" && targetType === "alert");

      if (!validConnection) {
        errors.push(
          `Invalid connection: ${sourceType} cannot connect to ${targetType}.`
        );
      }
    });
    // Check for required node types
const requiredNodeTypes = [
  "sensor",
  "filter",
  "movingAverage",
  "threshold",
  "alert",
];

requiredNodeTypes.forEach((requiredType) => {
  const exists = nodes.some(
    (node) => node.data.nodeType === requiredType
  );

  if (!exists) {
    errors.push(
      `Required node is missing: ${requiredType}.`
    );
  }
});
    // Check for nodes that are not connected to the workflow

    nodes.forEach((node) => {
  const isConnected = edges.some(
    (edge) =>
      edge.source === node.id || edge.target === node.id
  );

  if (!isConnected) {
    errors.push(
      `${node.data.label || node.id}: Node is not connected to the workflow.`
    );

    invalidNodeIds.push(node.id);
  }
});
   setInvalidNodeIds(invalidNodeIds);
setValidationErrors(errors);
return errors;
    
  };


const saveToBackend = async (showAlerts = true) => {
  const errors = validateWorkflow();

  if (errors.length > 0) {
    if (showAlerts) {
      alert(
        "Workflow validation failed:\n\n" +
          errors.map((error, index) => `${index + 1}. ${error}`).join("\n")
      );
    }
    return;
  }

  const activeWorkflow = workflows.find(
    (workflow) => workflow.id === activeWorkflowId
  );

  if (!activeWorkflow) {
    if (showAlerts) {
      alert("No active workflow found.");
    }
    return;
  }

  const backendNodes = nodes.map(({ id, type, position, data }) => {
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
  });

  const backendEdges = edges.map(({ id, source, target }) => ({
    id,
    source,
    target,
  }));

  const workflowData = {
    id: activeWorkflow.id,
    name: activeWorkflow.name,
    nodes: backendNodes,
    edges: backendEdges,
    createdAt: activeWorkflow.createdAt,
    updatedAt: new Date().toISOString(),
  };

  try {
    const backendWorkflows = await getWorkflowsFromBackend();

    const existingWorkflow = backendWorkflows.find(
      (workflow) => workflow.id === activeWorkflow.id
    );

    if (existingWorkflow) {
      await updateWorkflowOnBackend(
        activeWorkflow.id,
        workflowData
      );

      if (showAlerts) {
        alert("Workflow updated in backend successfully!");
      }
    } else {
      await saveWorkflowToBackend(workflowData);

      if (showAlerts) {
        alert("Workflow saved to backend successfully!");
      }
    }
  } catch (error) {
    if (showAlerts) {
      alert("Backend operation failed: " + error.message);
    }
    console.error(error);
  }
};
// Automatically save valid workflow changes to the backend.
useEffect(() => {
  if (!activeWorkflowId) {
    return;
  }

  const timer = setTimeout(() => {
    saveToBackend(false);
  }, 1500);

  return () => clearTimeout(timer);
}, [nodes, edges, activeWorkflowId, activeWorkflow?.name]);

  const exportWorkflow = () => {
    const errors = validateWorkflow();

    if (errors.length > 0) {
      alert(
        "Workflow validation failed:\n\n" +
          errors.map((error, index) => `${index + 1}. ${error}`).join("\n")
      );
      return;
    }

    alert("Workflow validation successful!");

    const exportNodes = nodes.map(({ id, type, position, data }) => ({
      id,
      type,
      position,
      data,
    }));

    const exportEdges = edges.map(
      ({ id, source, target, sourceHandle, targetHandle }) => ({
        id,
        source,
        target,
        sourceHandle,
        targetHandle,
      })
    );

    const workflowData = {
      nodes: exportNodes,
      edges: exportEdges,
    };

    const jsonData = JSON.stringify(workflowData, null, 2);
    const blob = new Blob([jsonData], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");
    link.href = url;
    link.download = "nexusflow-workflow.json";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  // Import workflow from a JSON file.

const validateImportedWorkflow = (data) => {
  const errors = [];
const supportedTypes = [
  "sensor",
  "filter",
  "movingAverage",
  "threshold",
  "alert",
];

  if (!Array.isArray(data.nodes) || data.nodes.length === 0) {
    errors.push("Workflow must contain at least one node.");
  }

  if (!Array.isArray(data.edges)) {
    errors.push("Workflow connections must be an array.");
  }

  if (errors.length > 0) {
    return errors;
  }

  const nodeIds = new Set();

  data.nodes.forEach((node) => {
    if (!node.id || !node.type) {
      errors.push("Every node must have an ID and type.");
      return;
    }

    if (nodeIds.has(node.id)) {
      errors.push(`Duplicate node ID: ${node.id}`);
    }

    nodeIds.add(node.id);

    if (!supportedTypes.includes(node.type)) {
      errors.push(`Unsupported node type: ${node.type}`);
    }

    if (
      !node.position ||
      !Number.isFinite(node.position.x) ||
      !Number.isFinite(node.position.y)
    ) {
      errors.push(`Invalid position for node: ${node.id}`);
    }
  });

  const edgeIds = new Set();

  data.edges.forEach((edge) => {
    if (!edge.id || !edge.source || !edge.target) {
      errors.push("Every connection must have an ID, source and target.");
      return;
    }

    if (edgeIds.has(edge.id)) {
      errors.push(`Duplicate connection ID: ${edge.id}`);
    }

    edgeIds.add(edge.id);

    if (
      !nodeIds.has(edge.source) ||
      !nodeIds.has(edge.target)
    ) {
      errors.push(`Invalid connection: ${edge.id}`);
    }

    if (edge.source === edge.target) {
      errors.push(`A node cannot connect to itself: ${edge.id}`);
    }
    // Validate the correct workflow node sequence.
const sourceNode = data.nodes.find(
  (node) => node.id === edge.source
);

const targetNode = data.nodes.find(
  (node) => node.id === edge.target
);

const validConnection =
  (sourceNode.type === "sensor" && targetNode.type === "filter") ||
  (sourceNode.type === "sensor" && targetNode.type === "movingAverage") ||
  (sourceNode.type === "filter" && targetNode.type === "threshold") ||
  (sourceNode.type === "filter" && targetNode.type === "movingAverage") ||
  (sourceNode.type === "movingAverage" && targetNode.type === "threshold") ||
  (sourceNode.type === "threshold" && targetNode.type === "alert");

if (!validConnection) {
  errors.push(
    `Invalid connection sequence: ${sourceNode.type} cannot connect to ${targetNode.type}.`
  );
}

  });

  return errors;
};

  const importWorkflow = (event) => {
    const file = event.target.files[0];

    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const importedData = JSON.parse(e.target.result);

        // Check whether the JSON contains valid workflow data.
        // Validate imported workflow data.
const validationErrors = validateImportedWorkflow(importedData);

if (validationErrors.length > 0) {
  throw new Error(
    validationErrors.join("\n")
  );
}
        // Create a new workflow using the imported data.
        const newWorkflow = {
          id: crypto.randomUUID(),
          name: file.name.replace(/\.json$/i, ""),
          nodes: importedData.nodes,
          edges: importedData.edges,
          nodeCounter: importedData.nodes.length + 1,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        setWorkflows((currentWorkflows) => [
          ...currentWorkflows,
          newWorkflow,
        ]);

        setActiveWorkflowId(newWorkflow.id);

        alert("Workflow imported successfully!");
      } catch (error) {
       alert(
  "Unable to import workflow:\n\n" + error.message
);
        console.error("Import error:", error);
      }

      // Allow importing the same file again.
      event.target.value = "";
    };

    reader.readAsText(file);
  };
const onDragOver = (event) => {
  event.preventDefault();
  event.dataTransfer.dropEffect = "move";
};

const onDrop = (event) => {
  event.preventDefault();

  const nodeName = event.dataTransfer.getData("application/reactflow");

  if (!nodeName || !reactFlowInstance.current) {
    return;
  }

  const position = reactFlowInstance.current.screenToFlowPosition({
    x: event.clientX,
    y: event.clientY,
  });

  addNode(nodeName, position);
};
  return (
    <div className="workflow-page">
      <div className="workflow-heading">
        <div>
          <h1>Workflow Builder</h1>
          <p>Design, connect and manage your IoT workflows.</p>
        </div>

        <div className="workflow-actions">
          <input
            type="file"
            accept=".json,application/json"
            ref={importFileRef}
            style={{ display: "none" }}
            onChange={importWorkflow}
          />

          <button
            className="import-button"
            onClick={() => importFileRef.current.click()}
          >
            Import Workflow
          </button>

          <button className="export-button" onClick={exportWorkflow}>
            Export Workflow
          </button>
          <button
              className="save-backend-button"
               onClick={saveToBackend}
              >
              Save to Backend
          </button>

          <button className="reset-button" onClick={resetWorkflow}>
            Reset Workflow
          </button>
        </div>
      </div>

      <div className="workflow-toolbar">
        <span className="toolbar-label">ADD NODE</span>

        <button
          className="sensor-button"
          onClick={() => addNode("Sensor")}
          draggable={true}
          onDragStart={(event) => onDragStart(event, "Sensor")}
        >
          + Sensor
        </button>

        <button
          className="filter-button"
          onClick={() => addNode("Filter")}
          draggable={true}
          onDragStart={(event) => onDragStart(event, "Filter")}
        >
          + Filter
        </button>
        <button
        className="moving-average-button"
        onClick={() => addNode("Moving Average")}
        draggable={true}
        onDragStart={(event) => onDragStart(event, "Moving Average")}
        >
        + Moving Average
        </button>
                <button
          className="threshold-button"
          onClick={() => addNode("Threshold")}
          draggable={true}
          onDragStart={(event) => onDragStart(event, "Threshold")}
          >
          + Threshold
        </button>

        <button
          className="alert-button"
          onClick={() => addNode("Alert")}
          draggable={true}
          onDragStart={(event) => onDragStart(event, "Alert")}
        >
          + Alert
        </button>
      </div>

      <div className="workflow-workspace">
        <div className="workflow-canvas">
          <ReactFlow
            nodes={nodes.map((node) => ({
  ...node,
  className: invalidNodeIds.includes(node.id) ? "invalid-node" : "",
}))}
            nodeTypes={nodeTypes}
            edges={edges}
            edgesFocusable={true}
            elementsSelectable={true}
            deleteKeyCode={["Delete", "Backspace"]}
            
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onSelectionChange={onSelectionChange}
            onInit={(instance) => {
            reactFlowInstance.current = instance;
            }}
            onDragOver={onDragOver}
            onDrop={onDrop}
            
            nodesConnectable={true}
            nodesDraggable={true}
          >
            <Background gap={20} size={1} />
            <Controls />
          </ReactFlow>
        </div>
                   {connectionError && (
          <div className="connection-error">
            {connectionError}
          </div>
        )}
       {validationErrors.length > 0 && (
  <div className="connection-error">
    {validationErrors.map((error, index) => (
      <div key={index}>{error}</div>
    ))}
  </div>
)}
        {validationErrors.length > 0 && (
  <div className="connection-error">
    {validationErrors.map((error, index) => (
      <div key={index}>{error}</div>
    ))}
  </div>
)}
        <PropertiesPanel
          selectedNode={selectedNode}
          onUpdateNode={updateNode}
          onStartEditing={saveHistory}
        />
      </div>

      <div className="workflow-footer">
        <span>{nodes.length} nodes</span>
        <span>{edges.length} connections</span>
        <span className="canvas-status">Canvas ready</span>
      </div>
    </div>
  );
}

export default WorkflowEditor;
