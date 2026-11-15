import { useEffect, useState } from "react";
import axios from "axios";
import { motion, AnimatePresence } from "framer-motion";
import {
  BellRing,
  CalendarDays,
  Clock,
  MapPin,
  ArrowUpRight,
  X,
  Megaphone,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getEventImageUrl } from "@/lib/eventUtils";
import ImageWithFallback from "@/components/ImageWithFallback";

const API_BASE =
  import.meta.env.VITE_API_BASE ||
  "https://greenway-backend-psi.vercel.app/api";

interface EventItem {
  _id: string;
  title: string;
  description?: string;
  date: string;
  endDate?: string;
  time?: string;
  location?: string;
  status: "upcoming" | "ongoing" | "completed";
  image?: string;
  createdAt?: string;
}

const HomeEventAlerts = () => {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [dismissed, setDismissed] = useState<string[]>([]);

  useEffect(() => {
    let active = true;

    const fetchEvents = async () => {
      try {
        const response = await axios.get(`${API_BASE}/events/get`);

        if (!active) return;

        const data: EventItem[] = Array.isArray(response.data)
          ? response.data
          : [];

        setEvents(
          data
            .slice()
            .sort((a, b) => {
              const aCreatedAt = Date.parse(a.createdAt || "");
              const bCreatedAt = Date.parse(b.createdAt || "");

              return (
                (Number.isFinite(bCreatedAt) ? bCreatedAt : 0) -
                (Number.isFinite(aCreatedAt) ? aCreatedAt : 0)
              );
            })
        );
      } catch (error) {
        console.error("Failed to fetch event alerts:", error);
      }
    };

    fetchEvents();

    const interval = window.setInterval(fetchEvents, 30000);

    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, []);

  const latestEvent = events[0];
  const visibleEvents =
    latestEvent && !dismissed.includes(latestEvent._id) ? [latestEvent] : [];

  if (!visibleEvents.length) return null;

  const formatDate = (date: string) => {
    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatEventDate = (event: EventItem) => {
    const startDate = formatDate(event.date);
    const endDate = event.endDate ? formatDate(event.endDate) : "";

    return endDate && endDate !== startDate
      ? `${startDate} - ${endDate}`
      : startDate;
  };

  return (
  
<section className="w-full min-w-0 py-1">
  {/* Notification heading */}
  <div className="mb-3 flex min-w-0 items-center gap-3 sm:mb-4">
    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm sm:h-10 sm:w-10">
      <Megaphone className="h-4 w-4 sm:h-5 sm:w-5" />
    </div>

    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-base font-bold leading-tight text-foreground sm:text-xl">
          Event Announcements
        </h2>

        <span className="relative flex h-2 w-2 shrink-0">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
        </span>
      </div>

      <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">
        Updates and upcoming activities from GreenWay Trust
      </p>
    </div>
  </div>

  {/* Event notifications */}
  <div className="min-w-0 space-y-3">
    <AnimatePresence mode="popLayout">
      {visibleEvents.map((event, index) => (
        <motion.article
          key={event._id}
          layout
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.25 }}
          className="relative min-w-0 overflow-hidden rounded-xl border border-primary/15 bg-gradient-to-r from-primary/[0.07] via-background to-background shadow-sm"
        >
          {/* Accent strip */}
          <div className="absolute inset-y-0 left-0 w-1 bg-primary" />

         
<div className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-primary/20 bg-background shadow-md sm:flex-row">

  {/* Announcement accent */}
  <div className="absolute inset-x-0 top-0 z-10 h-1 bg-primary sm:inset-y-0 sm:inset-x-auto sm:left-0 sm:h-auto sm:w-1.5" />

  {/* Priority image */}
  <div className="relative h-44 w-full shrink-0 overflow-hidden sm:h-auto sm:min-h-[240px] sm:w-2/5 lg:w-[38%]">
    {event.image ? (
      <ImageWithFallback
        src={getEventImageUrl(event.image)}
        alt={event.title}
        loading="lazy"
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 hover:scale-105"
      />
    ) : (
      <div className="flex h-full min-h-[176px] items-center justify-center bg-primary/10 text-primary">
        <CalendarDays className="h-12 w-12" />
      </div>
    )}

    {/* Image overlay */}
    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-black/20" />

    {/* Announcement label */}
    {/* <div className="absolute left-3 top-3 flex items-center gap-2 rounded-full bg-background/95 px-3 py-1.5 shadow-sm sm:left-4 sm:top-4">
      <Megaphone className="h-3.5 w-3.5 text-primary" />
      <span className="text-[10px] font-bold uppercase tracking-wider text-foreground sm:text-xs">
        Event Announcement
      </span>
    </div> */}

    {/* Status on image */}
    <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4">
      <Badge
        className={
          event.status === "ongoing"
            ? "border-0 bg-emerald-500 text-white shadow-sm"
            : "border-0 bg-background text-primary shadow-sm"
        }
      >
        {event.status === "ongoing"
          ? "● Live Now"
          : event.status === "completed"
            ? "Past Event"
            : "Upcoming Event"}
      </Badge>
    </div>
  </div>

  {/* Announcement content */}
  <div className="flex min-w-0 flex-1 flex-col justify-center p-4 pl-4 sm:p-5 sm:pl-6 lg:p-6">

    {/* Latest indicator and dismiss */}
    <div className="mb-2 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2 text-primary">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-50" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
        </span>
        <span className="text-[10px] font-bold uppercase tracking-[0.15em] sm:text-xs">
          {index === 0 ? "Latest Announcement" : "Event Update"}
        </span>
      </div>

      <button
        type="button"
        aria-label={`Dismiss ${event.title}`}
        onClick={() =>
          setDismissed((previous) =>
            previous.includes(event._id)
              ? previous
              : [...previous, event._id]
          )
        }
        className="shrink-0 rounded-full p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <X className="h-4 w-4" />
      </button>
    </div>

    {/* Event title */}
    <h3 className="break-words text-lg font-extrabold leading-snug tracking-tight text-foreground sm:text-xl lg:text-2xl">
      {event.title}
    </h3>

    {/* Description */}
    {event.description && (
      <p className="mt-2 line-clamp-3 break-words text-xs leading-relaxed text-muted-foreground sm:text-sm">
        {event.description}
      </p>
    )}

    {/* Event information */}
    <div className="mt-4 grid grid-cols-1 gap-2 border-t border-border/70 pt-3 sm:grid-cols-2">

      <div className="flex min-w-0 items-start gap-2">
        <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
        <div className="min-w-0">
          <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
            Date
          </p>
          <p className="break-words text-xs font-medium text-foreground sm:text-sm">
            {formatEventDate(event)}
          </p>
        </div>
      </div>

      {event.time && (
        <div className="flex min-w-0 items-start gap-2">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Time
            </p>
            <p className="break-words text-xs font-medium text-foreground sm:text-sm">
              {event.time}
            </p>
          </div>
        </div>
      )}

      {event.location && (
        <div className="flex min-w-0 items-start gap-2 sm:col-span-2">
          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              Location
            </p>
            <p className="break-words text-xs font-medium text-foreground sm:text-sm">
              {event.location}
            </p>
          </div>
        </div>
      )}
    </div>

    {/* Call to action */}
    <div className="mt-4">
      <Button
        asChild
        size="sm"
        className="h-9 w-full rounded-lg text-xs font-semibold sm:w-fit sm:px-5 sm:text-sm"
      >
        <Link
          to="/programs"
          state={{ scrollTo: "upcoming-events" }}
        >
          View Event Details
          <ArrowUpRight className="ml-2 h-4 w-4" />
        </Link>
      </Button>
    </div>
  </div>
</div>

        </motion.article>
      ))}
    </AnimatePresence>
  </div>

  {/* All events link */}
  <div className="mt-2 flex justify-end sm:mt-3">
    <Button
      asChild
      variant="ghost"
      size="sm"
      className="h-8 px-2 text-xs text-primary"
    >
      <Link
        to="/programs"
        state={{ scrollTo: "upcoming-events" }}
      >
        All events
        <ArrowUpRight className="ml-1.5 h-3.5 w-3.5" />
      </Link>
    </Button>
  </div>
</section>

  );
};

export default HomeEventAlerts;