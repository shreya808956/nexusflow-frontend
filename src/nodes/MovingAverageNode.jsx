
import { Handle, Position } from "@xyflow/react";
import { TrendingUp } from "lucide-react";

function MovingAverageNode({ data, selected }) {
  return (
    <div
      style={{
        width: "220px",
        background: "#111827",
        border: selected
          ? "2px solid #14b8a6"
          : "1px solid #334155",
        borderRadius: "12px",
        padding: "14px",
        color: "#e5e7eb",
        boxShadow: selected
          ? "0 0 15px rgba(20, 184, 166, 0.25)"
          : "0 4px 12px rgba(0,0,0,0.2)",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "#14b8a6", width: "10px", height: "10px" }}
      />

      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "#14b8a6", width: "10px", height: "10px" }}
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
            background: "#134e4a",
            padding: "9px",
            borderRadius: "8px",
            display: "flex",
          }}
        >
          <TrendingUp size={20} color="#5eead4" />
        </div>

        <div>
          <div style={{ fontSize: "14px", fontWeight: "600" }}>
            {data.label}
          </div>
          <div style={{ fontSize: "11px", color: "#94a3b8" }}>
            MOVING AVERAGE NODE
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
        <div>Window Size: {data.config?.windowSize ?? "Not configured"}</div>
      </div>
    </div>
  );
}

export default MovingAverageNode;
