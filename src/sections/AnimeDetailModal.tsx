import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from "framer-motion"
import { X, Star, Heart, Share2, Copy, ChevronDown, ChevronUp, Play, Check, Plus } from "lucide-react"
import { animeList } from "@/data/animeData"
import { useAnimeStore } from "@/hooks/useAnimeStore"
import { useNavigate } from "@/App"
import { cn, formatNumber } from "@/lib/utils"

const AVATAR_COLORS = [
  "bg-red-500", "bg-orange-500", "bg-amber-500", "bg-green-500",
  "bg-emerald-500", "bg-teal-500", "bg-cyan-500", "bg-sky-500",
  "bg-blue-500", "bg-indigo-500", "bg-violet-500", "bg-purple-500",
  "bg-fuchsia-500", "bg-pink-500", "bg-rose-500",
]

function colorFromString(str: string) {
  let hash = 0
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash)
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length]
}

function initials(name: string) {
  return name.split(" ").slice(0, 2).map((w) => w[0]).join("").toUpperCase()
}

interface AnimeDetailModalProps {
  animeId: number
  onClose: () => void
}

export function AnimeDetailModal({ animeId, onClose }: AnimeDetailModalProps) {
  const anime = animeList.find((a) => a.id === animeId)
  const { addToList, updateProgress, updateScore, toggleFavorite, isInList, getUserAnime } = useAnimeStore()
  const { navigate } = useNavigate()
  const [synopsisExpanded, setSynopsisExpanded] = useState(false)
  const [copied, setCopied] = useState(false)
  const modalRef = useRef<HTMLDivElement>(null)

  const userEntry = getUserAnime(animeId)
  const inList = isInList(animeId)

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", handleEsc)
    document.body.style.overflow = "hidden"
    return () => {
      window.removeEventListener("keydown", handleEsc)
      document.body.style.overflow = ""
    }
  }, [onClose])

  if (!anime) return null

  const totalEps = anime.episodes || 12
  const progress = userEntry?.episodesWatched || 0

  const handleCopy = () => {
    navigator.clipboard.writeText(anime.title)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 })
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 })
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["5deg", "-5deg"])
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-5deg", "5deg"])

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const width = rect.width
    const height = rect.height
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    x.set(mouseX / width - 0.5)
    y.set(mouseY / height - 0.5)
  }

  const relatedAnime = animeList.filter((a) => a.id !== anime.id && a.genres.some((g) => anime.genres.includes(g))).slice(0, 8)

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <div className="absolute inset-0 bg-black/80 backdrop-blur-xl" />
        <motion.div
          ref={modalRef}
          initial={{ opacity: 0, scale: 0.9, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.9, y: 50 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full max-w-6xl max-h-[90vh] overflow-y-auto rounded-3xl bg-slate-900/95 border border-white/10 shadow-2xl scrollbar-hide"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Banner */}
          <div className="relative h-64 sm:h-80 overflow-hidden">
            <img src={anime.banner} alt={anime.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/50 to-transparent" />
            <button
              onClick={onClose}
              className="absolute top-4 right-4 p-2 rounded-full bg-black/40 backdrop-blur-md text-white hover:bg-white/20 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-6 sm:px-10 -mt-32 relative z-10">
            <div className="flex flex-col lg:flex-row gap-8">
              {/* Left: Poster with parallax */}
              <div className="lg:w-72 flex-shrink-0">
                <motion.div
                  onMouseMove={handleMouseMove}
                  onMouseLeave={() => { x.set(0); y.set(0) }}
                  style={{ rotateX, rotateY, transformStyle: "preserve-3d", perspective: 1000 }}
                  className="relative"
                >
                  <div className="absolute -inset-2 bg-gradient-to-r from-violet-500/30 to-pink-500/30 rounded-2xl blur-xl opacity-50" />
                  <img
                    src={anime.image}
                    alt={anime.title}
                    className="relative w-full aspect-[3/4] object-cover rounded-2xl shadow-2xl border border-white/10"
                  />
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-xs font-bold text-yellow-400 flex items-center gap-1">
                    <Star className="w-3 h-3 fill-yellow-400" />
                    {anime.score}
                  </div>
                </motion.div>

                {/* User actions */}
                <div className="mt-6 space-y-3">
                  {inList ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-muted-foreground">Progress</span>
                        <span className="text-sm font-medium">{progress}/{totalEps}</span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <motion.div
                          className="h-full bg-gradient-to-r from-violet-500 to-pink-500"
                          initial={{ width: 0 }}
                          animate={{ width: `${(progress / totalEps) * 100}%` }}
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateProgress(animeId, Math.max(0, progress - 1))}
                          className="flex-1 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-sm transition-colors"
                        >
                          -1 Ep
                        </button>
                        <button
                          onClick={() => updateProgress(animeId, Math.min(totalEps, progress + 1))}
                          className="flex-1 py-2 rounded-lg bg-violet-500/20 hover:bg-violet-500/30 text-violet-300 text-sm transition-colors"
                        >
                          +1 Ep
                        </button>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                        <span className="text-sm text-muted-foreground">Your Score</span>
                        <div className="flex items-center gap-1">
                          <button onClick={() => updateScore(animeId, Math.max(0, (userEntry?.score || 0) - 0.5))} className="p-1 hover:bg-white/10 rounded">
                            <ChevronDown className="w-4 h-4" />
                          </button>
                          <span className="text-lg font-bold w-10 text-center">{userEntry?.score || "-"}</span>
                          <button onClick={() => updateScore(animeId, Math.min(10, (userEntry?.score || 0) + 0.5))} className="p-1 hover:bg-white/10 rounded">
                            <ChevronUp className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      onClick={() => addToList(animeId, "plan_to_watch")}
                      className="w-full py-3 rounded-xl bg-gradient-to-r from-violet-600 to-pink-500 text-white font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add to List
                    </button>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleFavorite(animeId)}
                      className={cn(
                        "flex-1 py-2.5 rounded-xl border text-sm font-medium transition-all flex items-center justify-center gap-2",
                        userEntry?.isFavorite
                          ? "border-pink-500/50 bg-pink-500/10 text-pink-400"
                          : "border-white/10 hover:bg-white/5"
                      )}
                    >
                      <Heart className={cn("w-4 h-4", userEntry?.isFavorite && "fill-pink-400")} />
                      {userEntry?.isFavorite ? "Favorited" : "Favorite"}
                    </button>
                    <button className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-sm font-medium transition-all flex items-center justify-center gap-2">
                      <Share2 className="w-4 h-4" />
                      Share
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Info */}
              <div className="flex-1 min-w-0 pb-10">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h1 className="text-3xl sm:text-4xl font-bold">{anime.title}</h1>
                    <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                      <span className="text-sm">{anime.titleJapanese}</span>
                      <button onClick={handleCopy} className="p-1 hover:bg-white/10 rounded transition-colors">
                        {copied ? <Check className="w-3.5 h-3.5 text-green-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-4">
                  {anime.genres.map((g) => (
                    <span key={g} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs">
                      {g}
                    </span>
                  ))}
                </div>

                <div className="mt-6">
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">Synopsis</h3>
                  <p className={cn("text-sm leading-relaxed text-slate-300", !synopsisExpanded && "line-clamp-4")}>
                    {anime.synopsis}
                  </p>
                  <button
                    onClick={() => setSynopsisExpanded(!synopsisExpanded)}
                    className="mt-2 text-xs text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    {synopsisExpanded ? "Show Less" : "Read More"}
                  </button>
                </div>

                {/* Trailer placeholder */}
                <div className="mt-6 relative aspect-video rounded-xl overflow-hidden bg-black/40 border border-white/10 group cursor-pointer">
                  <img src={anime.banner} alt="trailer" className="w-full h-full object-cover opacity-60 group-hover:opacity-40 transition-opacity" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 text-white ml-1" />
                    </div>
                  </div>
                </div>

                {/* Stats grid */}
                <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <Stat label="Type" value={anime.type} />
                  <Stat label="Episodes" value={anime.episodes ? String(anime.episodes) : "?"} />
                  <Stat label="Status" value={anime.status} />
                  <Stat label="Studio" value={anime.studio || "?"} />
                  <Stat label="Aired" value={anime.aired.split(" to")[0]} />
                  <Stat label="Duration" value={anime.duration || "?"} />
                  <Stat label="Rating" value={anime.rating || "?"} />
                  <Stat label="Popularity" value={`#${anime.popularity}`} />
                </div>

                {/* Characters */}
                <div className="mt-8">
                  <h3 className="text-lg font-bold mb-4">Characters</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {anime.characters.map((char) => (
                      <div key={char.id} className="flex items-center gap-3 p-2 rounded-xl bg-white/5 hover:bg-white/10 transition-colors">
                        {char.image ? (
                          <img src={char.image} alt={char.name} className="w-12 h-12 rounded-full object-cover border border-white/10" loading="lazy" />
                        ) : (
                          <div className={cn("w-12 h-12 rounded-full flex items-center justify-center text-white text-xs font-bold border border-white/10", colorFromString(char.name))}>
                            {initials(char.name)}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium truncate">{char.name}</p>
                          <p className="text-xs text-muted-foreground">{char.va || "?"}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Related */}
                {relatedAnime.length > 0 && (
                  <div className="mt-8">
                    <h3 className="text-lg font-bold mb-4">Related Anime</h3>
                    <div className="flex gap-4 overflow-x-auto scrollbar-hide pb-2">
                      {relatedAnime.map((a) => (
                        <div
                          key={a.id}
                          onClick={() => navigate("detail", a.id)}
                          className="flex-shrink-0 w-32 cursor-pointer group"
                        >
                          <div className="relative overflow-hidden rounded-xl aspect-[3/4]">
                            <img src={a.image} alt={a.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" loading="lazy" />
                          </div>
                          <p className="text-xs mt-2 line-clamp-1 group-hover:text-violet-400 transition-colors">{a.title}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 rounded-xl bg-white/5 border border-white/5">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium mt-1 truncate">{value}</p>
    </div>
  )
}
