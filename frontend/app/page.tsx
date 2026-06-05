"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Gauge } from "lucide-react";

type AuthUser = {
  email: string;
  name: string;
  picture?: string;
};

type GoogleCredentialResponse = {
  credential?: string;
};

const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api";
const googleClientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

export default function LoginPage() {
  const router = useRouter();
  const googleButtonRef = useRef<HTMLDivElement>(null);
  
  const [authReady, setAuthReady] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const [authTab, setAuthTab] = useState<"google" | "email">("google");
  const [emailMode, setEmailMode] = useState<"login" | "register" | "verify">("login");
  
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [devOtp, setDevOtp] = useState("");

  useEffect(() => {
    const storedAuth = localStorage.getItem("pulseDeskAuth");
    if (storedAuth) {
      router.push("/dashboard");
    } else {
      setAuthReady(true);
    }
  }, [router]);

  const handleGoogleCredential = useCallback(async (response: GoogleCredentialResponse) => {
    if (!response.credential) {
      setError("Google did not return a sign-in credential.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const apiResponse = await fetch(`${apiBaseUrl}/auth/google/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ credential: response.credential }),
      });

      const payload = (await apiResponse.json()) as {
        token?: string;
        user?: AuthUser;
        error?: string;
      };

      if (!apiResponse.ok || !payload.token || !payload.user) {
        throw new Error(payload.error || "Google sign-in failed.");
      }

      const nextAuth = { token: payload.token, user: payload.user };
      localStorage.setItem("pulseDeskAuth", JSON.stringify(nextAuth));
      router.push("/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Google sign-in failed.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    if (!authReady || authTab !== "google") {
      return;
    }

    let cancelled = false;
    let attempts = 0;
    const mountGoogleButton = () => {
      if (cancelled) return;

      const id = window.google?.accounts?.id;
      if (!id || !googleButtonRef.current) {
        attempts += 1;
        if (attempts < 40) {
          window.setTimeout(mountGoogleButton, 150);
        }
        return;
      }

      googleButtonRef.current.innerHTML = "";
      id.initialize({
        client_id: googleClientId,
        callback: handleGoogleCredential,
        use_fedcm_for_prompt: false,
      });
      id.renderButton(googleButtonRef.current, {
        theme: "outline",
        size: "large",
        type: "standard",
        shape: "rectangular",
        text: "signin_with",
        width: 320,
      });
      id.prompt();
    };

    mountGoogleButton();

    return () => {
      cancelled = true;
    };
  }, [authReady, authTab, handleGoogleCredential]);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${apiBaseUrl}/auth/register/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, name }),
      });

      const payload = await response.json();
      if (!response.ok) {
        throw new Error(payload.error || "Registration failed.");
      }

      if (payload.otp) {
        setDevOtp(payload.otp);
      }
      setEmailMode("verify");
      setError("");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Registration failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${apiBaseUrl}/auth/verify-email/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });

      const payload = await response.json() as {
        token?: string;
        user?: AuthUser;
        error?: string;
      };

      if (!response.ok || !payload.token || !payload.user) {
        throw new Error(payload.error || "OTP verification failed.");
      }

      const nextAuth = { token: payload.token, user: payload.user };
      localStorage.setItem("pulseDeskAuth", JSON.stringify(nextAuth));
      router.push("/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "OTP verification failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${apiBaseUrl}/auth/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const payload = await response.json() as {
        token?: string;
        user?: AuthUser;
        error?: string;
      };

      if (!response.ok || !payload.token || !payload.user) {
        throw new Error(payload.error || "Login failed.");
      }

      const nextAuth = { token: payload.token, user: payload.user };
      localStorage.setItem("pulseDeskAuth", JSON.stringify(nextAuth));
      router.push("/dashboard");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  if (!authReady) {
    return (
      <main className="loginOverlay">
        <section className="loginCard" aria-label="Loading authentication">
          <div className="loginLoading">
            <span className="spinner" aria-hidden />
            <span>Loading authentication...</span>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="loginOverlay">
      <section className="loginCard" aria-label="Sign-in gateway">
        <div className="loginHeader">
          <div className="loginIcon">
            <Gauge size={28} aria-hidden />
          </div>
          <div>
            <h1>PulseDesk Admin</h1>
            <p>Access operations, support metrics, and security controls.</p>
          </div>
        </div>

        <div className="authTabs">
          <button
            type="button"
            className={`authTabBtn ${authTab === "google" ? "active" : ""}`}
            onClick={() => {
              setAuthTab("google");
              setError("");
            }}
          >
            Google OAuth
          </button>
          <button
            type="button"
            className={`authTabBtn ${authTab === "email" ? "active" : ""}`}
            onClick={() => {
              setAuthTab("email");
              setEmailMode("login");
              setError("");
            }}
          >
            Email & Password
          </button>
        </div>

        {error && <div className="loginErrorMsg">{error}</div>}

        {loading && (
          <div className="loginLoading" style={{ marginBottom: "20px" }}>
            <span className="spinner" aria-hidden />
            <span>Processing your request...</span>
          </div>
        )}

        {authTab === "google" && !loading && (
          <div>
            {!googleClientId && (
              <div className="loginErrorMsg">NEXT_PUBLIC_GOOGLE_CLIENT_ID is not configured.</div>
            )}
            <div className="googleBtnContainer" ref={googleButtonRef} />
          </div>
        )}

        {authTab === "email" && !loading && (
          <div>
            {emailMode === "login" && (
              <form onSubmit={handleLogin} className="authForm">
                <div className="formGroup">
                  <label htmlFor="login-email">Email Address</label>
                  <input
                    id="login-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@pulsedesk.com"
                  />
                </div>
                <div className="formGroup">
                  <label htmlFor="login-password">Password</label>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
                <button type="submit" className="authSubmitBtn">
                  Sign In
                </button>
                <p className="authSwitchMode">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    className="authSwitchLink"
                    onClick={() => {
                      setEmailMode("register");
                      setError("");
                    }}
                  >
                    Sign Up
                  </button>
                </p>
              </form>
            )}

            {emailMode === "register" && (
              <form onSubmit={handleRegister} className="authForm">
                <div className="formGroup">
                  <label htmlFor="register-name">Full Name</label>
                  <input
                    id="register-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Maya Chen"
                  />
                </div>
                <div className="formGroup">
                  <label htmlFor="register-email">Email Address</label>
                  <input
                    id="register-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                  />
                </div>
                <div className="formGroup">
                  <label htmlFor="register-password">Password</label>
                  <input
                    id="register-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
                <div className="formGroup">
                  <label htmlFor="register-confirm">Confirm Password</label>
                  <input
                    id="register-confirm"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                  />
                </div>
                <button type="submit" className="authSubmitBtn">
                  Create Account
                </button>
                <p className="authSwitchMode">
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="authSwitchLink"
                    onClick={() => {
                      setEmailMode("login");
                      setError("");
                    }}
                  >
                    Sign In
                  </button>
                </p>
              </form>
            )}

            {emailMode === "verify" && (
              <form onSubmit={handleVerifyOtp} className="authForm">
                <p style={{ color: "#9ca3af", fontSize: "0.9rem", textAlign: "center", marginBottom: "15px" }}>
                  An email verification OTP has been generated for <strong>{email}</strong>.
                </p>
                {devOtp && (
                  <div className="otpDisplay">
                    Development Verification Code:
                    <strong>{devOtp}</strong>
                  </div>
                )}
                <div className="formGroup">
                  <label htmlFor="otp-code">Enter 6-Digit OTP</label>
                  <input
                    id="otp-code"
                    type="text"
                    maxLength={6}
                    required
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    style={{ textAlign: "center", letterSpacing: "4px", fontSize: "1.2rem" }}
                  />
                </div>
                <button type="submit" className="authSubmitBtn">
                  Verify & Sign In
                </button>
                <p className="authSwitchMode">
                  Mistake?{" "}
                  <button
                    type="button"
                    className="authSwitchLink"
                    onClick={() => {
                      setEmailMode("register");
                      setDevOtp("");
                      setError("");
                    }}
                  >
                    Back to Signup
                  </button>
                </p>
              </form>
            )}
          </div>
        )}
      </section>
    </main>
  );
}