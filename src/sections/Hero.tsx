import { useState, useEffect, useRef, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Search, Play, Plus, Info, ChevronLeft, ChevronRight, Star, Volume2, VolumeX } from "lucide-react"
import { animeList } from "@/data/animeData"
import { useAnimeStore } from "@/hooks/useAnimeStore"
import { useNavigate } from "@/App"

const FEATURED = [1, 2, 3, 4, 5] // ids of hero banner anime

export function Hero() {
  const [idx, setIdx] = useState(0)
  const [muted, setMuted] = useState(true)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const { addToList } = useAnimeStore()
  const { navigate } = useNavigate()

  const heroAnime = animeList.find((a) => a.id === FEATURED[idx])!

  // auto-rotate banner every 8 seconds
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setIdx((i) => (i + 1) % FEATURED.length)
    }, 8000)
    return () => { if (timerRef.current) clearInterval(timerRef.current) }
  }, [])

  const goTo = useCallback((i: number) => {
    setIdx(i)
    if (timerRef.current) {
      clearInterval(timerRef.current)
      timerRef.current = setInterval(() => {
        setIdx((prev) => (prev + 1) % FEATURED.length)
      }, 8000)
    }
  }, [])

  const filtered = searchQuery.trim()
    ? animeList
        .filter((a) => a.title.toLowerCase().includes(searchQuery.toLowerCase()))
        .slice(0, 6)
    : []

  return (
    <div className="relative">
      {/* giant hero banner — netflix style */}
      <section className="relative h-[85vh] w-full overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={heroAnime.id}
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-0"
          >
            <img
              src={heroAnime.banner}
              alt={heroAnime.title}
              className="w-full h-full object-cover object-top"
            />
            {/* gritty gradient overlay — hand-tuned, not AI-perfect */}
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/40 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0a0612] via-transparent to-black/30" />
          </motion.div>
        </AnimatePresence>

        {/* top-right mute toggle (just for vibes) */}
        <button
          onClick={() => setMuted(!muted)}
          className="absolute top-24 right-6 z-20 p-2 rounded-full bg-black/30 backdrop-blur-sm border border-white/10 text-white/70 hover:text-white transition-colors"
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        {/* hero info */}
        <div className="absolute bottom-0 left-0 right-0 z-10 pb-24 pt-48 px-6 sm:px-12 lg:px-16">
          <AnimatePresence mode="wait">
            <motion.div
              key={heroAnime.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="max-w-2xl"
            >
              {/* little "trending" badge */}
              <div className="flex items-center gap-2 mb-4">
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-red-600 text-white uppercase tracking-wider">
                  Top 10
                </span>
                <span className="text-sm text-white/60">
                  #{heroAnime.rank} in Anime Today
                </span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black text-white leading-[0.95] tracking-tight drop-shadow-lg">
                {heroAnime.title}
              </h1>

              <div className="flex items-center gap-4 mt-4 text-sm text-white/70">
                <span className="flex items-center gap-1 text-yellow-400 font-semibold">
                  <Star className="w-4 h-4 fill-yellow-400" />
                  {heroAnime.score}
                </span>
                <span>{heroAnime.year}</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] border border-white/20 text-white/50 uppercase">
                  {heroAnime.rating || "PG-13"}
                </span>
                <span>{heroAnime.episodes || "?"} Episodes</span>
              </div>

              <p className="mt-4 text-base text-white/80 leading-relaxed line-clamp-3 max-w-lg drop-shadow-md">
                {heroAnime.synopsis}
              </p>

              <div className="flex items-center gap-3 mt-8">
                <button
                  onClick={() => navigate("detail", heroAnime.id)}
                  className="flex items-center gap-2 px-8 py-3 rounded-lg bg-white text-black font-bold hover:bg-white/90 transition-colors"
                >
                  <Play className="w-5 h-5 fill-black" />
                  Watch Info
                </button>
                <button
                  onClick={() => addToList(heroAnime.id, "plan_to_watch")}
                  className="flex items-center gap-2 px-6 py-3 rounded-lg bg-white/10 backdrop-blur-md text-white font-semibold border border-white/20 hover:bg-white/20 transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  My List
                </button>
                <button
                  onClick={() => navigate("detail", heroAnime.id)}
                  className="p-3 rounded-full bg-white/10 backdrop-blur-md text-white border border-white/20 hover:bg-white/20 transition-colors"
                >
                  <Info className="w-5 h-5" />
                </button>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* carousel dots */}
          <div className="flex items-center gap-2 mt-10">
            {FEATURED.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className="group relative h-1 rounded-full overflow-hidden transition-all duration-500"
                style={{ width: i === idx ? 32 : 12 }}
              >
                <div className="absolute inset-0 bg-white/20" />
                {i === idx && (
                  <motion.div
                    layoutId="heroDot"
                    className="absolute inset-0 bg-white"
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* side arrows */}
        <button
          onClick={() => goTo((idx - 1 + FEATURED.length) % FEATURED.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/20 backdrop-blur-sm text-white/60 hover:text-white hover:bg-black/40 transition-all opacity-0 hover:opacity-100 group-hover:opacity-100"
          style={{ opacity: 0 }}
          onMouseEnter={(e) => (e.currentTarget.style.opacity = "1")}
        >
          <ChevronLeft className="w-6 h-6" />
        </button>
        <button
          onClick={() => goTo((idx + 1) % FEATURED.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 z-20 p-3 rounded-full bg-black/20 backdrop-blur-sm text-white/60 hover:text-white hover:bg-black/40 transition-all"
        >
          <ChevronRight className="w-6 h-6" />
        </button>
      </section>

      {/* search bar floating below hero */}
      <div className="relative z-20 -mt-8 px-6 sm:px-12 lg:px-16 mb-6">
        <div className="max-w-xl">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40 group-focus-within:text-violet-400 transition-colors" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setSearchOpen(true)
              }}
              onFocus={() => setSearchOpen(true)}
              placeholder="Find your next obsession..."
              className="w-full h-14 pl-12 pr-4 rounded-2xl bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-violet-500/40 focus:bg-white/10 backdrop-blur-xl transition-all"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-white/20 font-mono hidden sm:block">
              press /
            </span>
          </div>

          <AnimatePresence>
            {searchOpen && searchQuery.trim() && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="mt-2 rounded-2xl bg-[#0f0a1a]/95 border border-white/10 backdrop-blur-2xl overflow-hidden shadow-2xl"
              >
                {filtered.length > 0 ? (
                  <div className="p-2">
                    {filtered.map((anime) => (
                      <button
                        key={anime.id}
                        onClick={() => {
                          setSearchQuery("")
                          setSearchOpen(false)
                          navigate("detail", anime.id)
                        }}
                        className="w-full flex items-center gap-3 p-2.5 rounded-xl hover:bg-white/5 transition-colors text-left"
                      >
                        <img
                          src={anime.image}
                          alt={anime.title}
                          className="w-10 h-14 object-cover rounded-lg"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-white truncate">{anime.title}</p>
                          <p className="text-xs text-white/40">
                            {anime.type} • {anime.score} • {anime.genres.slice(0, 2).join(", ")}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center text-white/40 text-sm">
                    no matches found — try "Titan" or "Demon"
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
