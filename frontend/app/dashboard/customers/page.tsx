"use client";

import { useState } from "react";
import { useDashboard } from "../DashboardContext";
import { UserCheck, Activity, X } from "lucide-react";

export default function CustomersPage() {
  const { summary, logAction, showToast } = useDashboard();
  const [showReviewModal, setShowReviewModal] = useState(false);

  if (!summary) return null;

  const handleReviewClick = () => {
    setShowReviewModal(true);
    logAction("REVIEW_CUSTOMERS", "User reviewed priority customer profiles and risk signals");
    showToast("Priority customers loaded for review", "info");
  };

  return (
    <>
      {showReviewModal && (
        <div className="loginOverlay" style={{ position: "fixed", zIndex: 9999, top: 0, left: 0 }}>
          <section className="loginCard" style={{ position: "relative", maxWidth: "550px" }}>
            <button 
              type="button"
              onClick={() => setShowReviewModal(false)} 
              style={{ position: "absolute", top: "16px", right: "16px", background: "transparent", color: "#9ca3af", cursor: "pointer", border: 0 }}
            >
              <X size={20} />
            </button>
            <h2 style={{ color: "#ffffff", fontSize: "1.4rem", marginBottom: "12px", textAlign: "left" }}>Customer Health Review</h2>
            <p style={{ color: "#9ca3af", fontSize: "0.95rem", marginBottom: "20px", textAlign: "left" }}>
              The following segments have experienced high activity and are flagged for review.
            </p>
            <div style={{ display: "grid", gap: "12px", textAlign: "left", marginBottom: "20px" }}>
              <div style={{ padding: "12px", background: "rgba(255,255,255,0.05)", borderRadius: "8px" }}>
                <strong>Northstar Labs (Enterprise)</strong>
                <span style={{ display: "block", fontSize: "0.85rem", color: "#10b981", marginTop: "4px" }}>Health Score: 98% (Excellent)</span>
              </div>
              <div style={{ padding: "12px", background: "rgba(255,255,255,0.05)", borderRadius: "8px" }}>
                <strong>BrightOps (Scale)</strong>
                <span style={{ display: "block", fontSize: "0.85rem", color: "#f59e0b", marginTop: "4px" }}>Health Score: 64% (Watch List - seats underutilized)</span>
              </div>
              <div style={{ padding: "12px", background: "rgba(255,255,255,0.05)", borderRadius: "8px" }}>
                <strong>Atlas Finance (Enterprise)</strong>
                <span style={{ display: "block", fontSize: "0.85rem", color: "#10b981", marginTop: "4px" }}>Health Score: 92% (Healthy)</span>
              </div>
            </div>
            <button type="button" onClick={() => setShowReviewModal(false)} className="authSubmitBtn" style={{ marginTop: 0 }}>
              Close Review
            </button>
          </section>
        </div>
      )}

      <section className="panel" id="customers">
        <div className="panelHeader">
          <div>
            <h2>Priority customers</h2>
            <p>Retention, expansion, and onboarding signals</p>
          </div>
          <button type="button" onClick={handleReviewClick}>
            <UserCheck size={16} aria-hidden />
            Review
          </button>
        </div>
        <div className="accountTable">
          <div className="tableRow tableHead">
            <span>Company</span>
            <span>Plan</span>
            <span>Status</span>
            <span>MRR</span>
          </div>
          {summary.accounts.map((account) => (
            <div className="tableRow" key={account.company}>
              <strong>{account.company}</strong>
              <span>{account.plan}</span>
              <span>
                <mark>{account.status}</mark>
              </span>
              <span>{account.mrr}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="panel customerPanel">
        <div className="panelHeader">
          <div>
            <h2>Customer actions</h2>
            <p>Segments that need the next best admin action</p>
          </div>
        </div>
        <div className="actionList">
          {summary.customer_segments.map((segment) => (
            <div className="actionItem" key={segment.name}>
              <div className="actionIcon">
                <Activity size={18} aria-hidden />
              </div>
              <div>
                <strong>{segment.name}</strong>
                <span>{segment.signal}</span>
              </div>
              <div className="actionMeta">
                <b>{segment.count}</b>
                <mark className={`badge ${segment.priority.toLowerCase()}`}>
                  {segment.priority}
                </mark>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
