import { useState } from "react"
import { motion } from "framer-motion"
import { MessageSquare, ThumbsUp, Eye, AlertTriangle, Star } from "lucide-react"
import { animeList } from "@/data/animeData"
import { useNavigate } from "@/App"
import { cn } from "@/lib/utils"

const mockReviews = [
  { id: 1, animeId: 1, user: "OtakuKing", avatar: "O", rating: 10, text: "A masterpiece that redefined the anime medium. The final season was nothing short of legendary.", helpful: 234, spoiler: false },
  { id: 2, animeId: 2, user: "MangaReader", avatar: "M", rating: 9, text: "Ufotable's animation is absolutely breathtaking. Every frame is a painting.", helpful: 189, spoiler: false },
  { id: 3, animeId: 8, user: "TimeTraveler", avatar: "T", rating: 10, text: "The best time travel story ever told. El Psy Kongroo.", helpful: 156, spoiler: true },
  { id: 4, animeId: 9, user: "Alchemist", avatar: "A", rating: 10, text: "Perfect pacing, perfect characters, perfect ending. The gold standard of shounen.", helpful: 312, spoiler: false },
  { id: 5, animeId: 11, user: "Shinigami", avatar: "S", rating: 9, text: "A psychological thriller that keeps you on the edge of your seat. Light and L's battle of wits is unmatched.", helpful: 198, spoiler: true },
]

const mockActivity = [
  { id: 1, user: "AnimeFan99", action: "completed", animeId: 1, time: "2 min ago" },
  { id: 2, user: "BingeWatcher", action: "started watching", animeId: 3, time: "5 min ago" },
  { id: 3, user: "MangaLover", action: "rated 10/10", animeId: 8, time: "12 min ago" },
  { id: 4, user: "CasualViewer", action: "added to favorites", animeId: 5, time: "18 min ago" },
  { id: 5, user: "HardcoreFan", action: "completed", animeId: 9, time: "25 min ago" },
  { id: 6, user: "Newbie", action: "started watching", animeId: 2, time: "32 min ago" },
]

export function Community() {
  const [activeTab, setActiveTab] = useState<"activity" | "reviews">("activity")
  const [revealedSpoilers, setRevealedSpoilers] = useState<number[]>([])
  const [likedReviews, setLikedReviews] = useState<number[]>([])
  const { navigate } = useNavigate()

  const toggleSpoiler = (id: number) => {
    setRevealedSpoilers((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const toggleLike = (id: number) => {
    setLikedReviews((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  return (
    <section className="py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="text-center mb-10">
        <h2 className="text-3xl font-bold text-gradient">Community</h2>
        <p className="text-muted-foreground mt-2">See what fellow fans are watching</p>
      </motion.div>

      <div className="flex justify-center gap-2 mb-8">
        <button
          onClick={() => setActiveTab("activity")}
          className={cn(
            "px-6 py-2 rounded-xl text-sm font-medium transition-all",
            activeTab === "activity" ? "bg-white/10 text-white" : "text-muted-foreground hover:bg-white/5"
          )}
        >
          Activity Feed
        </button>
        <button
          onClick={() => setActiveTab("reviews")}
          className={cn(
            "px-6 py-2 rounded-xl text-sm font-medium transition-all",
            activeTab === "reviews" ? "bg-white/10 text-white" : "text-muted-foreground hover:bg-white/5"
          )}
        >
          Reviews
        </button>
      </div>

      {activeTab === "activity" ? (
        <div className="space-y-3">
          {mockActivity.map((activity, i) => {
            const anime = animeList.find((a) => a.id === activity.animeId)
            if (!anime) return null
            return (
              <motion.div
                key={activity.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-4 p-4 rounded-xl bg-card/50 border border-border/50 hover:bg-card/80 transition-colors cursor-pointer"
                onClick={() => navigate("detail", anime.id)}
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                  {activity.user.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm">
                    <span className="font-medium">{activity.user}</span>{" "}
                    <span className="text-muted-foreground">{activity.action}</span>{" "}
                    <span className="font-medium text-violet-400">{anime.title}</span>
                  </p>
                </div>
                <span className="text-xs text-muted-foreground flex-shrink-0">{activity.time}</span>
              </motion.div>
            )
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {mockReviews.map((review, i) => {
            const anime = animeList.find((a) => a.id === review.animeId)
            if (!anime) return null
            const isRevealed = revealedSpoilers.includes(review.id)
            const isLiked = likedReviews.includes(review.id)

            return (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="p-5 rounded-2xl bg-card/50 border border-border/50"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-pink-500 flex items-center justify-center text-sm font-bold text-white">
                      {review.avatar}
                    </div>
                    <div>
                      <p className="text-sm font-medium">{review.user}</p>
                      <p className="text-xs text-muted-foreground">Reviewed {anime.title}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-yellow-500/10 text-yellow-400 text-sm font-bold">
                    <Star className="w-3.5 h-3.5 fill-yellow-400" />
                    {review.rating}
                  </div>
                </div>

                {review.spoiler && !isRevealed ? (
                  <div
                    onClick={() => toggleSpoiler(review.id)}
                    className="flex items-center gap-2 p-4 rounded-xl bg-red-500/10 border border-red-500/20 cursor-pointer hover:bg-red-500/15 transition-colors"
                  >
                    <AlertTriangle className="w-4 h-4 text-red-400" />
                    <span className="text-sm text-red-400">This review contains spoilers. Click to reveal.</span>
                  </div>
                ) : (
                  <p className="text-sm text-slate-300 leading-relaxed">{review.text}</p>
                )}

                <div className="flex items-center gap-4 mt-4">
                  <button
                    onClick={() => toggleLike(review.id)}
                    className={cn(
                      "flex items-center gap-1.5 text-sm transition-colors",
                      isLiked ? "text-violet-400" : "text-muted-foreground hover:text-white"
                    )}
                  >
                    <ThumbsUp className={cn("w-4 h-4", isLiked && "fill-violet-400")} />
                    {review.helpful + (isLiked ? 1 : 0)} Helpful
                  </button>
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Eye className="w-4 h-4" />
                    {review.helpful * 3 + 45} Views
                  </span>
                </div>
              </motion.div>
            )
          })}
        </div>
      )}
    </section>
  )
}
