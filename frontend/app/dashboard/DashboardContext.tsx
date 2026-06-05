"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

declare global {
  interface Window {
    google?: {
      accounts?: {
        id?: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
            use_fedcm_for_prompt?: boolean;
          }) => void;
          renderButton: (
            element: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              type?: "standard" | "icon";
              shape?: "rectangular" | "pill" | "circle" | "square";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              width?: number;
            },
          ) => void;
          prompt: () => void;
          cancel: () => void;
        };
      };
    };
  }
}



export type Metric = {
  label: string;
  value: string;
  change: string;
  tone: "positive" | "negative";
};

export type RevenuePoint = {
  month: string;
  value: number;
};

export type Account = {
  company: string;
  plan: string;
  status: string;
  mrr: string;
};

export type CustomerSegment = {
  name: string;
  count: string;
  signal: string;
  priority: string;
};

export type WorkspaceTenant = {
  name: string;
  region: string;
  seats: string;
  usage: string;
  owner: string;
};

export type SupportQueue = {
  queue: string;
  open: number;
  sla: string;
  next_action: string;
};

export type SecuritySignal = {
  label: string;
  value: string;
  state: string;
};

export type SettingItem = {
  label: string;
  status: string;
};

export type DashboardSummary = {
  metrics: Metric[];
  revenue: RevenuePoint[];
  accounts: Account[];
  customer_segments: CustomerSegment[];
  workspaces: WorkspaceTenant[];
  support: SupportQueue[];
  security: SecuritySignal[];
  help_topics: string[];
  settings: SettingItem[];
};

export type ActivityLog = {
  action_type: string;
  description: string;
  timestamp: string;
};

export type AuthUser = {
  email: string;
  name: string;
  picture?: string;
};

export type AuthState = {
  token: string;
  user: AuthUser;
};

type ToastState = {
  message: string;
  type: "success" | "info" | "error";
} | null;

interface DashboardContextType {
  auth: AuthState | null;
  summary: DashboardSummary | null;
  logs: ActivityLog[];
  loading: boolean;
  error: string;
  toast: ToastState;
  showToast: (message: string, type?: "success" | "info" | "error") => void;
  clearToast: () => void;
  logAction: (actionType: string, description: string) => Promise<void>;
  signOut: () => void;
  refreshLogs: () => Promise<void>;
  refreshSummary: () => Promise<void>;
  updateSettings: (label: string, newStatus: string) => void;
  updateSecuritySignal: (label: string, value: string, state: string) => void;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api";

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const [auth, setAuth] = useState<AuthState | null>(null);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [toast, setToast] = useState<ToastState>(null);

  const showToast = useCallback((message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
  }, []);

  const clearToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const signOut = useCallback(() => {
    if (window.google?.accounts?.id) {
      window.google.accounts.id.cancel();
    }
    localStorage.removeItem("pulseDeskAuth");
    setAuth(null);
    setSummary(null);
    setLogs([]);
    router.push("/");
  }, [router]);

  const refreshSummary = useCallback(async () => {
    const storedAuth = localStorage.getItem("pulseDeskAuth");
    if (!storedAuth) {
      setLoading(false);
      router.push("/");
      return;
    }
    
    let parsedAuth: AuthState;
    try {
      parsedAuth = JSON.parse(storedAuth) as AuthState;
    } catch {
      localStorage.removeItem("pulseDeskAuth");
      setLoading(false);
      router.push("/");
      return;
    }
    setAuth(parsedAuth);

    try {
      const response = await fetch(`${apiBaseUrl}/dashboard/summary/`, {
        headers: {
          Authorization: `Bearer ${parsedAuth.token}`,
        },
      });

      const payload = await response.json();

      if (response.status === 401) {
        signOut();
        return;
      }

      if (!response.ok) {
        throw new Error(payload.error || "Could not load dashboard data.");
      }

      setSummary(payload);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [signOut, router]);

  const refreshLogs = useCallback(async () => {
    const storedAuth = localStorage.getItem("pulseDeskAuth");
    if (!storedAuth) return;
    let parsedAuth: AuthState;
    try {
      parsedAuth = JSON.parse(storedAuth) as AuthState;
    } catch {
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/dashboard/actions/logs/`, {
        headers: {
          Authorization: `Bearer ${parsedAuth.token}`,
        },
      });

      if (response.ok) {
        const payload = await response.json();
        setLogs(payload.logs || []);
      }
    } catch (err) {
      console.warn("Failed to load logs:", err);
    }
  }, []);

  const logAction = useCallback(async (actionType: string, description: string) => {
    const storedAuth = localStorage.getItem("pulseDeskAuth");
    if (!storedAuth) return;
    let parsedAuth: AuthState;
    try {
      parsedAuth = JSON.parse(storedAuth) as AuthState;
    } catch {
      return;
    }

    try {
      const response = await fetch(`${apiBaseUrl}/dashboard/actions/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${parsedAuth.token}`,
        },
        body: JSON.stringify({ action_type: actionType, description }),
      });

      if (response.ok) {
        refreshLogs();
      }
    } catch (err) {
      console.warn("Failed to log action:", err);
    }
  }, [refreshLogs]);

  const updateSettings = useCallback((label: string, newStatus: string) => {
    setSummary((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        settings: prev.settings.map((item) =>
          item.label === label ? { ...item, status: newStatus } : item
        ),
      };
    });
  }, []);

  const updateSecuritySignal = useCallback((label: string, value: string, state: string) => {
    setSummary((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        security: prev.security.map((item) =>
          item.label === label ? { ...item, value, state } : item
        ),
      };
    });
  }, []);

  useEffect(() => {
    const storedAuth = localStorage.getItem("pulseDeskAuth");
    if (storedAuth) {
      refreshSummary();
      refreshLogs();
    } else {
      setLoading(false);
    }
  }, [refreshSummary, refreshLogs]);

  return (
    <DashboardContext.Provider
      value={{
        auth,
        summary,
        logs,
        loading,
        error,
        toast,
        showToast,
        clearToast,
        logAction,
        signOut,
        refreshLogs,
        refreshSummary,
        updateSettings,
        updateSecuritySignal,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboard must be used within a DashboardProvider");
  }
  return context;
};
