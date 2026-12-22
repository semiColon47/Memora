import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
} from "react";

import { API_URL } from "../config";
const AuthContext = createContext();

const initialState = {
  user: null,
  isAuthenticated: false,
  isLoading: true,
};

function reducer(state, action) {
  switch (action.type) {
    case "login":
      return {
        ...state,
        user: action.payload,
        isAuthenticated: true,
        isLoading: false,
      };
    case "logout":
      return {
        ...initialState,
        isLoading: false,
      };
    case "authError":
      return {
        ...state,
        isLoading: false,
      };
    default:
      throw new Error("Unknown action type");
  }
}

function AuthProvider({ children }) {
  const [{ user, isAuthenticated, isLoading }, dispatch] = useReducer(
    reducer,
    initialState,
  );

 const apiFetch = useCallback(async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
  });

  if (response.status === 401) {
    const data = await response.clone().json().catch(() => ({}));

    const isSessionExpired =
      data.message === "Session expired. Please log in again." ||
      data.message === "Not authenticated.";

    if (isSessionExpired) {
      dispatch({ type: "logout" });

      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }
  }

  return response;
}, []);

  async function login(email, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({
        email,
        password,
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.message || "Login failed.");
    }
    dispatch({
      type: "login",
      payload: data.user,
    });
    return data.user;
  }

  async function logout() {
    const response = await apiFetch(`${API_URL}/auth/logout`, {
    method: "POST",
  });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Logout failed.");
    }

    dispatch({ type: "logout" });
  }

  async function logoutAll() {
    const response = await apiFetch(`${API_URL}/auth/logout-all`, {
    method: "POST",
  });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Could not log out from all devices.");
    }

    dispatch({ type: "logout" });
  }

  async function checkAuth() {
    try {
      const response = await fetch(`${API_URL}/auth/me`, {
        credentials: "include",
      });

      const data = await response.json();

      if (response.ok) {
        dispatch({
          type: "login",
          payload: data.user,
        });
      } else if (response.status === 401) {
        dispatch({
          type: "logout",
        });
      } else {
        console.error("Could not verify authentication.");
        dispatch({
          type: "authError",
        });
      }
    } catch (error) {
      console.error(error);
      dispatch({ type: "authError" });
    }
  }

  useEffect(() => {
    checkAuth();
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isAuthenticated, login, logout, logoutAll, isLoading, apiFetch }}
    >
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("AuthContext used outside Authprovider");
  }
  return context;
}

export { AuthProvider, useAuth };
