import { createContext, useContext, useEffect, useReducer } from "react";

const Context = createContext();

const BASE_URL = "http://localhost:5000/api";

const initialState = {
  cities: [],
  isLoading: false,
  currentCity: {},
  error: null,
  successMessage: null
};

function reducer(state, action) {
  switch (action.type) {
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
        currentCity: {}
      };
    case "city/created":
      return {
        ...state,
        cities: [...state.cities, action.payload],
        error: null,
        currentCity: action.payload
      };
    case "rejected":
      return {
        ...state,
        error: action.payload,
      };
    case "clearError":
      return { ...state, error: null };
    case "deleteSuccess":
      return {...state, successMessage: action.payload}
      default:
      throw new Error("Unknown action type");
  }
}

function CitiesProvider({ children }) {
  const [{ cities, isLoading, currentCity, error,successMessage }, dispatch] = useReducer(
    reducer,
    initialState,
  );

  useEffect(() => {
    async function getCities() {
      dispatch({ type: "clearError" });
      dispatch({ type: "loading" });
      try {
        const response = await fetch(`${BASE_URL}/cities`);
        if (!response.ok) {
          throw new Error("Failed to load cities");
        }
        const data = await response.json();
        dispatch({ type: "cities/loaded", payload: data.cities });
      } catch (error) {
        dispatch({ type: "rejected", payload: error.message });
      } finally {
        dispatch({ type: "loading-finished" });
      }
    }
    getCities();
  }, []);

  async function setCity(id) {
    if(Number(id)===currentCity.id) return;
    dispatch({ type: "clearError" });
    dispatch({ type: "loading" });
    try {
      const response = await fetch(`${BASE_URL}/cities/${id}`);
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

  async function createCity(newCity) {
    dispatch({ type: "clearError" });
    try {
      const response = await fetch(`${BASE_URL}/cities/`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
        },
        body: JSON.stringify(newCity),
      });
      if (!response.ok) {
        throw new Error("City not created!");
      }
      const data = await response.json();
      dispatch({ type: "city/created", payload: data.city });
    } catch (error) {
      dispatch({ type: "rejected", payload: error.message });
    } finally {
      dispatch({ type: "loading-finished" });
    }
  }

  async function deleteCity(id) {
    dispatch({ type: "clearError" });
    dispatch({ type: "loading" });
    try {
      const response = await fetch(`${BASE_URL}/cities/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error("Failed to delete city");
      }
      const data = await response.json();
      dispatch({ type: "city/deleted", payload: id });
      dispatch({type: "deleteSuccess", payload: data.message})
    } catch (error) {
      dispatch({ type: "rejected", payload: error.message });
    } finally {
      dispatch({ type: "loading-finished" });
    }
  }

  return (
    <Context.Provider
      value={{
        cities,
        isLoading,
        currentCity,
        setCity,
        createCity,
        deleteCity,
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
