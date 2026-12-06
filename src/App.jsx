
import { useState } from "react";

import WorkflowEditor from "./pages/WorkflowEditor";
import WorkflowList from "./pages/WorkflowList";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import { WorkflowProvider } from "./workflows/WorkflowContext";

import "./App.css";

function App() {
  const [activePage, setActivePage] = useState("overview");

  return (
    <WorkflowProvider>
      <div className="app-container">

        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
        />

        <main className="main-container">

          <Navbar />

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
