import { motion } from "framer-motion"
import { Star, Heart, Plus, Check } from "lucide-react"
import type { Anime } from "@/data/animeData"
import { useAnimeStore } from "@/hooks/useAnimeStore"
import { useNavigate } from "@/App"
import { cn, formatNumber } from "@/lib/utils"

interface AnimeCardProps {
  anime: Anime
  index?: number
  variant?: "default" | "compact" | "wide"
  showAddButton?: boolean
  className?: string
}

export function AnimeCard({ anime, index = 0, variant = "default", showAddButton = true, className }: AnimeCardProps) {
  const { addToList, isInList, toggleFavorite, getUserAnime } = useAnimeStore()
  const { navigate } = useNavigate()
  const userEntry = getUserAnime(anime.id)
  const inList = isInList(anime.id)

  const progress = anime.episodes > 0 ? Math.round(((userEntry?.episodesWatched || 0) / anime.episodes) * 100) : 0

  if (variant === "compact") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: index * 0.05 }}
        className={cn("group relative cursor-pointer", className)}
        onClick={() => navigate("detail", anime.id)}
      >
        <div className="relative overflow-hidden rounded-xl aspect-[3/4]">
          <img
            src={anime.image}
            alt={anime.title}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          {inList && (
            <div className="absolute top-2 right-2 p-1.5 rounded-full bg-violet-500 text-white">
              <Check className="w-3 h-3" />
            </div>
          )}
          <div className="absolute bottom-0 left-0 right-0 p-3 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
            <p className="text-sm font-medium text-white line-clamp-1">{anime.title}</p>
            <div className="flex items-center gap-1 mt-1">
              <Star className="w-3 h-3 text-yellow-400 fill-yellow-400" />
              <span className="text-xs text-white/80">{anime.score}</span>
            </div>
          </div>
        </div>
        <div className="mt-2">
          <p className="text-sm font-medium truncate">{anime.title}</p>
          <p className="text-xs text-muted-foreground">{anime.type} • {anime.year}</p>
        </div>
      </motion.div>
    )
  }

  if (variant === "wide") {
    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        whileInView={{ opacity: 1, x: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.5, delay: index * 0.05 }}
        className={cn("group flex gap-4 p-3 rounded-xl bg-card/50 border border-border/50 hover:bg-card transition-colors cursor-pointer", className)}
        onClick={() => navigate("detail", anime.id)}
      >
        <div className="relative w-20 h-28 flex-shrink-0 overflow-hidden rounded-lg">
          <img src={anime.image} alt={anime.title} className="w-full h-full object-cover" loading="lazy" />
        </div>
        <div className="flex-1 min-w-0 py-1">
          <h3 className="font-medium truncate">{anime.title}</h3>
          <div className="flex items-center gap-2 mt-1">
            <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
            <span className="text-sm">{anime.score}</span>
            <span className="text-xs text-muted-foreground">• {anime.genres.slice(0, 2).join(", ")}</span>
          </div>
          {inList && (
            <div className="mt-2">
              <div className="h-1.5 rounded-full bg-muted overflow-hidden">
                <div className="h-full bg-gradient-to-r from-violet-500 to-pink-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
              <p className="text-xs text-muted-foreground mt-1">{userEntry?.episodesWatched || 0}/{anime.episodes || "?"} eps</p>
            </div>
          )}
        </div>
        {showAddButton && (
          <div className="flex flex-col gap-2 self-center">
            <button
              onClick={(e) => {
                e.stopPropagation()
                if (inList) {
                  toggleFavorite(anime.id)
                } else {
                  addToList(anime.id, "plan_to_watch")
                }
              }}
              className={cn(
                "p-2 rounded-lg transition-colors",
                inList ? "bg-pink-500/20 text-pink-400 hover:bg-pink-500/30" : "bg-white/5 hover:bg-white/10"
              )}
            >
              {inList ? <Heart className={cn("w-4 h-4", userEntry?.isFavorite && "fill-pink-400")} /> : <Plus className="w-4 h-4" />}
            </button>
          </div>
        )}
      </motion.div>
    )
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay: index * 0.08 }}
      className={cn("group relative", className)}
      onClick={() => navigate("detail", anime.id)}
    >
      <motion.div
        className="relative cursor-pointer"
        whileHover={{ scale: 1.03, y: -5 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-500 to-pink-500 rounded-2xl opacity-0 group-hover:opacity-30 blur transition-opacity duration-300" />
        <div className="relative overflow-hidden rounded-2xl bg-card border border-border/50 shadow-lg">
          <div className="relative aspect-[3/4] overflow-hidden">
            <img
              src={anime.image}
              alt={anime.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            {inList && progress > 0 && (
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
                <div className="h-full bg-gradient-to-r from-violet-500 to-pink-500" style={{ width: `${progress}%` }} />
              </div>
            )}

            <div className="absolute top-3 left-3 flex gap-2">
              <span className="px-2 py-1 rounded-lg bg-black/60 backdrop-blur-md text-xs font-bold text-yellow-400 flex items-center gap-1">
                <Star className="w-3 h-3 fill-yellow-400" />
                {anime.score}
              </span>
            </div>

            {showAddButton && (
              <button
                onClick={(e) => {
                  e.stopPropagation()
                  if (inList) {
                    toggleFavorite(anime.id)
                  } else {
                    addToList(anime.id, "plan_to_watch")
                  }
                }}
                className={cn(
                  "absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all",
                  inList
                    ? "bg-pink-500/80 text-white hover:bg-pink-600"
                    : "bg-black/40 text-white hover:bg-violet-500/80"
                )}
              >
                {inList ? (
                  <Heart className={cn("w-4 h-4", userEntry?.isFavorite && "fill-white")} />
                ) : (
                  <Plus className="w-4 h-4" />
                )}
              </button>
            )}

            <div className="absolute bottom-0 left-0 right-0 p-4">
              <h3 className="text-lg font-bold text-white line-clamp-1 group-hover:text-violet-300 transition-colors">
                {anime.title}
              </h3>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {anime.genres.slice(0, 3).map((g) => (
                  <span key={g} className="px-2 py-0.5 rounded-md bg-white/10 backdrop-blur-md text-[10px] text-white/80">
                    {g}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
