import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { Sparkles, TrendingUp, Calendar, Flame } from "lucide-react"
import { animeList, allGenres, allYears } from "@/data/animeData"
import { AnimeCard } from "@/components/AnimeCard"
import { useAnimeStore } from "@/hooks/useAnimeStore"
import { cn } from "@/lib/utils"

export function Discovery() {
  const [selectedGenres, setSelectedGenres] = useState<string[]>([])
  const [selectedYear, setSelectedYear] = useState<number | null>(null)
  const [selectedType, setSelectedType] = useState<string>("")

  const filtered = useMemo(() => {
    return animeList.filter((a) => {
      if (selectedGenres.length > 0 && !selectedGenres.some((g) => a.genres.includes(g))) return false
      if (selectedYear && a.year !== selectedYear) return false
      if (selectedType && a.type !== selectedType) return false
      return true
    })
  }, [selectedGenres, selectedYear, selectedType])

  const recommendations = animeList.slice(0, 6)
  const trending = [...animeList].sort((a, b) => b.members - a.members).slice(0, 8)
  const recent = [...animeList].filter((a) => a.year >= 2020).slice(0, 8)

  const toggleGenre = (g: string) => {
    setSelectedGenres((prev) => (prev.includes(g) ? prev.filter((x) => x !== g) : [...prev, g]))
  }

  return (
    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-10">
        <h2 className="text-3xl font-bold text-gradient mb-2">Discover</h2>
        <p className="text-muted-foreground">Find your next obsession</p>
      </motion.div>

      {/* Recommendations */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <Sparkles className="w-5 h-5 text-violet-400" />
          <h3 className="text-xl font-bold">For You</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {recommendations.map((anime, i) => (
            <RecommendationCard key={anime.id} anime={anime} index={i} />
          ))}
        </div>
      </div>

      {/* Filters + Results */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <Flame className="w-5 h-5 text-pink-400" />
          <h3 className="text-xl font-bold">Browse All</h3>
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {selectedGenres.map((g) => (
            <button
              key={g}
              onClick={() => toggleGenre(g)}
              className="px-3 py-1.5 rounded-lg text-xs bg-violet-500/20 text-violet-300 border border-violet-500/30"
            >
              {g} ×
            </button>
          ))}
          {selectedYear && (
            <button
              onClick={() => setSelectedYear(null)}
              className="px-3 py-1.5 rounded-lg text-xs bg-violet-500/20 text-violet-300 border border-violet-500/30"
            >
              {selectedYear} ×
            </button>
          )}
          {selectedType && (
            <button
              onClick={() => setSelectedType("")}
              className="px-3 py-1.5 rounded-lg text-xs bg-violet-500/20 text-violet-300 border border-violet-500/30"
            >
              {selectedType} ×
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-4 mb-8">
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Genres</p>
            <div className="flex flex-wrap gap-1.5 max-w-md">
              {allGenres.slice(0, 15).map((g) => (
                <button
                  key={g}
                  onClick={() => toggleGenre(g)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs transition-colors",
                    selectedGenres.includes(g)
                      ? "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                      : "bg-white/5 text-muted-foreground hover:bg-white/10"
                  )}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Year</p>
            <div className="flex flex-wrap gap-1.5">
              {allYears.slice(0, 10).map((y) => (
                <button
                  key={y}
                  onClick={() => setSelectedYear(selectedYear === y ? null : y)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs transition-colors",
                    selectedYear === y
                      ? "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                      : "bg-white/5 text-muted-foreground hover:bg-white/10"
                  )}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">Type</p>
            <div className="flex flex-wrap gap-1.5">
              {["TV", "Movie", "ONA"].map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedType(selectedType === t ? "" : t)}
                  className={cn(
                    "px-2.5 py-1 rounded-md text-xs transition-colors",
                    selectedType === t
                      ? "bg-violet-500/20 text-violet-300 border border-violet-500/30"
                      : "bg-white/5 text-muted-foreground hover:bg-white/10"
                  )}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {filtered.map((anime, i) => (
            <AnimeCard key={anime.id} anime={anime} index={i} />
          ))}
        </div>
      </div>

      {/* Trending */}
      <div className="mb-16">
        <div className="flex items-center gap-2 mb-6">
          <TrendingUp className="w-5 h-5 text-green-400" />
          <h3 className="text-xl font-bold">Trending Now</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4">
          {trending.map((anime, i) => (
            <AnimeCard key={anime.id} anime={anime} index={i} />
          ))}
        </div>
      </div>

      {/* Recent */}
      <div>
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="w-5 h-5 text-blue-400" />
          <h3 className="text-xl font-bold">Recent Releases</h3>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-4">
          {recent.map((anime, i) => (
            <AnimeCard key={anime.id} anime={anime} index={i} />
          ))}
        </div>
      </div>
    </section>
  )
}

function RecommendationCard({ anime, index }: { anime: typeof animeList[0]; index: number }) {
  const match = Math.floor(85 + Math.random() * 15)
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      className="group cursor-pointer"
    >
      <div className="relative overflow-hidden rounded-xl aspect-[3/4]">
        <img
          src={anime.image}
          alt={anime.title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
        <div className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-green-500/80 text-white text-[10px] font-bold">
          {match}% Match
        </div>
        <div className="absolute bottom-0 left-0 right-0 p-2.5">
          <p className="text-xs font-medium text-white line-clamp-1">{anime.title}</p>
        </div>
      </div>
    </motion.div>
  )
}
