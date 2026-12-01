import {
  createContext,
  useEffect,
  useContext,
  useReducer,
  useCallback,
} from "react";
import { useAuth } from "./AuthContext";

const API_URL = "http://127.0.0.1:8000/api";

const CitiesContext = createContext();

const initialState = {
  cities: [],
  isLoading: false,
  currentCity: {},
  error: "",
};

function reducer(state, action) {
  switch (action.type) {
    case "loading":
      return { ...state, isLoading: true, error: "" };

    case "cities/loaded":
      return {
        ...state,
        isLoading: false,
        cities: action.payload,
      };

    case "city/loaded":
      return { ...state, isLoading: false, currentCity: action.payload };

    case "city/created":
      return {
        ...state,
        isLoading: false,
        cities: [action.payload, ...state.cities],
        currentCity: action.payload,
      };

    case "city/deleted":
      return {
        ...state,
        isLoading: false,
        cities: state.cities.filter((city) => city.id !== action.payload),
        currentCity:
          state.currentCity?.id === action.payload ? {} : state.currentCity,
      };

    case "reset":
      return initialState;

    case "rejected":
      return {
        ...state,
        isLoading: false,
        error: action.payload,
      };

    default:
      throw new Error("Unknown action type");
  }
}

function CitiesProvider({ children }) {
  const { token, user, isAuthenticated } = useAuth();
  const [{ cities, isLoading, currentCity, error }, dispatch] = useReducer(
    reducer,
    initialState,
  );

  const authHeaders = useCallback(
    (hasJson = false) => ({
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
      ...(hasJson ? { "Content-Type": "application/json" } : {}),
    }),
    [token],
  );

  useEffect(() => {
    if (!isAuthenticated || !token || !user?.id) {
      dispatch({ type: "reset" });
      return;
    }

    const controller = new AbortController();

    async function fetchCities() {
      dispatch({ type: "loading" });
      try {
        const res = await fetch(`${API_URL}/cities`, {
          headers: authHeaders(false),
          signal: controller.signal,
        });
        if (!res.ok) throw new Error("Failed to load cities");
        const data = await res.json();
        dispatch({ type: "cities/loaded", payload: data });
      } catch (err) {
        if (err.name !== "AbortError") {
          dispatch({
            type: "rejected",
            payload: "There was an error loading cities...",
          });
        }
      }
    }

    fetchCities();
    return () => controller.abort();
  }, [isAuthenticated, token, user?.id, authHeaders]);

  const getCity = useCallback(
    async function getCity(id) {
      if (!token) return;
      if (Number(id) === Number(currentCity?.id)) return;

      dispatch({ type: "loading" });
      try {
        const res = await fetch(`${API_URL}/cities/${id}`, {
          headers: authHeaders(false),
        });
        if (!res.ok) throw new Error("Failed to load city");
        const data = await res.json();
        dispatch({ type: "city/loaded", payload: data });
      } catch {
        dispatch({
          type: "rejected",
          payload: "There was an error loading the city...",
        });
      }
    },
    [token, currentCity?.id, authHeaders],
  );

  const createCity = useCallback(
    async function createCity(newCity) {
      if (!token) return;
      dispatch({ type: "loading" });
      try {
        const res = await fetch(`${API_URL}/cities`, {
          method: "POST",
          headers: authHeaders(true),
          body: JSON.stringify(newCity),
        });
        if (!res.ok) throw new Error("Failed to create city");
        const data = await res.json();
        dispatch({ type: "city/created", payload: data });
      } catch {
        dispatch({
          type: "rejected",
          payload: "There was an error creating the city...",
        });
      }
    },
    [token, authHeaders],
  );

  const deleteCity = useCallback(
    async function deleteCity(id) {
      if (!token) return;
      dispatch({ type: "loading" });
      try {
        const res = await fetch(`${API_URL}/cities/${id}`, {
          method: "DELETE",
          headers: authHeaders(false),
        });
        if (!res.ok) throw new Error("Failed to delete city");
        dispatch({ type: "city/deleted", payload: id });
      } catch {
        dispatch({
          type: "rejected",
          payload: "There was an error deleting the city...",
        });
      }
    },
    [token, authHeaders],
  );

  return (
    <CitiesContext.Provider
      value={{
        cities,
        isLoading,
        currentCity,
        error,
        getCity,
        createCity,
        deleteCity,
      }}
    >
      {children}
    </CitiesContext.Provider>
  );
}

function useCities() {
  const context = useContext(CitiesContext);
  if (context === undefined) {
    throw new Error("CitiesContext was used outside the CitiesProvider");
  }
  return context;
}

export { CitiesProvider, useCities };
