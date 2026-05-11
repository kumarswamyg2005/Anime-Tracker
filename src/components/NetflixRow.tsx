import { useRef, useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Plus, Heart } from "lucide-react"
import type { Anime } from "@/data/animeData"
import { useAnimeStore } from "@/hooks/useAnimeStore"
import { useNavigate } from "@/App"
import { cn } from "@/lib/utils"

interface NetflixRowProps {
  title: string
  animeList: Anime[]
  index?: number
}

export function NetflixRow({ title, animeList: list, index = 0 }: NetflixRowProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(true)
  const { addToList, isInList, toggleFavorite, getUserAnime } = useAnimeStore()
  const { navigate } = useNavigate()

  const checkScroll = () => {
    const el = scrollRef.current
    if (!el) return
    setCanScrollLeft(el.scrollLeft > 10)
    setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 10)
  }

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current
    if (!el) return
    const cardWidth = el.firstElementChild?.getBoundingClientRect().width || 240
    el.scrollBy({ left: direction === "left" ? -cardWidth * 3 : cardWidth * 3, behavior: "smooth" })
    setTimeout(checkScroll, 400)
  }

  if (list.length === 0) return null

  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="py-4 group/row"
      onMouseEnter={checkScroll}
    >
      <div className="px-6 sm:px-12 lg:px-16 mb-3 flex items-center gap-3">
        <h2 className="text-xl sm:text-2xl font-bold text-white/90 hover:text-white transition-colors cursor-pointer flex items-center gap-2">
          {title}
          <ChevronRight className="w-5 h-5 opacity-0 group-hover/row:opacity-100 transition-opacity text-violet-400" />
        </h2>
      </div>

      <div className="relative">
        {/* left arrow */}
        <button
          onClick={() => scroll("left")}
          className={cn(
            "absolute left-0 top-0 bottom-0 z-20 w-16 bg-black/60 backdrop-blur-sm flex items-center justify-center text-white/80 hover:text-white hover:bg-black/80 transition-all duration-300",
            canScrollLeft ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
        >
          <ChevronLeft className="w-8 h-8" />
        </button>

        {/* right arrow */}
        <button
          onClick={() => scroll("right")}
          className={cn(
            "absolute right-0 top-0 bottom-0 z-20 w-16 bg-black/60 backdrop-blur-sm flex items-center justify-center text-white/80 hover:text-white hover:bg-black/80 transition-all duration-300",
            canScrollRight ? "opacity-100" : "opacity-0 pointer-events-none"
          )}
        >
          <ChevronRight className="w-8 h-8" />
        </button>

        {/* cards container */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex gap-2 overflow-x-auto scrollbar-hide px-6 sm:px-12 lg:px-16 pb-8 pt-2"
          style={{ scrollSnapType: "x mandatory" }}
        >
          {list.map((anime, i) => {
            const inList = isInList(anime.id)
            const entry = getUserAnime(anime.id)
            const isHovered = hoveredIndex === i

            return (
              <div
                key={anime.id}
                className="flex-shrink-0 relative"
                style={{
                  width: "16%",
                  minWidth: 180,
                  scrollSnapAlign: "start",
                }}
                onMouseEnter={() => setHoveredIndex(i)}
                onMouseLeave={() => setHoveredIndex(null)}
              >
                <motion.div
                  className="relative cursor-pointer rounded-lg overflow-hidden bg-[#141414] shadow-lg"
                  animate={{
                    scale: isHovered ? 1.08 : 1,
                    zIndex: isHovered ? 30 : 1,
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 25 }}
                  onClick={() => navigate("detail", anime.id)}
                  style={{ originX: i === 0 ? 0 : i === list.length - 1 ? 1 : 0.5 }}
                >
                  {/* poster */}
                  <div className="relative aspect-[2/3]">
                    <img
                      src={anime.image}
                      alt={anime.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

                    {/* score badge */}
                    <div className="absolute top-2 left-2 flex items-center gap-1 px-1.5 py-0.5 rounded bg-black/60 backdrop-blur-sm text-yellow-400 text-[10px] font-bold">
                      <span className="text-yellow-500">★</span> {anime.score}
                    </div>

                    {/* quick actions on hover */}
                    <AnimatePresence>
                      {isHovered && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          className="absolute bottom-0 left-0 right-0 p-3 flex items-center gap-2"
                        >
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              if (inList) toggleFavorite(anime.id)
                              else addToList(anime.id, "plan_to_watch")
                            }}
                            className={cn(
                              "p-1.5 rounded-full border transition-colors",
                              inList
                                ? "bg-pink-500/80 border-pink-500 text-white"
                                : "bg-black/50 border-white/30 text-white hover:bg-white/20"
                            )}
                          >
                            {inList ? (
                              <Heart className={cn("w-3.5 h-3.5", entry?.isFavorite && "fill-white")} />
                            ) : (
                              <Plus className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* expanded info on hover */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-[#1a1a1a] px-3 py-2.5 border-t border-white/5"
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] text-green-400 font-semibold">
                            {anime.score >= 9 ? "Masterpiece" : anime.score >= 8 ? "Excellent" : "Good"}
                          </span>
                          <span className="text-[10px] text-white/30">•</span>
                          <span className="text-[10px] text-white/50">{anime.year}</span>
                        </div>
                        <p className="text-xs text-white/80 font-medium truncate">{anime.title}</p>
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {anime.genres.slice(0, 2).map((g) => (
                            <span key={g} className="text-[9px] px-1.5 py-0.5 rounded bg-white/10 text-white/50">
                              {g}
                            </span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </div>
            )
          })}
        </div>
      </div>
    </motion.section>
  )
}
