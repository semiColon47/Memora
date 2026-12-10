import { createContext, useContext, useReducer, useEffect } from "react";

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
  async function login(email, password) {
      const response = await fetch("http://localhost:5000/api/auth/login", {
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
    try {
      const response = await fetch("http://localhost:5000/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Logout failed.");
      }
      dispatch({ type: "logout" });
    } catch (error) {
      console.error(error);
    }
  }

  async function checkAuth() {
    try {
      const response = await fetch("http://localhost:5000/api/auth/me", {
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
      value={{ user, isAuthenticated, login, logout, isLoading }}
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
