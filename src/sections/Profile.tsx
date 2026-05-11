import { useMemo } from "react"
import { motion } from "framer-motion"
import { Clock, Star, Trophy, TrendingUp, BookOpen } from "lucide-react"
import { animeList } from "@/data/animeData"
import { useAnimeStore } from "@/hooks/useAnimeStore"
import { cn } from "@/lib/utils"

export function Profile() {
  const { state } = useAnimeStore()
  const entries = Object.values(state.userAnime)

  const stats = useMemo(() => {
    const totalAnime = entries.length
    const completed = entries.filter((e) => e.status === "completed").length
    const watching = entries.filter((e) => e.status === "watching").length
    const dropped = entries.filter((e) => e.status === "dropped").length
    const planToWatch = entries.filter((e) => e.status === "plan_to_watch").length
    const onHold = entries.filter((e) => e.status === "on_hold").length
    const meanScore = entries.filter((e) => e.score > 0).reduce((a, b) => a + b.score, 0) / (entries.filter((e) => e.score > 0).length || 1)
    const totalEps = entries.reduce((acc, e) => acc + e.episodesWatched, 0)
    const favorites = entries.filter((e) => e.isFavorite).length

    const scoreDist = Array.from({ length: 10 }, (_, i) => entries.filter((e) => Math.ceil(e.score) === i + 1).length)

    const genreCount: Record<string, number> = {}
    entries.forEach((e) => {
      const anime = animeList.find((a) => a.id === e.animeId)
      anime?.genres.forEach((g) => {
        genreCount[g] = (genreCount[g] || 0) + 1
      })
    })
    const topGenres = Object.entries(genreCount).sort((a, b) => b[1] - a[1]).slice(0, 5)

    return { totalAnime, completed, watching, dropped, planToWatch, onHold, meanScore, totalEps, favorites, scoreDist, topGenres }
  }, [entries])

  const achievements = [
    { name: "First Steps", desc: "Add your first anime", unlocked: stats.totalAnime >= 1 },
    { name: "Marathon Runner", desc: "Watch 100 episodes", unlocked: stats.totalEps >= 100 },
    { name: "Critic", desc: "Rate 10 anime", unlocked: entries.filter((e) => e.score > 0).length >= 10 },
    { name: "Completionist", desc: "Complete 10 anime", unlocked: stats.completed >= 10 },
    { name: "Explorer", desc: "Try 5 different genres", unlocked: stats.topGenres.length >= 5 },
    { name: "Super Fan", desc: "Have 5 favorites", unlocked: stats.favorites >= 5 },
  ]

  return (
    <section className="py-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
        {/* Header */}
        <div className="relative rounded-3xl overflow-hidden mb-10">
          <div className="h-48 bg-gradient-to-r from-violet-600 via-purple-600 to-pink-500" />
          <div className="absolute -bottom-12 left-8 flex items-end gap-6">
            <div className="w-24 h-24 rounded-2xl bg-slate-800 border-4 border-slate-900 flex items-center justify-center text-3xl font-bold text-gradient">
              {state.userAnime && Object.keys(state.userAnime).length > 0 ? Object.keys(state.userAnime)[0]?.charAt(0).toUpperCase() || "U" : "U"}
            </div>
            <div className="pb-14">
              <h2 className="text-2xl font-bold">Anime Fan</h2>
              <p className="text-sm text-muted-foreground">Joined AniVault recently</p>
            </div>
          </div>
        </div>

        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard icon={<BookOpen className="w-5 h-5 text-violet-400" />} label="Total Anime" value={String(stats.totalAnime)} />
          <StatCard icon={<Clock className="w-5 h-5 text-blue-400" />} label="Episodes" value={String(stats.totalEps)} />
          <StatCard icon={<Star className="w-5 h-5 text-yellow-400" />} label="Mean Score" value={stats.meanScore.toFixed(1)} />
          <StatCard icon={<Trophy className="w-5 h-5 text-pink-400" />} label="Favorites" value={String(stats.favorites)} />
        </div>

        <div className="mt-10 grid lg:grid-cols-2 gap-8">
          {/* Score Distribution */}
          <div className="p-6 rounded-2xl bg-card/50 border border-border/50">
            <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-violet-400" />
              Score Distribution
            </h3>
            <div className="space-y-2">
              {stats.scoreDist.map((count, i) => {
                const max = Math.max(...stats.scoreDist, 1)
                return (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs w-4 text-muted-foreground">{i + 1}</span>
                    <div className="flex-1 h-6 rounded-md bg-white/5 overflow-hidden relative">
                      <motion.div
                        initial={{ width: 0 }}
                        whileInView={{ width: `${(count / max) * 100}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: i * 0.05 }}
                        className={cn(
                          "h-full rounded-md",
                          i + 1 >= 8 ? "bg-gradient-to-r from-green-500/60 to-green-400/40" :
                          i + 1 >= 5 ? "bg-gradient-to-r from-yellow-500/60 to-yellow-400/40" :
                          "bg-gradient-to-r from-red-500/60 to-red-400/40"
                        )}
                      />
                    </div>
                    <span className="text-xs w-6 text-right text-muted-foreground">{count}</span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Status Breakdown */}
          <div className="p-6 rounded-2xl bg-card/50 border border-border/50">
            <h3 className="text-lg font-bold mb-6">Status Breakdown</h3>
            <div className="space-y-4">
              <StatusBar label="Watching" value={stats.watching} total={stats.totalAnime} color="bg-green-500" />
              <StatusBar label="Completed" value={stats.completed} total={stats.totalAnime} color="bg-blue-500" />
              <StatusBar label="On Hold" value={stats.onHold} total={stats.totalAnime} color="bg-yellow-500" />
              <StatusBar label="Dropped" value={stats.dropped} total={stats.totalAnime} color="bg-red-500" />
              <StatusBar label="Plan to Watch" value={stats.planToWatch} total={stats.totalAnime} color="bg-purple-500" />
            </div>
          </div>
        </div>

        {/* Top Genres */}
        <div className="mt-10 p-6 rounded-2xl bg-card/50 border border-border/50">
          <h3 className="text-lg font-bold mb-4">Favorite Genres</h3>
          <div className="flex flex-wrap gap-3">
            {stats.topGenres.map(([genre, count]) => (
              <div key={genre} className="px-4 py-2 rounded-xl bg-white/5 border border-white/10">
                <span className="text-sm font-medium">{genre}</span>
                <span className="text-xs text-muted-foreground ml-2">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Achievements */}
        <div className="mt-10">
          <h3 className="text-lg font-bold mb-4">Achievements</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {achievements.map((ach, i) => (
              <motion.div
                key={ach.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className={cn(
                  "p-4 rounded-xl border text-center transition-all",
                  ach.unlocked
                    ? "bg-violet-500/10 border-violet-500/30"
                    : "bg-white/5 border-white/5 opacity-50"
                )}
              >
                <div className={cn("w-10 h-10 mx-auto rounded-full flex items-center justify-center mb-2", ach.unlocked ? "bg-violet-500/20 text-violet-400" : "bg-white/5 text-muted-foreground")}>
                  <Trophy className="w-5 h-5" />
                </div>
                <p className="text-xs font-medium">{ach.name}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{ach.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>
    </section>
  )
}

function StatCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="p-4 rounded-xl bg-card/50 border border-border/50">
      <div className="flex items-center gap-2 mb-2">{icon}</div>
      <p className="text-2xl font-bold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  )
}

function StatusBar({ label, value, total, color }: { label: string; value: number; total: number; color: string }) {
  const pct = total > 0 ? (value / total) * 100 : 0
  return (
    <div>
      <div className="flex items-center justify-between text-sm mb-1">
        <span className="text-muted-foreground">{label}</span>
        <span className="font-medium">{value}</span>
      </div>
      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          whileInView={{ width: `${pct}%` }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className={cn("h-full rounded-full", color)}
        />
      </div>
    </div>
  )
}
