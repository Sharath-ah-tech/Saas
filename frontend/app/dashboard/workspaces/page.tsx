"use client";

import { useState } from "react";
import { useDashboard } from "../DashboardContext";
import { PanelsTopLeft, X } from "lucide-react";

export default function WorkspacesPage() {
  const { summary, logAction, showToast } = useDashboard();
  const [showManageModal, setShowManageModal] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [newWorkspaceRegion, setNewWorkspaceRegion] = useState("US East");
  const [newWorkspaceSeats, setNewWorkspaceSeats] = useState(10);

  if (!summary) return null;

  const handleManageClick = () => {
    setShowManageModal(true);
    logAction("MANAGE_WORKSPACES", "User accessed workspace capacity manager");
    showToast("Workspace manager loaded", "info");
  };

  const handleCreateWorkspace = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkspaceName) return;

    logAction("CREATE_WORKSPACE", `User created new workspace "${newWorkspaceName}" in region ${newWorkspaceRegion}`);
    showToast(`Workspace "${newWorkspaceName}" created successfully!`, "success");
    
    setNewWorkspaceName("");
    setNewWorkspaceRegion("US East");
    setNewWorkspaceSeats(10);
    setShowManageModal(false);
  };

  return (
    <>
      {showManageModal && (
        <div className="loginOverlay" style={{ position: "fixed", zIndex: 9999, top: 0, left: 0 }}>
          <section className="loginCard" style={{ position: "relative", maxWidth: "450px" }}>
            <button 
              type="button"
              onClick={() => setShowManageModal(false)} 
              style={{ position: "absolute", top: "16px", right: "16px", background: "transparent", color: "#9ca3af", cursor: "pointer", border: 0 }}
            >
              <X size={20} />
            </button>
            <h2 style={{ color: "#ffffff", fontSize: "1.4rem", marginBottom: "12px", textAlign: "left" }}>Create New Workspace</h2>
            <form onSubmit={handleCreateWorkspace} className="authForm">
              <div className="formGroup">
                <label htmlFor="ws-name">Workspace Name</label>
                <input
                  id="ws-name"
                  type="text"
                  required
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  placeholder="e.g. Acme Corp"
                />
              </div>
              <div className="formGroup">
                <label htmlFor="ws-region">Region</label>
                <select
                  id="ws-region"
                  value={newWorkspaceRegion}
                  onChange={(e) => setNewWorkspaceRegion(e.target.value)}
                  style={{
                    minHeight: "42px",
                    padding: "0 14px",
                    borderRadius: "8px",
                    background: "rgba(255, 255, 255, 0.05)",
                    border: "1px solid rgba(255, 255, 255, 0.1)",
                    color: "#ffffff",
                    outline: "none"
                  }}
                >
                  <option value="US East" style={{ background: "#111827" }}>US East</option>
                  <option value="US West" style={{ background: "#111827" }}>US West</option>
                  <option value="EU West" style={{ background: "#111827" }}>EU West</option>
                  <option value="AP Southeast" style={{ background: "#111827" }}>AP Southeast</option>
                </select>
              </div>
              <div className="formGroup">
                <label htmlFor="ws-seats">Initial Seat Count</label>
                <input
                  id="ws-seats"
                  type="number"
                  required
                  min={5}
                  max={1000}
                  value={newWorkspaceSeats}
                  onChange={(e) => setNewWorkspaceSeats(parseInt(e.target.value))}
                />
              </div>
              <button type="submit" className="authSubmitBtn">
                Provision Workspace
              </button>
            </form>
          </section>
        </div>
      )}

      <section className="panel" id="workspaces">
        <div className="panelHeader">
          <div>
            <h2>Workspaces</h2>
            <p>Tenant capacity and ownership</p>
          </div>
          <button type="button" onClick={handleManageClick}>
            <PanelsTopLeft size={16} aria-hidden />
            Manage
          </button>
        </div>
        <div className="workspaceList">
          {summary.workspaces.map((workspace) => (
            <div className="workspaceItem" key={workspace.name}>
              <div>
                <strong>{workspace.name}</strong>
                <span>
                  {workspace.region} - Owner {workspace.owner}
                </span>
              </div>
              <div className="meter" aria-label={`${workspace.name} usage ${workspace.usage}`}>
                <span style={{ width: workspace.usage }} />
              </div>
              <small>
                {workspace.seats} seats - {workspace.usage} usage
              </small>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
