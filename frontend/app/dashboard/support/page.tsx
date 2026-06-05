"use client";

import { useState } from "react";
import { useDashboard } from "../DashboardContext";
import { Ticket, X } from "lucide-react";

export default function SupportPage() {
  const { summary, logAction, showToast } = useDashboard();
  const [showTriageModal, setShowTriageModal] = useState(false);
  const [selectedQueue, setSelectedQueue] = useState("Technical");
  const [assignedAgent, setAssignedAgent] = useState("Alex Mercer");

  if (!summary) return null;

  const handleTriageClick = () => {
    setShowTriageModal(true);
    logAction("TRIAGE_SUPPORT", "User initiated support ticket triage queue overview");
    showToast("Triage helper loaded", "info");
  };

  const handleAssignTicket = (e: React.FormEvent) => {
    e.preventDefault();
    logAction("ASSIGN_TICKET", `User routed unresolved ${selectedQueue} tickets to ${assignedAgent}`);
    showToast(`Tickets in ${selectedQueue} queue assigned to ${assignedAgent}`, "success");
    setShowTriageModal(false);
  };

  return (
    <>
      {showTriageModal && (
        <div className="loginOverlay" style={{ position: "fixed", zIndex: 9999, top: 0, left: 0 }}>
          <section className="loginCard" style={{ position: "relative", maxWidth: "450px" }}>
            <button 
              type="button"
              onClick={() => setShowTriageModal(false)} 
              style={{ position: "absolute", top: "16px", right: "16px", background: "transparent", color: "#9ca3af", cursor: "pointer", border: 0 }}
            >
              <X size={20} />
            </button>
            <h2 style={{ color: "#ffffff", fontSize: "1.4rem", marginBottom: "12px", textAlign: "left" }}>Triage & Route Tickets</h2>
            <form onSubmit={handleAssignTicket} className="authForm">
              <div className="formGroup">
                <label htmlFor="triage-queue">Select Queue</label>
                <select
                  id="triage-queue"
                  value={selectedQueue}
                  onChange={(e) => setSelectedQueue(e.target.value)}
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
                  <option value="Billing" style={{ background: "#111827" }}>Billing (18 Open)</option>
                  <option value="Technical" style={{ background: "#111827" }}>Technical (46 Open)</option>
                  <option value="Onboarding" style={{ background: "#111827" }}>Onboarding (29 Open)</option>
                </select>
              </div>
              <div className="formGroup">
                <label htmlFor="triage-agent">Assignee Agent</label>
                <select
                  id="triage-agent"
                  value={assignedAgent}
                  onChange={(e) => setAssignedAgent(e.target.value)}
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
                  <option value="Alex Mercer" style={{ background: "#111827" }}>Alex Mercer (Technical Lead)</option>
                  <option value="Sarah Connor" style={{ background: "#111827" }}>Sarah Connor (Customer Support)</option>
                  <option value="John Doe" style={{ background: "#111827" }}>John Doe (Billing Ops)</option>
                </select>
              </div>
              <button type="submit" className="authSubmitBtn">
                Route & Save Action
              </button>
            </form>
          </section>
        </div>
      )}

      <article className="panel" id="support">
        <div className="panelHeader">
          <div>
            <h2>Support queues</h2>
            <p>SLA health and routed next actions</p>
          </div>
          <button type="button" onClick={handleTriageClick}>
            <Ticket size={16} aria-hidden />
            Triage
          </button>
        </div>
        <div className="queueList">
          {summary.support.map((queue) => (
            <div className="queueItem" key={queue.queue}>
              <div className="queueTop">
                <strong>{queue.queue}</strong>
                <mark>{queue.sla} SLA</mark>
              </div>
              <span>{queue.open} open tickets</span>
              <small>{queue.next_action}</small>
            </div>
          ))}
        </div>
      </article>
    </>
  );
}
