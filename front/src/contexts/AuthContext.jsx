import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useReducer,
} from "react";

const API_URL = import.meta.env.VITE_API_URL;
const TOKEN_KEY = "globetrek_token";

const AuthContext = createContext();

const initialState = {
  user: null,
  token: localStorage.getItem(TOKEN_KEY) || null,
  isAuthenticated: false,
  isLoading: Boolean(localStorage.getItem(TOKEN_KEY)),
  error: "",
};

function reducer(state, action) {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true, error: "" };
    case "authenticated":
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isLoading: false,
        error: "",
      };
    case "unauthenticated":
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
        error: "",
      };
    case "error":
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };
    case "clearError":
      return { ...state, error: "" };
    default:
      throw new Error("Unknown auth action");
  }
}

function AuthProvider({ children }) {
  const [{ user, token, isAuthenticated, isLoading, error }, dispatch] =
    useReducer(reducer, initialState);

  // استرجاع جلسة المستخدم تلقائياً عند عمل Refresh
  useEffect(() => {
    const savedToken = localStorage.getItem(TOKEN_KEY);

    if (!savedToken) {
      dispatch({ type: "unauthenticated" });
      return;
    }

    async function checkAuth() {
      try {
        const res = await fetch(`${API_URL}/me`, {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${savedToken}`,
          },
        });

        if (!res.ok) throw new Error("Session expired");

        const data = await res.json();
        dispatch({
          type: "authenticated",
          payload: { user: data.user, token: savedToken },
        });
      } catch {
        localStorage.removeItem(TOKEN_KEY);
        dispatch({ type: "unauthenticated" });
      }
    }

    checkAuth();
  }, []);

  const register = useCallback(
    async (name, email, password, passwordConfirmation) => {
      dispatch({ type: "loading" });
      try {
        const res = await fetch(`${API_URL}/register`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            name,
            email,
            password,
            password_confirmation: passwordConfirmation,
          }),
        });

        const data = await res.json();
        if (!res.ok) {
          const firstError =
            data.message ||
            Object.values(data.errors || {})?.[0]?.[0] ||
            "Registration failed";
          throw new Error(firstError);
        }

        localStorage.setItem(TOKEN_KEY, data.token);
        dispatch({
          type: "authenticated",
          payload: { user: data.user, token: data.token },
        });
        return true;
      } catch (err) {
        dispatch({ type: "error", payload: err.message });
        return false;
      }
    },
    [],
  );

  const login = useCallback(async (email, password) => {
    dispatch({ type: "loading" });
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Invalid credentials");
      }

      localStorage.setItem(TOKEN_KEY, data.token);
      dispatch({
        type: "authenticated",
        payload: { user: data.user, token: data.token },
      });
      return true;
    } catch (err) {
      dispatch({ type: "error", payload: err.message });
      return false;
    }
  }, []);

  const logout = useCallback(async () => {
    const currentToken = localStorage.getItem(TOKEN_KEY);
    try {
      if (currentToken) {
        await fetch(`${API_URL}/logout`, {
          method: "POST",
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${currentToken}`,
          },
        });
      }
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      dispatch({ type: "unauthenticated" });
    }
  }, []);

  const clearError = useCallback(() => {
    dispatch({ type: "clearError" });
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isLoading,
        error,
        register,
        login,
        logout,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("AuthContext was used outside AuthProvider");
  }
  return context;
}

export { AuthProvider, useAuth };
