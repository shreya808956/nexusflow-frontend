
import { useState, useEffect } from "react";

import WorkflowEditor from "./pages/WorkflowEditor";
import WorkflowList from "./pages/WorkflowList";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import { WorkflowProvider } from "./workflows/WorkflowContext";

import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("overview");

  // Backend connection status
  const [backendStatus, setBackendStatus] = useState("Checking...");
  
// Check backend connection every 5 seconds
useEffect(() => {
  const checkBackend = async () => {
    try {
      const response = await fetch(
        "http://localhost:5000/api/health"
      );

      if (!response.ok) {
        throw new Error("Backend connection failed");
      }

      setBackendStatus("Connected");
    } catch (error) {
      setBackendStatus("Disconnected");
      console.error("Backend connection error:", error);
    }
  };

  checkBackend();

  const interval = setInterval(checkBackend, 5000);

  return () => clearInterval(interval);
}, []);

  return (
    <WorkflowProvider>
      <div className="app-container">

        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
        />

        <main className="main-container">

          <Navbar />

          {/* Backend Connection Status */}
          <div
            style={{
              padding: "8px 20px",
              fontSize: "13px",
              textAlign: "right",
              color:
                backendStatus === "Connected"
                  ? "#22c55e"
                  : backendStatus === "Disconnected"
                  ? "#ef4444"
                  : "#999",
            }}
          >
            Backend: {backendStatus}
          </div>

          {activePage === "workflows" ? (
            <WorkflowList
              onOpenWorkflow={() => setActivePage("overview")}
            />
          ) : (
            <WorkflowEditor />
          )}

        </main>

      </div>
    </WorkflowProvider>
  );
}

export default App;
