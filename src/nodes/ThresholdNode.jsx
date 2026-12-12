
import { Handle, Position } from "@xyflow/react";
import { Gauge } from "lucide-react";

function ThresholdNode({ data, selected }) {
  return (
    <div
      style={{
        width: "220px",
        background: "#111827",
        border: selected
          ? "2px solid #f59e0b"
          : "1px solid #334155",
        borderRadius: "12px",
        padding: "14px",
        color: "#e5e7eb",
        boxShadow: selected
          ? "0 0 15px rgba(245, 158, 11, 0.25)"
          : "0 4px 12px rgba(0,0,0,0.2)",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "#f59e0b", width: "10px", height: "10px" }}
      />

      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "#f59e0b", width: "10px", height: "10px" }}
      />

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          marginBottom: "12px",
        }}
      >
        <div
          style={{
            background: "#78350f",
            padding: "9px",
            borderRadius: "8px",
            display: "flex",
          }}
        >
          <Gauge size={20} color="#fcd34d" />
        </div>

        <div>
          <div style={{ fontSize: "14px", fontWeight: "600" }}>
            {data.label}
          </div>
          <div style={{ fontSize: "11px", color: "#94a3b8" }}>
            THRESHOLD NODE
          </div>
        </div>
      </div>

      <div
        style={{
          borderTop: "1px solid #334155",
          paddingTop: "10px",
          fontSize: "12px",
          color: "#cbd5e1",
          lineHeight: "1.8",
        }}
      >
        <div>Field: {data.config?.field || "Not configured"}</div>
        <div>Operator: {data.config?.operator || "Not configured"}</div>
        <div>Value: {data.config?.value ?? "Not configured"}</div>
      </div>
    </div>
  );
}

export default ThresholdNode;
