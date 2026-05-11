import { useRef, useState } from "react"
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion"
import { ChevronLeft, ChevronRight, Star, Plus, Heart, Check } from "lucide-react"
import { animeList } from "@/data/animeData"
import { useAnimeStore } from "@/hooks/useAnimeStore"
import { useNavigate } from "@/App"
import { cn } from "@/lib/utils"

const trending = animeList.slice(0, 12)

export function FeaturedCarousel() {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)

  const checkScroll = () => {
    const el = scrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 0)
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10)
  }

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current
    if (!el) return
    el.scrollBy({ left: direction === "left" ? -400 : 400, behavior: "smooth" })
    setTimeout(checkScroll, 300)
  }

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex items-center justify-between mb-10"
        >
          <div>
            <h2 className="text-3xl font-bold text-gradient">Trending Now</h2>
            <p className="text-muted-foreground mt-1">What's hot in the community this week</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              className="p-3 rounded-full border border-border bg-card hover:bg-white/5 disabled:opacity-30 transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              className="p-3 rounded-full border border-border bg-card hover:bg-white/5 disabled:opacity-30 transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>
      </div>

      <div
        ref={scrollRef}
        onScroll={checkScroll}
        className="flex gap-6 overflow-x-auto scrollbar-hide px-4 sm:px-6 lg:px-8 pb-4"
        style={{ scrollSnapType: "x mandatory" }}
      >
        {trending.map((anime, i) => (
          <CarouselCard key={anime.id} anime={anime} index={i} />
        ))}
      </div>
    </section>
  )
}

function CarouselCard({ anime, index }: { anime: typeof trending[0]; index: number }) {
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const mouseXSpring = useSpring(x, { stiffness: 300, damping: 30 })
  const mouseYSpring = useSpring(y, { stiffness: 300, damping: 30 })
  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["8deg", "-8deg"])
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-8deg", "8deg"])

  const { addToList, isInList, toggleFavorite, getUserAnime } = useAnimeStore()
  const { navigate } = useNavigate()
  const inList = isInList(anime.id)
  const userEntry = getUserAnime(anime.id)

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const width = rect.width
    const height = rect.height
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top
    const xPct = mouseX / width - 0.5
    const yPct = mouseY / height - 0.5
    x.set(xPct)
    y.set(yPct)
  }

  const handleMouseLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: index * 0.05 }}
      style={{ perspective: 1000, scrollSnapAlign: "start" }}
      className="flex-shrink-0"
    >
      <motion.div
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative w-64 cursor-pointer group"
        onClick={() => navigate("detail", anime.id)}
      >
        <div className="absolute -inset-1 bg-gradient-to-r from-violet-500/0 via-violet-500/0 to-pink-500/0 group-hover:from-violet-500/30 group-hover:via-violet-500/20 group-hover:to-pink-500/30 rounded-2xl blur-xl transition-all duration-500" />
        <div className="relative overflow-hidden rounded-2xl bg-card border border-border/50 shadow-xl">
          <div className="relative aspect-[3/4] overflow-hidden">
            <img
              src={anime.image}
              alt={anime.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />

            <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md">
              <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
              <span className="text-xs font-bold text-white">{anime.score}</span>
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation()
                if (inList) toggleFavorite(anime.id)
                else addToList(anime.id, "plan_to_watch")
              }}
              className={cn(
                "absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all",
                inList ? "bg-pink-500/80 text-white" : "bg-black/40 text-white hover:bg-violet-500/80"
              )}
            >
              {inList ? (
                <Heart className={cn("w-4 h-4", userEntry?.isFavorite && "fill-white")} />
              ) : (
                <Plus className="w-4 h-4" />
              )}
            </button>

            <div className="absolute bottom-0 left-0 right-0 p-4 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
              <h3 className="text-base font-bold text-white line-clamp-1">{anime.title}</h3>
              <div className="flex items-center gap-2 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                <span className="text-xs text-white/70">{anime.studio}</span>
                <span className="text-xs text-white/40">•</span>
                <span className="text-xs text-white/70">{anime.episodes || "?"} eps</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-2">
                {anime.genres.slice(0, 2).map((g) => (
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
