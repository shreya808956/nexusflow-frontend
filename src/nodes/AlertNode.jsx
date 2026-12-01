
import { Handle, Position } from "@xyflow/react";
import { Bell } from "lucide-react";

function AlertNode({ data, selected }) {
  return (
    <div
      style={{
        width: "220px",
        background: "#111827",
        border: selected
          ? "2px solid #fb923c"
          : "1px solid #334155",
        borderRadius: "12px",
        padding: "14px",
        color: "#e5e7eb",
        boxShadow: selected
          ? "0 0 15px rgba(251, 146, 60, 0.25)"
          : "0 4px 12px rgba(0,0,0,0.2)",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        style={{ background: "#fb923c", width: "10px", height: "10px" }}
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
            background: "#7c2d12",
            padding: "9px",
            borderRadius: "8px",
            display: "flex",
          }}
        >
          <Bell size={20} color="#fdba74" />
        </div>

        <div>
          <div style={{ fontSize: "14px", fontWeight: "600" }}>
            {data.label}
          </div>
          <div style={{ fontSize: "11px", color: "#94a3b8" }}>
            ALERT NODE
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
        <div>
          Severity: {data.config?.severity || "Not configured"}
        </div>
        <div>
          Message: {data.config?.message || "Not configured"}
        </div>
      </div>
    </div>
  );
}

export default AlertNode;
