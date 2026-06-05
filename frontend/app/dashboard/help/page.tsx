"use client";

import { useState } from "react";
import { useDashboard } from "../DashboardContext";
import { BookOpen, CircleHelp, Search, X } from "lucide-react";

export default function HelpPage() {
  const { summary, logAction, showToast } = useDashboard();
  const [searchQuery, setSearchQuery] = useState("");
  const [activePlaybook, setActivePlaybook] = useState<string | null>(null);

  if (!summary) return null;

  const handleDocsClick = () => {
    logAction("VIEW_DOCS", "User opened global administration documentation");
    showToast("Documentation center loaded", "info");
    setActivePlaybook("SaaS Admin Global Getting Started Guide");
  };

  const handlePlaybookClick = (topic: string) => {
    logAction("READ_PLAYBOOK", `User read playbooks regarding: "${topic}"`);
    showToast(`Loaded details for: ${topic}`, "success");
    setActivePlaybook(topic);
  };

  const filteredTopics = summary.help_topics.filter((topic) =>
    topic.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      {activePlaybook && (
        <div className="loginOverlay" style={{ position: "fixed", zIndex: 9999, top: 0, left: 0 }}>
          <section className="loginCard" style={{ position: "relative", maxWidth: "550px" }}>
            <button 
              type="button"
              onClick={() => setActivePlaybook(null)} 
              style={{ position: "absolute", top: "16px", right: "16px", background: "transparent", color: "#9ca3af", cursor: "pointer", border: 0 }}
            >
              <X size={20} />
            </button>
            <h2 style={{ color: "#ffffff", fontSize: "1.4rem", marginBottom: "12px", textAlign: "left" }}>{activePlaybook}</h2>
            <div style={{ textAlign: "left", fontSize: "0.95rem", color: "#d1d5db", lineHeight: "1.6", maxHeight: "300px", overflowY: "auto", marginBottom: "20px" }}>
              <p style={{ marginBottom: "10px" }}><strong>Overview:</strong> This playbook details standard administrative operations and guidelines.</p>
              <p style={{ marginBottom: "10px" }}>1. Authenticate with verified credentials before initiating commands.</p>
              <p style={{ marginBottom: "10px" }}>2. All data modification events are logged in the database for SOC 2 compliance auditing.</p>
              <p style={{ marginBottom: "10px" }}>3. In case of anomalies, trigger the firewall security hardening protocol immediately.</p>
            </div>
            <button type="button" onClick={() => setActivePlaybook(null)} className="authSubmitBtn" style={{ marginTop: 0 }}>
              Close Playbook
            </button>
          </section>
        </div>
      )}

      <article className="panel" id="help">
        <div className="panelHeader">
          <div>
            <h2>Help desk</h2>
            <p>Self-service playbooks for common admin work</p>
          </div>
          <button type="button" onClick={handleDocsClick}>
            <BookOpen size={16} aria-hidden />
            Docs
          </button>
        </div>

        <div style={{ marginBottom: "16px", display: "flex", gap: "10px", alignItems: "center" }}>
          <div className="searchBox" style={{ width: "100%", border: "1px solid var(--border)" }}>
            <Search size={18} aria-hidden />
            <input 
              placeholder="Search help topics..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{ color: "var(--text)" }}
            />
          </div>
        </div>

        <div className="helpGrid">
          {filteredTopics.map((topic) => (
            <button
              type="button"
              key={topic}
              onClick={() => handlePlaybookClick(topic)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "10px",
                minHeight: "58px",
                padding: "12px",
                border: "1px solid var(--border)",
                borderRadius: "8px",
                background: "#fbfcfd",
                color: "var(--text)",
                fontWeight: "700",
                cursor: "pointer",
                textAlign: "left"
              }}
            >
              <CircleHelp size={18} aria-hidden style={{ color: "var(--blue)", flexShrink: 0 }} />
              <span>{topic}</span>
            </button>
          ))}
          {filteredTopics.length === 0 && (
            <div style={{ gridColumn: "1 / -1", textAlign: "center", color: "var(--muted)", padding: "20px 0" }}>
              No matching playbooks found.
            </div>
          )}
        </div>
      </article>
    </>
  );
}
