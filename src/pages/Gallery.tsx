
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CalendarDays, MapPin, Images } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import galleryBanner from "@/assets/Photos/Main10.jpg";
import { getEventImageUrl } from "@/lib/eventUtils";
import ImageWithFallback from "@/components/ImageWithFallback";

const API_BASE =
  import.meta.env.VITE_API_BASE ||
  "https://greenway-backend-psi.vercel.app/api";

type GalleryPhoto = {
  _id: string;
  title: string;
  imageUrl: string;
};

type EventGallery = {
  _id: string;
  title: string;
  eventDate: string;
  location: string;
  coverImage: GalleryPhoto;
  images: GalleryPhoto[];
};

type SortOrder = "newest" | "oldest" | "title";

const Gallery = () => {
  const navigate = useNavigate();

  const [events, setEvents] = useState<EventGallery[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest");

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const response = await axios.get(`${API_BASE}/gallery/events`);

        const data = Array.isArray(response.data) ? response.data : [];

        setEvents(data);
      } catch (fetchError) {
        console.error("Error fetching event galleries:", fetchError);
        setError("Failed to load event galleries. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // Sort galleries
  const sortedEvents = [...events].sort((a, b) => {
    const dateA = Date.parse(a.eventDate) || 0;
    const dateB = Date.parse(b.eventDate) || 0;

    switch (sortOrder) {
      case "oldest":
        return dateA - dateB;

      case "title":
        return a.title.localeCompare(b.title);

      case "newest":
      default:
        return dateB - dateA;
    }
  });

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section
        className="hero-section relative flex items-center"
        style={{
          backgroundImage: `url(${galleryBanner})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-primary/60" />

        <div className="container relative z-10 text-center text-primary-foreground">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="mb-6 text-4xl font-bold md:text-6xl">
              Gallery
            </h1>

            <p className="mx-auto max-w-3xl text-xl">
              Witness the moments of hope, support, and positive change through
              our visual stories. Every image represents lives touched and
              communities transformed.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="section-padding">
        <div className="container">

          {/* Sort Filter */}
          {!loading && !error && events.length > 0 && (
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-primary">
                  Event Galleries
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Explore moments from our events.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <label
                  htmlFor="gallery-sort"
                  className="text-sm font-medium text-muted-foreground whitespace-nowrap"
                >
                  Sort by
                </label>

                <select
                  id="gallery-sort"
                  value={sortOrder}
                  onChange={(e) =>
                    setSortOrder(e.target.value as SortOrder)
                  }
                  className="min-w-[180px] cursor-pointer rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20"
                >
                  <option value="newest">Newest to Oldest</option>
                  <option value="oldest">Oldest to Newest</option>
                  <option value="title">Title (A–Z)</option>
                </select>
              </div>
            </div>
          )}

          {/* Loading */}
          {loading ? (
            <p className="py-12 text-center text-muted-foreground">
              Loading event galleries...
            </p>
          ) : error ? (
            <p className="py-12 text-center text-red-500">
              {error}
            </p>
          ) : events.length === 0 ? (
            <div className="py-12 text-center">
              <Images className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />

              <h2 className="text-xl font-semibold text-primary">
                No event galleries yet
              </h2>

              <p className="mt-2 text-muted-foreground">
                Photos from our events will appear here.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {sortedEvents.map((event, index) => (
                <motion.button
                  key={event._id}
                  type="button"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.35,
                    delay: index * 0.04,
                  }}
                  onClick={() =>
                    navigate(
                      `/gallery/event/${encodeURIComponent(event._id)}`
                    )
                  }
                  className="group overflow-hidden rounded-xl border bg-card text-left shadow-sm transition-shadow hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label={`Open ${event.title} event gallery`}
                >
                  {/* Event Cover Image */}
                  <div className="relative aspect-[4/3] overflow-hidden">
                    <ImageWithFallback
                      src={getEventImageUrl(event.coverImage?.imageUrl)}
                      alt={event.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-3 py-1 text-xs font-medium text-white">
                      {event.images?.length || 0}{" "}
                      {(event.images?.length || 0) === 1
                        ? "photo"
                        : "photos"}
                    </span>
                  </div>

                  {/* Event Details */}
                  <div className="p-5">
                    <h2 className="text-xl font-semibold text-primary">
                      {event.title}
                    </h2>

                    <div className="mt-3 space-y-2 text-sm text-muted-foreground">
                      {event.eventDate && (
                        <p className="flex items-center gap-2">
                          <CalendarDays className="h-4 w-4 shrink-0" />
                          {event.eventDate}
                        </p>
                      )}

                      {event.location && (
                        <p className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 shrink-0" />
                          {event.location}
                        </p>
                      )}
                    </div>
                  </div>
                </motion.button>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Gallery;
