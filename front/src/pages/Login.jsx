import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/Button";
import PageNav from "../components/PageNav";
import { useAuth } from "../contexts/AuthContext";
import styles from "./Login.module.css";

export default function Login() {
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirmation, setPasswordConfirmation] = useState("");

  const { login, register, isAuthenticated, isLoading, error, clearError } =
    useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) navigate("/app", { replace: true });
  }, [isAuthenticated, navigate]);

  async function handleSubmit(e) {
    e.preventDefault();
    if (isRegisterMode) {
      await register(name, email, password, passwordConfirmation);
    } else {
      await login(email, password);
    }
  }

  function toggleMode() {
    clearError();
    setEmail("");
    setPassword("");
    setPasswordConfirmation("");
    setIsRegisterMode((prev) => !prev);
  }

  return (
    <main className={styles.login}>
      <PageNav />

      <form className={styles.form} onSubmit={handleSubmit}>
        {isRegisterMode && (
          <div className={styles.row}>
            <label htmlFor="name">Full name</label>
            <input
              type="text"
              id="name"
              name="name"
              placeholder="Enter your full name"
              autoComplete="name"
              required
              onChange={(e) => setName(e.target.value)}
              value={name}
            />
          </div>
        )}

        <div className={styles.row}>
          <label htmlFor="email">Email address</label>
          <input
            type="email"
            id="email"
            name="email"
            placeholder="Enter your email"
            autoComplete="email"
            required
            onChange={(e) => setEmail(e.target.value)}
            value={email}
          />
        </div>

        <div className={styles.row}>
          <label htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            name="password"
            placeholder="Enter your password"
            autoComplete={isRegisterMode ? "new-password" : "current-password"}
            required
            minLength={8}
            onChange={(e) => setPassword(e.target.value)}
            value={password}
          />
        </div>

        {isRegisterMode && (
          <div className={styles.row}>
            <label htmlFor="passwordConfirmation">Confirm password</label>
            <input
              type="password"
              id="passwordConfirmation"
              name="password_confirmation"
              placeholder="Confirm your password"
              autoComplete="new-password"
              required
              minLength={8}
              onChange={(e) => setPasswordConfirmation(e.target.value)}
              value={passwordConfirmation}
            />
          </div>
        )}

        {error && <p style={{ color: "#ff6b6b" }}>{error}</p>}

        <div>
          <Button type="primary" disabled={isLoading}>
            {isLoading
              ? "Please wait..."
              : isRegisterMode
                ? "Create account"
                : "Login"}
          </Button>
        </div>

        <button
          type="button"
          onClick={toggleMode}
          style={{
            background: "none",
            border: "none",
            color: "inherit",
            textDecoration: "underline",
            cursor: "pointer",
            marginTop: "0.75rem",
          }}
        >
          {isRegisterMode
            ? "Already have an account? Sign in"
            : "Need an account? Create one"}
        </button>
      </form>
    </main>
  );
}
