"use client";

import { useDashboard } from "./DashboardContext";
import { ArrowUpRight } from "lucide-react";

export default function OverviewPage() {
  const { summary, logAction, showToast } = useDashboard();

  if (!summary) return null;

  const maxRevenue = Math.max(...summary.revenue.map((item) => item.value));

  const handleExportRevenue = () => {
    // Generate a mock CSV download of the monthly revenue data
    const csvHeader = "Month,Revenue (Thousands)\n";
    const csvRows = summary.revenue.map((r) => `${r.month},${r.value}K`).join("\n");
    const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(csvHeader + csvRows);
    
    const link = document.createElement("a");
    link.setAttribute("href", csvContent);
    link.setAttribute("download", "revenue_trend.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    logAction("EXPORT_REVENUE", "User exported monthly recurring revenue trend data to CSV");
    showToast("Revenue data exported as revenue_trend.csv", "success");
  };

  return (
    <>
      <section className="metricGrid" aria-label="Key metrics">
        {summary.metrics.map((metric) => (
          <article className="metricCard" key={metric.label}>
            <span>{metric.label}</span>
            <strong>{metric.value}</strong>
            <small className={metric.tone}>{metric.change} vs last month</small>
          </article>
        ))}
      </section>

      <section className="contentGrid">
        <article className="panel revenuePanel">
          <div className="panelHeader">
            <div>
              <h2>Revenue trend</h2>
              <p>Monthly recurring revenue in thousands</p>
            </div>
            <button type="button" onClick={handleExportRevenue}>
              <ArrowUpRight size={16} aria-hidden />
              Export
            </button>
          </div>
          <div className="barChart" aria-label="Revenue by month">
            {summary.revenue.map((item) => (
              <div className="barGroup" key={item.month}>
                <div className="barTrack">
                  <div
                    className="barFill"
                    style={{ height: `${(item.value / maxRevenue) * 100}%` }}
                  />
                </div>
                <span>{item.month}</span>
              </div>
            ))}
          </div>
        </article>

        <article className="panel healthPanel">
          <div className="panelHeader">
            <div>
              <h2>Platform health</h2>
              <p>Current operating signals</p>
            </div>
          </div>
          <div className="healthList">
            <div>
              <span>API latency</span>
              <strong>142ms</strong>
            </div>
            <div>
              <span>Uptime</span>
              <strong>99.98%</strong>
            </div>
            <div>
              <span>Queue depth</span>
              <strong>24</strong>
            </div>
            <div>
              <span>Failed payments</span>
              <strong>11</strong>
            </div>
          </div>
        </article>
      </section>
    </>
  );
}
