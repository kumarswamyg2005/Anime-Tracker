import { useState, useMemo } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Swords, X, Star, Trophy, Users, Calendar, Film, Search } from "lucide-react"
import { animeList } from "@/data/animeData"
import { useAnimeStore } from "@/hooks/useAnimeStore"
import { cn } from "@/lib/utils"

export function CompareTool() {
  const { state, dispatch } = useAnimeStore()
  const [search1, setSearch1] = useState("")
  const [search2, setSearch2] = useState("")
  const [showSearch1, setShowSearch1] = useState(false)
  const [showSearch2, setShowSearch2] = useState(false)

  const id1 = state.compareList[0]
  const id2 = state.compareList[1]
  const anime1 = animeList.find((a) => a.id === id1)
  const anime2 = animeList.find((a) => a.id === id2)

  const filtered1 = useMemo(() => {
    if (!search1.trim()) return []
    return animeList.filter((a) => a.title.toLowerCase().includes(search1.toLowerCase())).slice(0, 5)
  }, [search1])

  const filtered2 = useMemo(() => {
    if (!search2.trim()) return []
    return animeList.filter((a) => a.title.toLowerCase().includes(search2.toLowerCase())).slice(0, 5)
  }, [search2])

  const select1 = (id: number) => {
    dispatch({ type: "TOGGLE_COMPARE", payload: id })
    if (state.compareList.length >= 2) dispatch({ type: "CLEAR_COMPARE" })
    if (!state.compareList.includes(id)) dispatch({ type: "TOGGLE_COMPARE", payload: id })
    setSearch1("")
    setShowSearch1(false)
  }

  const select2 = (id: number) => {
    dispatch({ type: "TOGGLE_COMPARE", payload: id })
    setSearch2("")
    setShowSearch2(false)
  }

  const winner = useMemo(() => {
    if (!anime1 || !anime2) return null
    let s1 = 0, s2 = 0
    if (anime1.score > anime2.score) s1++
    else if (anime2.score > anime1.score) s2++
    if (anime1.members > anime2.members) s1++
    else if (anime2.members > anime1.members) s2++
    const sharedGenres = anime1.genres.filter((g) => anime2.genres.includes(g)).length
    if (sharedGenres > 0) {
      if (anime1.genres.length < anime2.genres.length) s1++
      else s2++
    }
    if (s1 > s2) return anime1
    if (s2 > s1) return anime2
    return null
  }, [anime1, anime2])

  const sharedGenres = useMemo(() => {
    if (!anime1 || !anime2) return []
    return anime1.genres.filter((g) => anime2.genres.includes(g))
  }, [anime1, anime2])

  return (
    <section className="py-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-12">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-400 text-sm mb-4">
          <Swords className="w-4 h-4" />
          Anime vs Anime
        </div>
        <h2 className="text-3xl font-bold text-gradient">Compare & Conquer</h2>
        <p className="text-muted-foreground mt-2">Select two anime and let the battle begin</p>
      </motion.div>

      <div className="grid md:grid-cols-2 gap-8">
        {/* Selector 1 */}
        <div className="relative">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search1}
              onChange={(e) => { setSearch1(e.target.value); setShowSearch1(true) }}
              onFocus={() => setShowSearch1(true)}
              placeholder={anime1 ? "Change anime..." : "Search anime..."}
              className="w-full h-12 pl-11 pr-4 rounded-xl bg-white/5 border border-border text-sm focus:outline-none focus:border-violet-500/50"
            />
          </div>
          <AnimatePresence>
            {showSearch1 && search1.trim() && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="absolute top-full left-0 right-0 mt-2 rounded-xl bg-slate-900 border border-white/10 overflow-hidden z-20 shadow-2xl"
              >
                {filtered1.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => select1(a.id)}
                    className="w-full flex items-center gap-3 p-2 hover:bg-white/5 transition-colors text-left"
                  >
                    <img src={a.image} alt={a.title} className="w-10 h-14 object-cover rounded-lg" />
                    <div>
                      <p className="text-sm font-medium">{a.title}</p>
                      <p className="text-xs text-muted-foreground">{a.score} • {a.type}</p>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {anime1 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 rounded-2xl overflow-hidden bg-card border border-border/50"
            >
              <div className="relative aspect-[16/9]">
                <img src={anime1.banner} alt={anime1.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-xl font-bold text-white">{anime1.title}</h3>
                </div>
                {winner?.id === anime1.id && (
                  <motion.div
                    initial={{ scale: 0, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="absolute top-4 right-4 p-2 rounded-full bg-yellow-500 text-black"
                  >
                    <Trophy className="w-5 h-5" />
                  </motion.div>
                )}
              </div>
              <div className="p-4 space-y-3">
                <CompareStat icon={<Star className="w-4 h-4 text-yellow-400" />} label="Score" value={anime1.score} compare={anime2?.score} higherIsBetter />
                <CompareStat icon={<Users className="w-4 h-4 text-blue-400" />} label="Members" value={anime1.members} compare={anime2?.members} higherIsBetter />
                <CompareStat icon={<Film className="w-4 h-4 text-green-400" />} label="Episodes" value={anime1.episodes || 0} compare={anime2?.episodes || 0} higherIsBetter />
                <CompareStat icon={<Calendar className="w-4 h-4 text-purple-400" />} label="Year" value={anime1.year} compare={anime2?.year} />
              </div>
            </motion.div>
          )}
        </div>

        {/* Selector 2 */}
        <div className="relative">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              type="text"
              value={search2}
              onChange={(e) => { setSearch2(e.target.value); setShowSearch2(true) }}
              onFocus={() => setShowSearch2(true)}
              placeholder={anime2 ? "Change anime..." : "Search anime..."}
              className="w-full h-12 pl-11 pr-4 rounded-xl bg-white/5 border border-border text-sm focus:outline-none focus:border-violet-500/50"
            />
          </div>
          <AnimatePresence>
            {showSearch2 && search2.trim() && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="absolute top-full left-0 right-0 mt-2 rounded-xl bg-slate-900 border border-white/10 overflow-hidden z-20 shadow-2xl"
              >
                {filtered2.map((a) => (
                  <button
                    key={a.id}
                    onClick={() => select2(a.id)}
                    className="w-full flex items-center gap-3 p-2 hover:bg-white/5 transition-colors text-left"
                  >
                    <img src={a.image} alt={a.title} className="w-10 h-14 object-cover rounded-lg" />
                    <div>
                      <p className="text-sm font-medium">{a.title}</p>
                      <p className="text-xs text-muted-foreground">{a.score} • {a.type}</p>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {anime2 && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="mt-4 rounded-2xl overflow-hidden bg-card border border-border/50"
            >
              <div className="relative aspect-[16/9]">
                <img src={anime2.banner} alt={anime2.title} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <h3 className="text-xl font-bold text-white">{anime2.title}</h3>
                </div>
                {winner?.id === anime2.id && (
                  <motion.div
                    initial={{ scale: 0, rotate: 20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    className="absolute top-4 right-4 p-2 rounded-full bg-yellow-500 text-black"
                  >
                    <Trophy className="w-5 h-5" />
                  </motion.div>
                )}
              </div>
              <div className="p-4 space-y-3">
                <CompareStat icon={<Star className="w-4 h-4 text-yellow-400" />} label="Score" value={anime2.score} compare={anime1?.score} higherIsBetter />
                <CompareStat icon={<Users className="w-4 h-4 text-blue-400" />} label="Members" value={anime2.members} compare={anime1?.members} higherIsBetter />
                <CompareStat icon={<Film className="w-4 h-4 text-green-400" />} label="Episodes" value={anime2.episodes || 0} compare={anime1?.episodes || 0} higherIsBetter />
                <CompareStat icon={<Calendar className="w-4 h-4 text-purple-400" />} label="Year" value={anime2.year} compare={anime1?.year} />
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* VS Badge */}
      {anime1 && anime2 && (
        <motion.div
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex justify-center -my-6 relative z-10"
        >
          <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg shadow-xl shadow-violet-500/30">
            VS
          </div>
        </motion.div>
      )}

      {/* Genre overlap */}
      {anime1 && anime2 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-10 p-6 rounded-2xl bg-card/50 border border-border/50"
        >
          <h3 className="text-lg font-bold mb-4">Genre Overlap</h3>
          <div className="flex flex-wrap gap-2">
            {sharedGenres.length > 0 ? (
              sharedGenres.map((g) => (
                <span key={g} className="px-3 py-1.5 rounded-lg bg-violet-500/15 text-violet-400 text-sm">
                  {g}
                </span>
              ))
            ) : (
              <p className="text-sm text-muted-foreground">No shared genres</p>
            )}
          </div>
          <div className="mt-4 text-sm text-muted-foreground">
            Shared genres: {sharedGenres.length} / {Math.max(anime1.genres.length, anime2.genres.length)}
          </div>
        </motion.div>
      )}
    </section>
  )
}

function CompareStat({ icon, label, value, compare, higherIsBetter }: { icon: React.ReactNode; label: string; value: number; compare?: number; higherIsBetter?: boolean }) {
  const isWinning = compare !== undefined && (higherIsBetter ? value > compare : value < compare)
  const isLosing = compare !== undefined && (higherIsBetter ? value < compare : value > compare)

  const displayValue = label === "Members" && value > 1000 ? `${(value / 1000).toFixed(0)}K` : 
                       label === "Year" ? String(value) : 
                       typeof value === "number" && value > 1000 ? `${(value / 1000).toFixed(0)}K` : String(value)

  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        {icon}
        {label}
      </div>
      <span className={cn("text-sm font-medium", isWinning && "text-green-400", isLosing && "text-red-400")}>
        {displayValue}
        {isWinning && " ↑"}
        {isLosing && " ↓"}
      </span>
    </div>
  )
}
