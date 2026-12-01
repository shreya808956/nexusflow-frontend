
import { Handle, Position } from "@xyflow/react";
import { Thermometer } from "lucide-react";

function SensorNode({ data, selected }) {
  return (
    <div
      style={{
        width: "220px",
        background: "#111827",
        border: selected
          ? "2px solid #38bdf8"
          : "1px solid #334155",
        borderRadius: "12px",
        padding: "14px",
        color: "#e5e7eb",
        boxShadow: selected
          ? "0 0 15px rgba(56, 189, 248, 0.25)"
          : "0 4px 12px rgba(0,0,0,0.2)",
      }}
    >
      <Handle
        type="source"
        position={Position.Right}
        style={{ background: "#38bdf8", width: "10px", height: "10px" }}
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
            background: "#164e63",
            padding: "9px",
            borderRadius: "8px",
            display: "flex",
          }}
        >
          <Thermometer size={20} color="#67e8f9" />
        </div>

        <div>
          <div style={{ fontSize: "14px", fontWeight: "600" }}>
            {data.label}
          </div>
          <div style={{ fontSize: "11px", color: "#94a3b8" }}>
            SENSOR NODE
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
        <div>Type: {data.config?.sensorType || "Not configured"}</div>
        <div>Unit: {data.config?.unit || "Not configured"}</div>
        <div>
          Interval: {data.config?.samplingInterval ?? "Not configured"} sec
        </div>
      </div>
    </div>
  );
}

export default SensorNode;
