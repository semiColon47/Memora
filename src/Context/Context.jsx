import { createContext, useContext, useEffect, useReducer } from "react";
import { useAuth } from "./AuthContext";

const Context = createContext();

const BASE_URL = "http://localhost:5000/api";

const initialState = {
  cities: [],
  isLoading: false,
  currentCity: {},
  selectedCountry: null,
  error: null,
  successMessage: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "country/selected":
      return {
        ...state,
        selectedCountry: action.payload,
      };
    case "loading":
      return {
        ...state,
        isLoading: true,
      };
    case "loading-finished":
      return {
        ...state,
        isLoading: false,
      };
    case "cities/loaded":
      return {
        ...state,
        cities: action.payload,
        isLoading: false,
      };
    case "city/loaded":
      return {
        ...state,
        currentCity: action.payload,
        isLoading: false,
        error: null,
      };
    case "city/deleted":
      return {
        ...state,
        cities: state.cities.filter((city) => city.id !== action.payload),
        currentCity: {},
      };
    case "city/created":
      return {
        ...state,
        cities: [...state.cities, action.payload],
        error: null,
        currentCity: action.payload,
      };
    case "rejected":
      return {
        ...state,
        error: action.payload,
      };
    case "clearError":
      return { ...state, error: null };
    case "deleteSuccess":
      return { ...state, successMessage: action.payload };
    case "city/updated":
      return {
        ...state,
        currentCity:
          state.currentCity.id === action.payload.id
            ? { ...state.currentCity, ...action.payload.updatedData }
            : state.currentCity,
        cities: state.cities.map((city) =>
          city.id === action.payload.id
            ? { ...city, ...action.payload.updatedData }
            : city,
        ),
        error: null,
      };
    default:
      throw new Error("Unknown action type");
  }
}

function CitiesProvider({ children }) {
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const [
    { cities, isLoading, currentCity, selectedCountry, error, successMessage },
    dispatch,
  ] = useReducer(reducer, initialState);

  useEffect(() => {
    if (isAuthLoading) return;

    if (!isAuthenticated) {
      dispatch({ type: "cities/loaded", payload: [] });
      return;
    }

    async function getCities() {
      dispatch({ type: "clearError" });
      dispatch({ type: "loading" });

      try {
        const response = await fetch(`${BASE_URL}/cities`, {
          credentials: "include",
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to load cities");
        }

        dispatch({ type: "cities/loaded", payload: data.cities });
      } catch (error) {
        dispatch({ type: "rejected", payload: error.message });
      } finally {
        dispatch({ type: "loading-finished" });
      }
    }

    getCities();
  }, [isAuthLoading, isAuthenticated]);

  async function setCity(id) {
    if (Number(id) === currentCity.id) return;
    dispatch({ type: "clearError" });
    dispatch({ type: "loading" });
    try {
      const response = await fetch(`${BASE_URL}/cities/${id}`, {
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("failed to load city");
      }
      const data = await response.json();
      dispatch({ type: "city/loaded", payload: data.city });
    } catch (error) {
      dispatch({ type: "rejected", payload: error.message });
    } finally {
      dispatch({ type: "loading-finished" });
    }
  }

  function selectCountry(country) {
    dispatch({ type: "country/selected", payload: country });
  }

  //create
  async function createCity(newCity) {
    dispatch({ type: "clearError" });
    dispatch({ type: "loading" });
    try {
      const response = await fetch(`${BASE_URL}/cities/`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(newCity),
      });
      if (!response.ok) {
        throw new Error("City not created!");
      }
      const data = await response.json();
      dispatch({ type: "city/created", payload: data.city });
      return true;
    } catch (error) {
      dispatch({ type: "rejected", payload: error.message });
      return false;
    } finally {
      dispatch({ type: "loading-finished" });
    }
  }

  //delete
  async function deleteCity(id) {
    dispatch({ type: "clearError" });
    dispatch({ type: "loading" });
    try {
      const response = await fetch(`${BASE_URL}/cities/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!response.ok) {
        throw new Error("Failed to delete city");
      }
      const data = await response.json();
      dispatch({ type: "city/deleted", payload: id });
      dispatch({ type: "deleteSuccess", payload: data.message });
    } catch (error) {
      dispatch({ type: "rejected", payload: error.message });
    } finally {
      dispatch({ type: "loading-finished" });
    }
  }

  //update
  // update
  async function updateCity(id, updatedData) {
    dispatch({ type: "clearError" });

    try {
      const response = await fetch(`${BASE_URL}/cities/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(updatedData),
      });

      const data = await response.json();

      console.log("PATCH status:", response.status);
      console.log("PATCH response:", data);

      if (!response.ok) {
        throw new Error(data.message || "Failed to update city");
      }

      dispatch({
        type: "city/updated",
        payload: {
          id: Number(id),
          updatedData,
        },
      });

      return true;
    } catch (error) {
      console.error("PATCH error:", error);
      dispatch({ type: "rejected", payload: error.message });
      return false;
    }
  }

  return (
    <Context.Provider
      value={{
        cities,
        isLoading,
        currentCity,
        selectedCountry,
        selectCountry,
        setCity,
        createCity,
        deleteCity,
        updateCity,
        error,
      }}
    >
      {children}
    </Context.Provider>
  );
}

function useCities() {
  const context = useContext(Context);
  if (context === undefined) {
    throw new Error("Consumed context outside Provider.");
  }
  return context;
}

export { CitiesProvider, useCities };
