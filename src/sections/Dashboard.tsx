import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Grid3X3, List, Star, ChevronUp, ChevronDown, Trash2, Heart, Filter, ArrowUpDown } from "lucide-react"
import { animeList, type UserAnime } from "@/data/animeData"
import { useAnimeStore } from "@/hooks/useAnimeStore"
import { useNavigate } from "@/App"
import { cn } from "@/lib/utils"

const tabs = [
  { key: "watching" as const, label: "Watching", color: "text-green-400 bg-green-400/10" },
  { key: "completed" as const, label: "Completed", color: "text-blue-400 bg-blue-400/10" },
  { key: "on_hold" as const, label: "On Hold", color: "text-yellow-400 bg-yellow-400/10" },
  { key: "dropped" as const, label: "Dropped", color: "text-red-400 bg-red-400/10" },
  { key: "plan_to_watch" as const, label: "Plan to Watch", color: "text-purple-400 bg-purple-400/10" },
  { key: "favorites" as const, label: "Favorites", color: "text-pink-400 bg-pink-400/10" },
]

export function Dashboard() {
  const { state, dispatch, updateProgress, updateScore, removeFromList, toggleFavorite } = useAnimeStore()
  const { navigate } = useNavigate()
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [sortBy, setSortBy] = useState<"score" | "title" | "progress" | "updated">("updated")
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc")
  const [showFilters, setShowFilters] = useState(false)
  const [filterGenre, setFilterGenre] = useState<string>("")

  const activeTab = state.activeTab

  const filteredAnime = useMemo(() => {
    let entries = Object.values(state.userAnime)

    if (activeTab === "favorites") {
      entries = entries.filter((e) => e.isFavorite)
    } else {
      entries = entries.filter((e) => e.status === activeTab)
    }

    if (filterGenre) {
      entries = entries.filter((e) => {
        const anime = animeList.find((a) => a.id === e.animeId)
        return anime?.genres.includes(filterGenre)
      })
    }

    entries.sort((a, b) => {
      let comparison = 0
      switch (sortBy) {
        case "score":
          comparison = a.score - b.score
          break
        case "title": {
          const animeA = animeList.find((x) => x.id === a.animeId)
          const animeB = animeList.find((x) => x.id === b.animeId)
          comparison = (animeA?.title || "").localeCompare(animeB?.title || "")
          break
        }
        case "progress":
          comparison = a.episodesWatched - b.episodesWatched
          break
        case "updated":
          comparison = new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
          break
      }
      return sortDir === "asc" ? comparison : -comparison
    })

    return entries.map((e) => ({
      entry: e,
      anime: animeList.find((a) => a.id === e.animeId)!,
    }))
  }, [state.userAnime, activeTab, sortBy, sortDir, filterGenre])

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const handleBulkDelete = () => {
    selectedIds.forEach((id) => removeFromList(id))
    setSelectedIds([])
  }

  const handleBulkStatus = (status: typeof tabs[number]["key"]) => {
    if (status === "favorites") {
      selectedIds.forEach((id) => toggleFavorite(id))
    } else {
      dispatch({ type: "BULK_UPDATE", payload: { ids: selectedIds, updates: { status } } })
    }
    setSelectedIds([])
  }

  const allGenres = Array.from(new Set(animeList.flatMap((a) => a.genres))).sort()

  return (
    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
        <h2 className="text-3xl font-bold text-gradient mb-2">Your Library</h2>
        <p className="text-muted-foreground mb-8">Track your anime journey</p>
      </motion.div>

      <div className="flex flex-col lg:flex-row gap-8">
        <div className="lg:w-64 flex-shrink-0">
          <div className="sticky top-24 space-y-2">
            {tabs.map((tab) => {
              const count =
                tab.key === "favorites"
                  ? Object.values(state.userAnime).filter((e) => e.isFavorite).length
                  : Object.values(state.userAnime).filter((e) => e.status === tab.key).length
              return (
                <button
                  key={tab.key}
                  onClick={() => {
                    dispatch({ type: "SET_ACTIVE_TAB", payload: tab.key })
                    setSelectedIds([])
                  }}
                  className={cn(
                    "w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all",
                    activeTab === tab.key
                      ? "bg-white/10 text-white shadow-lg"
                      : "text-muted-foreground hover:bg-white/5 hover:text-white"
                  )}
                >
                  <span className="flex items-center gap-2">
                    <span className={cn("w-2 h-2 rounded-full", tab.color.split(" ")[1])} />
                    {tab.label}
                  </span>
                  <span className="text-xs text-muted-foreground">{count}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-2">
              <button
                onClick={() => dispatch({ type: "SET_VIEW_MODE", payload: "grid" })}
                className={cn("p-2 rounded-lg transition-colors", state.viewMode === "grid" ? "bg-white/10 text-white" : "text-muted-foreground hover:bg-white/5")}
              >
                <Grid3X3 className="w-5 h-5" />
              </button>
              <button
                onClick={() => dispatch({ type: "SET_VIEW_MODE", payload: "list" })}
                className={cn("p-2 rounded-lg transition-colors", state.viewMode === "list" ? "bg-white/10 text-white" : "text-muted-foreground hover:bg-white/5")}
              >
                <List className="w-5 h-5" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={cn("flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors", showFilters ? "bg-white/10 text-white" : "text-muted-foreground hover:bg-white/5")}
              >
                <Filter className="w-4 h-4" />
                Filter
              </button>
              <button
                onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-muted-foreground hover:bg-white/5 transition-colors"
              >
                <ArrowUpDown className="w-4 h-4" />
                {sortDir === "asc" ? "Asc" : "Desc"}
              </button>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="px-3 py-2 rounded-lg bg-white/5 border border-border text-sm focus:outline-none focus:border-violet-500/50"
              >
                <option value="updated">Last Updated</option>
                <option value="score">Score</option>
                <option value="title">Title</option>
                <option value="progress">Progress</option>
              </select>
            </div>
          </div>

          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden mb-6"
              >
                <div className="p-4 rounded-xl bg-card/50 border border-border/50 flex flex-wrap gap-2">
                  <button
                    onClick={() => setFilterGenre("")}
                    className={cn("px-3 py-1.5 rounded-lg text-xs transition-colors", !filterGenre ? "bg-violet-500/20 text-violet-300" : "bg-white/5 text-muted-foreground hover:bg-white/10")}
                  >
                    All Genres
                  </button>
                  {allGenres.map((g) => (
                    <button
                      key={g}
                      onClick={() => setFilterGenre(g === filterGenre ? "" : g)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs transition-colors",
                        filterGenre === g ? "bg-violet-500/20 text-violet-300" : "bg-white/5 text-muted-foreground hover:bg-white/10"
                      )}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {selectedIds.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 p-3 mb-6 rounded-xl bg-violet-500/10 border border-violet-500/20"
            >
              <span className="text-sm">{selectedIds.length} selected</span>
              <div className="flex-1" />
              <select
                onChange={(e) => handleBulkStatus(e.target.value as typeof tabs[number]["key"])}
                className="px-2 py-1 rounded-lg bg-white/5 border border-border text-xs"
                defaultValue=""
              >
                <option value="" disabled>Move to...</option>
                {tabs.filter((t) => t.key !== "favorites").map((t) => (
                  <option key={t.key} value={t.key}>{t.label}</option>
                ))}
              </select>
              <button onClick={handleBulkDelete} className="p-1.5 rounded-lg hover:bg-red-500/20 text-red-400 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </motion.div>
          )}

          {filteredAnime.length === 0 ? (
            <div className="text-center py-20 text-muted-foreground">
              <p className="text-lg">No anime in this list yet</p>
              <p className="text-sm mt-1">Start adding anime to track your progress</p>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab + state.viewMode + sortBy + sortDir + filterGenre}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className={cn(
                  state.viewMode === "grid"
                    ? "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4"
                    : "space-y-3"
                )}
              >
                {filteredAnime.map(({ entry, anime }, i) => (
                  <DashboardCard
                    key={anime.id}
                    anime={anime}
                    entry={entry}
                    index={i}
                    viewMode={state.viewMode}
                    isSelected={selectedIds.includes(anime.id)}
                    onSelect={() => toggleSelect(anime.id)}
                    onUpdateProgress={updateProgress}
                    onUpdateScore={updateScore}
                    onToggleFavorite={() => toggleFavorite(anime.id)}
                    onRemove={() => removeFromList(anime.id)}
                    onNavigate={() => navigate("detail", anime.id)}
                  />
                ))}
              </motion.div>
            </AnimatePresence>
          )}
        </div>
      </div>
    </section>
  )
}

function DashboardCard({
  anime,
  entry,
  index,
  viewMode,
  isSelected,
  onSelect,
  onUpdateProgress,
  onUpdateScore,
  onToggleFavorite,
  onRemove,
  onNavigate,
}: {
  anime: typeof animeList[0]
  entry: UserAnime
  index: number
  viewMode: "grid" | "list"
  isSelected: boolean
  onSelect: () => void
  onUpdateProgress: (id: number, eps: number) => void
  onUpdateScore: (id: number, score: number) => void
  onToggleFavorite: () => void
  onRemove: () => void
  onNavigate: () => void
}) {
  const total = anime.episodes || 12
  const progress = Math.min(entry.episodesWatched, total)
  const pct = total > 0 ? (progress / total) * 100 : 0

  if (viewMode === "list") {
    return (
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: index * 0.03 }}
        className={cn(
          "flex items-center gap-4 p-3 rounded-xl border transition-all cursor-pointer",
          isSelected ? "border-violet-500/50 bg-violet-500/5" : "border-border/50 bg-card/30 hover:bg-card/60"
        )}
        onClick={(e) => {
          if ((e.target as HTMLElement).closest("button, input")) return
          onNavigate()
        }}
      >
        <input
          type="checkbox"
          checked={isSelected}
          onChange={onSelect}
          className="w-4 h-4 rounded border-border accent-violet-500"
          onClick={(e) => e.stopPropagation()}
        />
        <img src={anime.image} alt={anime.title} className="w-14 h-20 object-cover rounded-lg flex-shrink-0" loading="lazy" />
        <div className="flex-1 min-w-0">
          <h3 className="font-medium truncate">{anime.title}</h3>
          <div className="flex items-center gap-3 mt-1 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              {anime.score}
            </span>
            <span>{anime.type}</span>
            <span>{anime.year}</span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex-1 h-1.5 rounded-full bg-muted overflow-hidden">
              <div className="h-full bg-gradient-to-r from-violet-500 to-pink-500 rounded-full" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-xs text-muted-foreground w-16 text-right">{progress}/{total}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1">
            <button
              onClick={() => onUpdateScore(anime.id, Math.max(0, entry.score - 0.5))}
              className="p-1 rounded hover:bg-white/10"
            >
              <ChevronDown className="w-3 h-3" />
            </button>
            <span className="text-sm font-medium w-8 text-center">{entry.score > 0 ? entry.score.toFixed(1) : "-"}</span>
            <button
              onClick={() => onUpdateScore(anime.id, Math.min(10, entry.score + 0.5))}
              className="p-1 rounded hover:bg-white/10"
            >
              <ChevronUp className="w-3 h-3" />
            </button>
          </div>
          <div className="flex items-center gap-1">
            <button
              onClick={() => onUpdateProgress(anime.id, Math.max(0, progress - 1))}
              className="p-1 rounded hover:bg-white/10 text-xs"
            >
              -
            </button>
            <span className="text-xs w-8 text-center">{progress}</span>
            <button
              onClick={() => onUpdateProgress(anime.id, Math.min(total, progress + 1))}
              className="p-1 rounded hover:bg-white/10 text-xs"
            >
              +
            </button>
          </div>
          <button onClick={onToggleFavorite} className={cn("p-1.5 rounded-lg transition-colors", entry.isFavorite ? "text-pink-400" : "text-muted-foreground hover:text-pink-400")}>
            <Heart className={cn("w-4 h-4", entry.isFavorite && "fill-pink-400")} />
          </button>
          <button onClick={onRemove} className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 transition-colors">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="group relative"
    >
      <div className="relative overflow-hidden rounded-xl bg-card border border-border/50 hover:border-violet-500/30 transition-all cursor-pointer" onClick={onNavigate}>
        <div className="relative aspect-[3/4]">
          <img src={anime.image} alt={anime.title} className="w-full h-full object-cover" loading="lazy" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

          <div className="absolute top-2 left-2">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={(e) => {
                e.stopPropagation()
                onSelect()
              }}
              className="w-4 h-4 rounded border-border accent-violet-500"
            />
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation()
              onToggleFavorite()
            }}
            className={cn("absolute top-2 right-2 p-1.5 rounded-full backdrop-blur-md transition-colors", entry.isFavorite ? "bg-pink-500/80 text-white" : "bg-black/40 text-white hover:bg-pink-500/60")}
          >
            <Heart className={cn("w-3.5 h-3.5", entry.isFavorite && "fill-white")} />
          </button>

          <div className="absolute bottom-0 left-0 right-0 p-3">
            <h3 className="text-sm font-bold text-white line-clamp-1">{anime.title}</h3>
            <div className="mt-2">
              <div className="h-1 rounded-full bg-white/20 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-violet-500 to-pink-500" style={{ width: `${pct}%` }} />
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-[10px] text-white/70">{progress}/{total}</span>
                <span className="text-[10px] text-yellow-400 flex items-center gap-0.5">
                  <Star className="w-3 h-3 fill-yellow-400" />
                  {entry.score > 0 ? entry.score : "-"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  )
}
