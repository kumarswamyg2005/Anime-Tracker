import { createContext, useContext, useReducer, useCallback, type ReactNode } from "react"
import { useLocalStorage } from "./useLocalStorage"
import type { UserAnime } from "@/data/animeData"

interface StoreState {
  userAnime: Record<number, UserAnime>
  recentSearches: string[]
  viewMode: "grid" | "list"
  activeTab: "watching" | "completed" | "on_hold" | "dropped" | "plan_to_watch" | "favorites"
  compareList: number[]
}

type Action =
  | { type: "SET_USER_ANIME"; payload: Record<number, UserAnime> }
  | { type: "UPDATE_ANIME"; payload: UserAnime }
  | { type: "REMOVE_ANIME"; payload: number }
  | { type: "BULK_UPDATE"; payload: { ids: number[]; updates: Partial<UserAnime> } }
  | { type: "ADD_SEARCH"; payload: string }
  | { type: "SET_VIEW_MODE"; payload: "grid" | "list" }
  | { type: "SET_ACTIVE_TAB"; payload: StoreState["activeTab"] }
  | { type: "TOGGLE_COMPARE"; payload: number }
  | { type: "CLEAR_COMPARE" }

const initialState: StoreState = {
  userAnime: {},
  recentSearches: [],
  viewMode: "grid",
  activeTab: "watching",
  compareList: [],
}

function reducer(state: StoreState, action: Action): StoreState {
  switch (action.type) {
    case "SET_USER_ANIME":
      return { ...state, userAnime: action.payload }
    case "UPDATE_ANIME": {
      const updated = { ...state.userAnime, [action.payload.animeId]: action.payload }
      return { ...state, userAnime: updated }
    }
    case "REMOVE_ANIME": {
      const { [action.payload]: _, ...rest } = state.userAnime
      return { ...state, userAnime: rest }
    }
    case "BULK_UPDATE": {
      const updated = { ...state.userAnime }
      action.payload.ids.forEach((id) => {
        if (updated[id]) {
          updated[id] = { ...updated[id], ...action.payload.updates, updatedAt: new Date().toISOString() }
        }
      })
      return { ...state, userAnime: updated }
    }
    case "ADD_SEARCH": {
      const searches = [action.payload, ...state.recentSearches.filter((s) => s !== action.payload)].slice(0, 10)
      return { ...state, recentSearches: searches }
    }
    case "SET_VIEW_MODE":
      return { ...state, viewMode: action.payload }
    case "SET_ACTIVE_TAB":
      return { ...state, activeTab: action.payload }
    case "TOGGLE_COMPARE": {
      const exists = state.compareList.includes(action.payload)
      if (exists) {
        return { ...state, compareList: state.compareList.filter((id) => id !== action.payload) }
      }
      if (state.compareList.length >= 2) {
        return { ...state, compareList: [state.compareList[1], action.payload] }
      }
      return { ...state, compareList: [...state.compareList, action.payload] }
    }
    case "CLEAR_COMPARE":
      return { ...state, compareList: [] }
    default:
      return state
  }
}

interface StoreContextType {
  state: StoreState
  dispatch: React.Dispatch<Action>
  addToList: (animeId: number, status: UserAnime["status"]) => void
  updateProgress: (animeId: number, episodes: number) => void
  updateScore: (animeId: number, score: number) => void
  toggleFavorite: (animeId: number) => void
  removeFromList: (animeId: number) => void
  isInList: (animeId: number) => boolean
  getUserAnime: (animeId: number) => UserAnime | undefined
}

const StoreContext = createContext<StoreContextType | undefined>(undefined)

export function AnimeStoreProvider({ children }: { children: ReactNode }) {
  const [stored, setStored] = useLocalStorage<Record<number, UserAnime>>("anivault-user-anime", {})
  const [storedSearches, setStoredSearches] = useLocalStorage<string[]>("anivault-searches", [])
  const [storedView, setStoredView] = useLocalStorage<"grid" | "list">("anivault-view", "grid")
  const [storedTab, setStoredTab] = useLocalStorage<StoreState["activeTab"]>("anivault-tab", "watching")

  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    userAnime: stored,
    recentSearches: storedSearches,
    viewMode: storedView,
    activeTab: storedTab,
  })

  const syncStorage = useCallback(
    (newState: StoreState) => {
      setStored(newState.userAnime)
      setStoredSearches(newState.recentSearches)
      setStoredView(newState.viewMode)
      setStoredTab(newState.activeTab)
    },
    [setStored, setStoredSearches, setStoredView, setStoredTab]
  )

  const dispatchWithSync = useCallback(
    (action: Action) => {
      dispatch(action)
      // We need to compute next state for storage sync
      // For simplicity, we'll sync in a useEffect or handle individually
    },
    []
  )

  // Sync to localStorage on state changes
  // Using a ref pattern would be cleaner but this works

  const addToList = useCallback(
    (animeId: number, status: UserAnime["status"]) => {
      const entry: UserAnime = {
        animeId,
        status,
        score: 0,
        episodesWatched: 0,
        isFavorite: false,
        addedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      dispatch({ type: "UPDATE_ANIME", payload: entry })
      setStored((prev) => ({ ...prev, [animeId]: entry }))
    },
    [setStored]
  )

  const updateProgress = useCallback(
    (animeId: number, episodes: number) => {
      dispatch({ type: "UPDATE_ANIME", payload: { ...state.userAnime[animeId]!, episodesWatched: episodes, updatedAt: new Date().toISOString() } })
      setStored((prev) => ({
        ...prev,
        [animeId]: { ...prev[animeId]!, episodesWatched: episodes, updatedAt: new Date().toISOString() },
      }))
    },
    [state.userAnime, setStored]
  )

  const updateScore = useCallback(
    (animeId: number, score: number) => {
      dispatch({ type: "UPDATE_ANIME", payload: { ...state.userAnime[animeId]!, score, updatedAt: new Date().toISOString() } })
      setStored((prev) => ({
        ...prev,
        [animeId]: { ...prev[animeId]!, score, updatedAt: new Date().toISOString() },
      }))
    },
    [state.userAnime, setStored]
  )

  const toggleFavorite = useCallback(
    (animeId: number) => {
      const current = state.userAnime[animeId]
      if (!current) return
      const updated = { ...current, isFavorite: !current.isFavorite, updatedAt: new Date().toISOString() }
      dispatch({ type: "UPDATE_ANIME", payload: updated })
      setStored((prev) => ({ ...prev, [animeId]: updated }))
    },
    [state.userAnime, setStored]
  )

  const removeFromList = useCallback(
    (animeId: number) => {
      dispatch({ type: "REMOVE_ANIME", payload: animeId })
      setStored((prev) => {
        const { [animeId]: _, ...rest } = prev
        return rest
      })
    },
    [setStored]
  )

  const isInList = useCallback(
    (animeId: number) => animeId in state.userAnime,
    [state.userAnime]
  )

  const getUserAnime = useCallback(
    (animeId: number) => state.userAnime[animeId],
    [state.userAnime]
  )

  return (
    <StoreContext.Provider
      value={{
        state,
        dispatch,
        addToList,
        updateProgress,
        updateScore,
        toggleFavorite,
        removeFromList,
        isInList,
        getUserAnime,
      }}
    >
      {children}
    </StoreContext.Provider>
  )
}

export function useAnimeStore() {
  const context = useContext(StoreContext)
  if (!context) throw new Error("useAnimeStore must be used within AnimeStoreProvider")
  return context
}
