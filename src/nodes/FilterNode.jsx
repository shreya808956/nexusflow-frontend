
import { Handle, Position } from "@xyflow/react";
import { Filter } from "lucide-react";

function FilterNode({ data, selected }) {
  return (
    <div
      style={{
        width: "220px",
        background: "#111827",
        border: selected
          ? "2px solid #a78bfa"
          : "1px solid #334155",
        borderRadius: "12px",
        padding: "14px",
        color: "#e5e7eb",
        boxShadow: selected
          ? "0 0 15px rgba(167, 139, 250, 0.25)"
          : "0 4px 12px rgba(0,0,0,0.2)",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "#a78bfa", width: "10px", height: "10px" }}
      />

      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "#a78bfa", width: "10px", height: "10px" }}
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
            background: "#3b2765",
            padding: "9px",
            borderRadius: "8px",
            display: "flex",
          }}
        >
          <Filter size={20} color="#c4b5fd" />
        </div>

        <div>
          <div style={{ fontSize: "14px", fontWeight: "600" }}>
            {data.label}
          </div>
          <div style={{ fontSize: "11px", color: "#94a3b8" }}>
            FILTER NODE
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
        <div>Operator: {data.config?.operator || "Not configured"}</div>
        <div>Threshold: {data.config?.threshold ?? "Not configured"}</div>
      </div>
    </div>
  );
}

export default FilterNode;
