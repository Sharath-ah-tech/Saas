"use client";

import { useState } from "react";
import { useDashboard } from "../DashboardContext";
import { SlidersHorizontal, Mail, Database, KeyRound, X } from "lucide-react";

export default function SettingsPage() {
  const { summary, logAction, showToast, updateSettings } = useDashboard();
  const [editMode, setEditMode] = useState(false);
  
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  
  const [showRotateKeysModal, setShowRotateKeysModal] = useState(false);
  const [currentApiKey, setCurrentApiKey] = useState("pk_live_51Nzh2CFI1O5a14d5f5a2e5d9c2...");
  const [keyVersion, setKeyVersion] = useState(1);

  if (!summary) return null;

  const handleTuneClick = () => {
    const nextEditMode = !editMode;
    setEditMode(nextEditMode);
    logAction("TUNE_SETTINGS", `User ${nextEditMode ? "enabled" : "disabled"} inline settings editing mode`);
    showToast(nextEditMode ? "Settings edit mode enabled" : "Settings saved and edit mode disabled", "info");
  };

  const handleSettingToggle = (label: string, currentStatus: string) => {
    let nextStatus = currentStatus;
    if (label === "Billing alerts") {
      nextStatus = currentStatus === "Enabled" ? "Disabled" : "Enabled";
    } else if (label === "Workspace auto-archive") {
      nextStatus = currentStatus === "30 days" ? "60 days" : currentStatus === "60 days" ? "Disabled" : "30 days";
    } else if (label === "Support assignment") {
      nextStatus = currentStatus === "Round-robin" ? "Load-balanced" : "Round-robin";
    } else if (label === "Security digest") {
      nextStatus = currentStatus === "Weekly" ? "Daily" : "Weekly";
    }

    updateSettings(label, nextStatus);
    logAction("UPDATE_SETTING", `User updated setting "${label}" from "${currentStatus}" to "${nextStatus}"`);
    showToast(`Setting "${label}" updated to ${nextStatus}`, "success");
  };

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail) return;

    logAction("INVITE_ADMIN", `User sent admin platform invitation to ${inviteEmail}`);
    showToast(`Invitation sent to ${inviteEmail}`, "success");
    setInviteEmail("");
    setShowInviteModal(false);
  };

  const handleExportData = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(summary.settings, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", dataStr);
    link.setAttribute("download", "dashboard_settings.json");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    logAction("EXPORT_SETTINGS", "User exported system configurations backup to dashboard_settings.json");
    showToast("Dashboard settings backup downloaded", "success");
  };

  const handleRotateKeys = () => {
    const nextVersion = keyVersion + 1;
    const generatedKey = `pk_live_${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}_v${nextVersion}`;
    setCurrentApiKey(generatedKey);
    setKeyVersion(nextVersion);

    logAction("ROTATE_KEYS", `User rotated production API credentials to version ${nextVersion}`);
    showToast("API keys rotated successfully!", "success");
  };

  return (
    <>
      {showInviteModal && (
        <div className="loginOverlay" style={{ position: "fixed", zIndex: 9999, top: 0, left: 0 }}>
          <section className="loginCard" style={{ position: "relative", maxWidth: "450px" }}>
            <button 
              type="button"
              onClick={() => setShowInviteModal(false)} 
              style={{ position: "absolute", top: "16px", right: "16px", background: "transparent", color: "#9ca3af", cursor: "pointer", border: 0 }}
            >
              <X size={20} />
            </button>
            <h2 style={{ color: "#ffffff", fontSize: "1.4rem", marginBottom: "12px", textAlign: "left" }}>Invite Administrator</h2>
            <form onSubmit={handleInviteSubmit} className="authForm">
              <div className="formGroup">
                <label htmlFor="invite-email">Administrator Email</label>
                <input
                  id="invite-email"
                  type="email"
                  required
                  value={inviteEmail}
                  onChange={(e) => setInviteEmail(e.target.value)}
                  placeholder="co-worker@company.com"
                />
              </div>
              <button type="submit" className="authSubmitBtn">
                Send Invite Code
              </button>
            </form>
          </section>
        </div>
      )}

      {showRotateKeysModal && (
        <div className="loginOverlay" style={{ position: "fixed", zIndex: 9999, top: 0, left: 0 }}>
          <section className="loginCard" style={{ position: "relative", maxWidth: "500px" }}>
            <button 
              type="button"
              onClick={() => setShowRotateKeysModal(false)} 
              style={{ position: "absolute", top: "16px", right: "16px", background: "transparent", color: "#9ca3af", cursor: "pointer", border: 0 }}
            >
              <X size={20} />
            </button>
            <h2 style={{ color: "#ffffff", fontSize: "1.4rem", marginBottom: "12px", textAlign: "left" }}>Rotate API Credentials</h2>
            <p style={{ color: "#9ca3af", fontSize: "0.9rem", marginBottom: "20px", textAlign: "left" }}>
              Rotating API credentials will immediately revoke all older client requests using prior keys.
            </p>
            <div style={{ padding: "14px", background: "rgba(255,255,255,0.05)", borderRadius: "8px", textAlign: "left", marginBottom: "20px" }}>
              <span style={{ fontSize: "0.8rem", color: "#9ca3af" }}>Active Live Key (Version {keyVersion})</span>
              <code style={{ display: "block", marginTop: "6px", wordBreak: "break-all", color: "#10b981", fontSize: "0.95rem" }}>
                {currentApiKey}
              </code>
            </div>
            <div style={{ display: "flex", gap: "10px" }}>
              <button type="button" onClick={handleRotateKeys} className="authSubmitBtn" style={{ margin: 0, flex: 1 }}>
                Generate New Key
              </button>
              <button type="button" onClick={() => setShowRotateKeysModal(false)} className="signOutButton" style={{ flex: 0.5 }}>
                Close
              </button>
            </div>
          </section>
        </div>
      )}

      <article className="panel" id="settings">
        <div className="panelHeader">
          <div>
            <h2>Settings</h2>
            <p>Operational defaults and notification controls</p>
          </div>
          <button 
            type="button" 
            onClick={handleTuneClick}
            className={editMode ? "activeButton" : ""}
          >
            <SlidersHorizontal size={16} aria-hidden />
            {editMode ? "Done" : "Tune"}
          </button>
        </div>
        <div className="settingsGrid">
          {summary.settings.map((setting) => (
            <div className="settingItem" key={setting.label}>
              <span>{setting.label}</span>
              {editMode ? (
                <button
                  type="button"
                  onClick={() => handleSettingToggle(setting.label, setting.status)}
                  style={{
                    padding: "6px 12px",
                    background: "var(--accent)",
                    color: "#ffffff",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "0.85rem",
                    fontWeight: "600",
                    border: 0
                  }}
                >
                  {setting.status} (Toggle)
                </button>
              ) : (
                <strong>{setting.status}</strong>
              )}
            </div>
          ))}
        </div>
        <div className="settingsActions">
          <button type="button" onClick={() => setShowInviteModal(true)}>
            <Mail size={16} aria-hidden />
            Invite admins
          </button>
          <button type="button" onClick={handleExportData}>
            <Database size={16} aria-hidden />
            Export data
          </button>
          <button type="button" onClick={() => setShowRotateKeysModal(true)}>
            <KeyRound size={16} aria-hidden />
            Rotate keys
          </button>
        </div>
      </article>
    </>
  );
}
