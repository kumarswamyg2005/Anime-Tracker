import { createContext, useContext, useState, useCallback, useEffect, useRef, type ReactNode } from "react"
import { AnimatePresence, motion } from "framer-motion"
import { ThemeProvider } from "@/hooks/useTheme"
import { AnimeStoreProvider } from "@/hooks/useAnimeStore"
import { Navigation } from "@/components/Navigation"
import { NetflixRow } from "@/components/NetflixRow"
import { Hero } from "@/sections/Hero"
import { Dashboard } from "@/sections/Dashboard"
import { Discovery } from "@/sections/Discovery"
import { AnimeDetailModal } from "@/sections/AnimeDetailModal"
import { CompareTool } from "@/sections/CompareTool"
import { Profile } from "@/sections/Profile"
import { Community } from "@/sections/Community"
import { animeList } from "@/data/animeData"

type Page = "home" | "dashboard" | "discovery" | "community" | "profile" | "compare" | "manga"

interface NavigationContextType {
  page: Page
  detailId: number | null
  navigate: (page: Page | "detail", detailId?: number) => void
}

const NavigationContext = createContext<NavigationContextType>({
  page: "home",
  detailId: null,
  navigate: () => {},
})

export function useNavigate() {
  return useContext(NavigationContext)
}

// ─── easter egg: konami code listener (because why not) ───
function useKonamiCode() {
  const [activated, setActivated] = useState(false)
  const sequence = useRef<string[]>([])
  const CODE = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"]

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      sequence.current.push(e.key)
      sequence.current = sequence.current.slice(-10)
      if (sequence.current.join(",") === CODE.join(",")) {
        setActivated(true)
        setTimeout(() => setActivated(false), 5000)
      }
    }
    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [])

  return activated
}

function AppContent() {
  const [page, setPage] = useState<Page>("home")
  const [detailId, setDetailId] = useState<number | null>(null)
  const [scrollY, setScrollY] = useState(0)
  const konami = useKonamiCode()

  const navigate = useCallback((newPage: Page | "detail", id?: number) => {
    if (newPage === "detail" && id) {
      setDetailId(id)
      setScrollY(window.scrollY)
      document.body.style.overflow = "hidden"
    } else {
      setPage(newPage as Page)
      setDetailId(null)
      document.body.style.overflow = ""
      window.scrollTo({ top: 0, behavior: "smooth" })
    }
  }, [])

  const closeDetail = useCallback(() => {
    setDetailId(null)
    document.body.style.overflow = ""
    setTimeout(() => window.scrollTo({ top: scrollY, behavior: "auto" }), 0)
  }, [scrollY])

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "/" && !e.metaKey && !e.ctrlKey) {
        e.preventDefault()
        const searchInput = document.querySelector('input[type="text"]') as HTMLInputElement
        searchInput?.focus()
      }
      if (e.key === "Escape") {
        if (detailId) closeDetail()
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [detailId, closeDetail])

  // data for rows — curated by someone who actually watches anime
  const trendingNow = [...animeList].sort((a, b) => b.members - a.members).slice(0, 12)
  const topRated = [...animeList].sort((a, b) => b.score - a.score).slice(0, 12)
  const recentReleases = [...animeList].filter((a) => a.year >= 2022).slice(0, 12)
  const actionHits = animeList.filter((a) => a.genres.includes("Action")).slice(0, 12)
  const classics = animeList.filter((a) => a.year <= 2010 && a.score >= 8.5).slice(0, 12)
  const movies = animeList.filter((a) => a.type === "Movie").slice(0, 12)

  return (
    <NavigationContext.Provider value={{ page, detailId, navigate }}>
      <div className="min-h-screen">
        {/* konami easter egg overlay */}
        <AnimatePresence>
          {konami && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
            >
              <div className="text-6xl font-black text-violet-400 animate-bounce drop-shadow-[0_0_30px_rgba(139,92,246,0.5)]">
                ✨ ANIME IS REAL ✨
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <Navigation />

        <main className="pt-20">
          <AnimatePresence mode="wait">
            {page === "home" && (
              <motion.div
                key="home"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Hero />
                <NetflixRow title="Trending Now" animeList={trendingNow} index={0} />
                <NetflixRow title="Top Rated" animeList={topRated} index={1} />
                <NetflixRow title="Recent Releases" animeList={recentReleases} index={2} />
                <NetflixRow title="Action & Adventure" animeList={actionHits} index={3} />
                <NetflixRow title="Timeless Classics" animeList={classics} index={4} />
                <NetflixRow title="Movies" animeList={movies} index={5} />
              </motion.div>
            )}
            {page === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Dashboard />
              </motion.div>
            )}
            {page === "discovery" && (
              <motion.div
                key="discovery"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Discovery />
              </motion.div>
            )}
            {page === "community" && (
              <motion.div
                key="community"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Community />
              </motion.div>
            )}
            {page === "profile" && (
              <motion.div
                key="profile"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <Profile />
              </motion.div>
            )}
            {page === "compare" && (
              <motion.div
                key="compare"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <CompareTool />
              </motion.div>
            )}
            {page === "manga" && (
              <motion.div
                key="manga"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
              >
                <MangaSection />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <AnimatePresence>
          {detailId && <AnimeDetailModal animeId={detailId} onClose={closeDetail} />}
        </AnimatePresence>

        <Footer />
      </div>
    </NavigationContext.Provider>
  )
}

function MangaSection() {
  const manga = animeList.filter((a) => a.type === "Manga" || a.source === "Manga").slice(0, 12)
  return (
    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
        <h2 className="text-3xl font-bold text-gradient mb-2">Manga Collection</h2>
        <p className="text-muted-foreground mb-8">Track your reading progress</p>
      </motion.div>
      <NetflixRow title="Manga" animeList={manga} />
    </section>
  )
}

function Footer() {
  const { navigate } = useNavigate()
  return (
    <footer className="border-t border-white/5 mt-16 bg-[#0a0612]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center">
                <span className="text-white font-bold text-sm">A</span>
              </div>
              <span className="text-lg font-bold text-gradient">AniVault</span>
            </div>
            <p className="text-sm text-white/40">
              Built by someone who cares way too much about anime.
              <br />
              <span className="text-xs">(up arrow x2, down arrow x2, left, right, left, right, b, a)</span>
            </p>
          </div>
          <div>
            <h4 className="font-medium mb-3 text-white/60">Navigate</h4>
            <div className="space-y-2">
              <button onClick={() => navigate("home")} className="block text-sm text-white/30 hover:text-white transition-colors">Home</button>
              <button onClick={() => navigate("dashboard")} className="block text-sm text-white/30 hover:text-white transition-colors">Library</button>
              <button onClick={() => navigate("discovery")} className="block text-sm text-white/30 hover:text-white transition-colors">Discover</button>
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-3 text-white/60">Social</h4>
            <div className="space-y-2">
              <button onClick={() => navigate("community")} className="block text-sm text-white/30 hover:text-white transition-colors">Activity Feed</button>
              <button onClick={() => navigate("profile")} className="block text-sm text-white/30 hover:text-white transition-colors">Profile</button>
              <button onClick={() => navigate("compare")} className="block text-sm text-white/30 hover:text-white transition-colors">Compare</button>
            </div>
          </div>
          <div>
            <h4 className="font-medium mb-3 text-white/60">Data</h4>
            <p className="text-sm text-white/30">
              Images from MyAnimeList. This is a fan-made demo.
              No AI was harmed in the making of this footer text.
            </p>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-white/5 text-center text-sm text-white/20">
          © 2024 AniVault. Not affiliated with MAL, AniList, or any studio. Just a labor of love.
        </div>
      </div>
    </footer>
  )
}

function App() {
  return (
    <ThemeProvider>
      <AnimeStoreProvider>
        <AppContent />
      </AnimeStoreProvider>
    </ThemeProvider>
  )
}

export default App
