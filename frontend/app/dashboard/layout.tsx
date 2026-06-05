"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AlertTriangle,
  Bell,
  Building2,
  ChartNoAxesColumnIncreasing,
  CircleHelp,
  Clock,
  Filter,
  Gauge,
  LifeBuoy,
  Search,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";
import { DashboardProvider, useDashboard } from "./DashboardContext";

function getInitials(name?: string, email?: string) {
  const identifier = name || email || "Admin";
  return identifier
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

const DashboardShell: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const pathname = usePathname();
  const { auth, loading, error, toast, logAction, signOut } = useDashboard();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);

  if (loading) {
    return (
      <main className="loginOverlay">
        <section className="loginCard" aria-label="Loading dashboard">
          <div className="loginLoading">
            <span className="spinner" aria-hidden />
            <span>Loading dashboard...</span>
          </div>
        </section>
      </main>
    );
  }

  if (!auth) {
    return null;
  }

  const isActive = (path: string) => pathname === path;

  let pageTitle = "SaaS Admin Dashboard";
  let eyebrow = "Operations dashboard";
  if (pathname === "/dashboard/customers") {
    pageTitle = "Customers Directory";
    eyebrow = "User management";
  } else if (pathname === "/dashboard/workspaces") {
    pageTitle = "Workspace Tenants";
    eyebrow = "Resource allocation";
  } else if (pathname === "/dashboard/security") {
    pageTitle = "Security Center";
    eyebrow = "Access control & logs";
  } else if (pathname === "/dashboard/support") {
    pageTitle = "Support Queue";
    eyebrow = "Service level agreements";
  } else if (pathname === "/dashboard/settings") {
    pageTitle = "System Settings";
    eyebrow = "Global configurations";
  } else if (pathname === "/dashboard/help") {
    pageTitle = "Help Desk Playbooks";
    eyebrow = "Support knowledge base";
  }

  const handleFilterClick = () => {
    setShowFilterModal((prev) => !prev);
    logAction("FILTER_DASHBOARD", "User opened dashboard filter configuration");
  };

  const handleNotificationsClick = () => {
    setShowNotifications((prev) => !prev);
    logAction("VIEW_NOTIFICATIONS", "User inspected system alerts and notifications");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    logAction("SEARCH_DASHBOARD", "User performed a dashboard global search query");
  };

  return (
    <main className="shell">
      {toast && (
        <div className={`toastNotification ${toast.type}`}>
          <span>{toast.message}</span>
        </div>
      )}

      <aside className="sidebar" aria-label="Primary">
        <div className="brand">
          <div className="brandMark">
            <Gauge size={20} aria-hidden />
          </div>
          <div>
            <strong>PulseDesk</strong>
            <span>Admin</span>
          </div>
        </div>

        <nav className="navLinks">
          <Link href="/dashboard" className={isActive("/dashboard") ? "active" : ""}>
            <ChartNoAxesColumnIncreasing size={18} aria-hidden />
            Overview
          </Link>
          <Link href="/dashboard/customers" className={isActive("/dashboard/customers") ? "active" : ""}>
            <Users size={18} aria-hidden />
            Customers
          </Link>
          <Link href="/dashboard/workspaces" className={isActive("/dashboard/workspaces") ? "active" : ""}>
            <Building2 size={18} aria-hidden />
            Workspaces
          </Link>
          <Link href="/dashboard/security" className={isActive("/dashboard/security") ? "active" : ""}>
            <ShieldCheck size={18} aria-hidden />
            Security
          </Link>
          <Link href="/dashboard/support" className={isActive("/dashboard/support") ? "active" : ""}>
            <LifeBuoy size={18} aria-hidden />
            Support
          </Link>
        </nav>

        <div className="sidebarFooter">
          <Link href="/dashboard/settings" className={isActive("/dashboard/settings") ? "active" : ""}>
            <Settings size={18} aria-hidden />
            Settings
          </Link>
          <Link href="/dashboard/help" className={isActive("/dashboard/help") ? "active" : ""}>
            <CircleHelp size={18} aria-hidden />
            Help
          </Link>
          <div className="userProfile">
            <span className="avatarInitials">{getInitials(auth.user.name, auth.user.email)}</span>
            <div>
              <strong>{auth.user.name}</strong>
              <span>{auth.user.email}</span>
            </div>
          </div>
          <button className="signOutButton" onClick={signOut} type="button">
            Sign out
          </button>
        </div>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">{eyebrow}</p>
            <h1>{pageTitle}</h1>
          </div>
          <div className="topActions">
            <form onSubmit={handleSearchSubmit} className="searchBox">
              <Search size={18} aria-hidden />
              <input placeholder="Search customers, tickets, workspaces..." />
            </form>
            
            <div style={{ position: "relative" }}>
              <button 
                type="button"
                className={`iconButton ${showFilterModal ? "activeButton" : ""}`} 
                onClick={handleFilterClick} 
                aria-label="Filter dashboard" 
                title="Filter dashboard"
              >
                <Filter size={18} aria-hidden />
              </button>
              {showFilterModal && (
                <div className="dropdownPanel filterPanel">
                  <h3>Dashboard Filter</h3>
                  <label><input type="checkbox" defaultChecked /> Active Customers Only</label>
                  <label><input type="checkbox" defaultChecked /> Critical Alerts Only</label>
                  <label><input type="checkbox" /> High MRR Accounts</label>
                  <button type="button" onClick={() => setShowFilterModal(false)} className="panelCloseBtn">Apply</button>
                </div>
              )}
            </div>

            <div style={{ position: "relative" }}>
              <button 
                type="button"
                className={`iconButton ${showNotifications ? "activeButton" : ""}`} 
                onClick={handleNotificationsClick} 
                aria-label="Notifications" 
                title="Notifications"
              >
                <Bell size={18} aria-hidden />
              </button>
              {showNotifications && (
                <div className="dropdownPanel notificationPanel">
                  <h3>Notifications</h3>
                  <ul>
                    <li>🚨 Failed payment on Northstar Labs</li>
                    <li>🔒 MFA settings updated for BrightOps</li>
                    <li>🎫 Technical ticket SLA warning (3h remaining)</li>
                  </ul>
                  <button type="button" onClick={() => setShowNotifications(false)} className="panelCloseBtn">Dismiss All</button>
                </div>
              )}
            </div>
          </div>
        </header>

        {error && (
          <section className="dashboardNotice error" aria-live="polite">
            {error}
          </section>
        )}

        {children}

        <section className="statusRail" aria-label="Operational notes">
          <div>
            <Clock size={18} aria-hidden />
            <span>Last sync 4 minutes ago</span>
          </div>
          <div>
            <AlertTriangle size={18} aria-hidden />
            <span>3 security items need review</span>
          </div>
        </section>
      </section>
    </main>
  );
};

export default function RootDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <DashboardProvider>
      <DashboardShell>{children}</DashboardShell>
    </DashboardProvider>
  );
}
