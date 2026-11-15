import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import {
  CalendarDays,
  MapPin,
  X,
  Download,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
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

type EventGalleryData = {
  _id: string;
  title: string;
  eventDate: string;
  location: string;
  images: GalleryPhoto[];
};

const EventGallery = () => {
  const { eventId } = useParams<{ eventId: string }>();
  const [event, setEvent] = useState<EventGalleryData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [downloadLoading, setDownloadLoading] = useState(false);

  useEffect(() => {
    if (!eventId) {
      setError("Event gallery not found.");
      setLoading(false);
      return;
    }

    const fetchEvent = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(
          `${API_BASE}/gallery/events/${encodeURIComponent(eventId)}`
        );
        setEvent(response.data);
      } catch (fetchError) {
        console.error("Error fetching event gallery:", fetchError);
        setError("Failed to load this event gallery. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [eventId]);

  const closePreview = useCallback(() => setSelectedIndex(null), []);
  const showPrevious = useCallback(() => {
    if (!event || event.images.length < 2) return;
    setSelectedIndex((current) =>
      current === null ? null : (current - 1 + event.images.length) % event.images.length
    );
  }, [event]);
  const showNext = useCallback(() => {
    if (!event || event.images.length < 2) return;
    setSelectedIndex((current) =>
      current === null ? null : (current + 1) % event.images.length
    );
  }, [event]);

  useEffect(() => {
    if (selectedIndex === null) return;

    const handleKeyDown = (keyboardEvent: KeyboardEvent) => {
      if (keyboardEvent.key === "Escape") closePreview();
      if (keyboardEvent.key === "ArrowLeft") showPrevious();
      if (keyboardEvent.key === "ArrowRight") showNext();
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, closePreview, showPrevious, showNext]);

  const selectedPhoto =
    selectedIndex === null ? null : event?.images[selectedIndex] ?? null;

  const handleDownload = async () => {
    if (!selectedPhoto || !event || selectedIndex === null || downloadLoading) {
      return;
    }

    const imageUrl = getEventImageUrl(selectedPhoto.imageUrl);
    setDownloadLoading(true);

    try {
      const response = await fetch(imageUrl);
      if (!response.ok) {
        throw new Error(`Image request failed: ${response.status}`);
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const safeTitle = (selectedPhoto.title || event.title || "event-photo")
        .replace(/[<>:"/\\|?*]/g, "-")
        .split("")
        .filter((character) => character.charCodeAt(0) >= 32)
        .join("")
        .trim();
      const extension = blob.type.split("/")[1]?.split(";")[0] || "jpg";
      const link = document.createElement("a");

      link.href = objectUrl;
      link.download = `${safeTitle || "event-photo"}-${selectedIndex + 1}.${extension}`;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch (downloadError) {
      console.error("Event photo download failed:", downloadError);
      window.open(imageUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloadLoading(false);
    }
  };

  return (
    <>
      <Navigation />
      <main className="min-h-screen bg-background px-4 py-12">
        <div className="mx-auto max-w-7xl">
          <Link
            to="/gallery"
            className="mb-6 inline-block text-sm text-primary hover:underline"
          >
            ← Back to Gallery
          </Link>

          {loading ? (
            <p className="py-12 text-center text-muted-foreground">
              Loading event photos...
            </p>
          ) : error ? (
            <p className="py-12 text-center text-red-500">{error}</p>
          ) : event ? (
            <>
              <header className="mb-8">
                <h1 className="text-3xl font-bold text-primary md:text-4xl">
                  {event.title}
                </h1>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground">
                  {event.eventDate && (
                    <p className="flex items-center gap-2">
                      <CalendarDays className="h-4 w-4" />
                      {event.eventDate}
                    </p>
                  )}
                  {event.location && (
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {event.location}
                    </p>
                  )}
                </div>
              </header>

              {event.images.length === 0 ? (
                <p className="py-12 text-center text-muted-foreground">
                  No photos have been added to this event yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {event.images.map((image, index) => (
                    <button
                      key={image._id}
                      type="button"
                      onClick={() => setSelectedIndex(index)}
                      aria-label={`View photo ${index + 1} from ${event.title}`}
                      className="group overflow-hidden rounded-xl border bg-card text-left shadow-sm transition-shadow hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    >
                      <div className="aspect-[4/3] overflow-hidden">
                        <ImageWithFallback
                          src={getEventImageUrl(image.imageUrl)}
                          alt={event.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </>
          ) : null}
        </div>
      </main>

      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePreview}
            role="dialog"
            aria-modal="true"
            aria-label="Full-size event photo"
          >
            <motion.div
              className="relative flex max-h-[95vh] w-full max-w-6xl items-center justify-center"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(clickEvent) => clickEvent.stopPropagation()}
            >
              <Button
                size="sm"
                className="absolute left-2 top-2 z-10"
                onClick={handleDownload}
                disabled={downloadLoading}
              >
                <Download className="mr-2 h-4 w-4" />
                {downloadLoading ? "Preparing..." : "Download"}
              </Button>

              <Button
                variant="secondary"
                size="icon"
                className="absolute right-2 top-2 z-10 rounded-full"
                onClick={closePreview}
                aria-label="Close image preview"
              >
                <X className="h-5 w-5" />
              </Button>

              {event && event.images.length > 1 && (
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute left-2 z-10 rounded-full sm:left-4"
                  onClick={showPrevious}
                  aria-label="Previous photo"
                >
                  <ChevronLeft className="h-5 w-5" />
                </Button>
              )}
              <img
                src={getEventImageUrl(selectedPhoto.imageUrl)}
                alt={event?.title || "Event photo"}
                className="max-h-[85vh] max-w-full rounded-lg object-contain"
              />
              {event && event.images.length > 1 && (
                <Button
                  variant="secondary"
                  size="icon"
                  className="absolute right-2 z-10 rounded-full sm:right-4"
                  onClick={showNext}
                  aria-label="Next photo"
                >
                  <ChevronRight className="h-5 w-5" />
                </Button>
              )}
              {event && selectedIndex !== null && (
                <p className="absolute bottom-3 left-1/2 -translate-x-1/2 rounded-full bg-black/60 px-3 py-1 text-sm text-white">
                  {selectedIndex + 1} / {event.images.length}
                </p>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <Footer />
    </>
  );
};

export default EventGallery;
