import React, { useState, useEffect } from "react";
import Navigation from "@/components/Navigation";
import { motion, AnimatePresence } from "framer-motion";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, MapPin, Clock, Users, ZoomIn, X } from "lucide-react";
import JoinEventDialog from "@/components/JoinEventDialog";
import axios from "axios";
import programsBanner from "@/assets/Programs.JPG.jpeg";
import { useLocation } from "react-router-dom";
import ImageWithFallback from "@/components/ImageWithFallback";
import {
  getEventDateLabel,
  getEventImageUrl,
  getGoogleFormUrl,
} from "@/lib/eventUtils";

const API_BASE = import.meta.env.VITE_API_BASE || "https://greenway-backend-psi.vercel.app/api";

const Programs = () => {
  const [events, setEvents] = useState([]);
  const [corePrograms, setCorePrograms] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedProgram, setSelectedProgram] = useState(null);
  const location = useLocation();

  useEffect(() => {
    if (location.state?.scrollTo !== "upcoming-events") return;

    const timer = window.setTimeout(() => {
      const section = document.getElementById("upcoming-events");

      if (section) {
        const headerOffset = 150;

        const top =
          section.getBoundingClientRect().top +
          window.scrollY -
          headerOffset;

        window.scrollTo({
          top: Math.max(0, top),
          behavior: "smooth",
        });
      }
    }, 300);

    return () => window.clearTimeout(timer);
  }, [location.key, location.state]);
const categories = [
  { label: "All", value: "All" },

  {
    label: "Health Care & Rehabilitation",
    value: "Medical Support & Rehabilitation",
  },
  {
    label: "Skill Development & Livelihood Training",
    value: "Vocational Training & Livelihood Support",
  },
  {
    label: "Education & Inclusive Learning",
    value: "Community Engagement & Awareness",
  },
    { label: "Promotion of Para Sports",
       value: "Para Sports Development" 
    },
  {
    label: "Environmental Sustainability",
    value: "Environmental Sustainability",
  },
];
  useEffect(() => {
    let active = true;

    const fetchEvents = async () => {
      try {
        const response = await axios.get(`${API_BASE}/events/get`);
        if (active) {
          setEvents(Array.isArray(response.data) ? response.data : []);
          setError(null);
        }
      } catch (err) {
        if (active) {
          setError("Failed to fetch events. Please try again later.");
          console.error("Error fetching events:", err);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchEvents();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const fetchCorePrograms = async () => {
      try {
        const response = await axios.get(
          `${API_BASE}/core-programs?category=${
            selectedCategory === "All" ? "" : encodeURIComponent(selectedCategory)
          }`
        );
        if (active) {
          setCorePrograms(Array.isArray(response.data) ? response.data : []);
        }
      } catch (err) {
        if (active) {
          console.error("Error fetching core programs:", err);
        }
      }
    };

    void fetchCorePrograms();
    return () => {
      active = false;
    };
  }, [selectedCategory]);

  const getStatusColor = (status) => {
    switch (status) {
      case "upcoming":
        return "bg-accent text-accent-foreground";
      case "ongoing":
        return "bg-primary text-primary-foreground";
      case "completed":
        return "bg-muted text-muted-foreground";
      default:
        return "bg-muted text-muted-foreground";
    }
  };

  const getAvailabilityPercentage = (attendees, max) => {
    return ((max - attendees) / max) * 100;
  };

  const upcomingEvents = events
    .filter((e) => e.status === "upcoming")
    .sort((a, b) => {
      const aCreatedAt = Date.parse(a.createdAt || "");
      const bCreatedAt = Date.parse(b.createdAt || "");
      const createdAtDifference =
        (Number.isFinite(bCreatedAt) ? bCreatedAt : 0) -
        (Number.isFinite(aCreatedAt) ? aCreatedAt : 0);

      return createdAtDifference ||
        new Date(a.date).getTime() - new Date(b.date).getTime();
    });
  const pastEvents = events
    .filter((e) => e.status === "completed")
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const filteredCorePrograms =
    selectedCategory === "All"
      ? corePrograms
      : corePrograms.filter(
        (program) =>
          program.category?.toLowerCase() === selectedCategory.toLowerCase()
      );

  const handleEventRegistration = async (eventId) => {
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${API_BASE}/events/${eventId}/register`,
        {},
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setEvents(
        events.map((event) =>
          event._id === eventId
            ? { ...event, attendees: event.attendees + 1 }
            : event
        )
      );
      toast.success("Registered successfully!");
    } catch (err) {
      toast.error("Error registering for event");
      console.error("Error registering for event:", err);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section
        className="hero-section flex items-center relative"
        style={{
          backgroundImage: `url(${programsBanner})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-primary/60"></div>
        <div className="container relative z-10 text-center text-primary-foreground">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-6xl font-bold mb-6">Our Programs</h1>
            <p className="text-xl max-w-2xl mx-auto">
              Join our community programs and be part of the positive change we're
              creating together
            </p>
          </motion.div>
        </div>
      </section>

      {/* Core Programs Section */}
      <section className="section-padding bg-muted/10">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
              Our Core Programs
            </h2>
            <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
              Long-term initiatives we run to empower persons with disabilities
              and protect our environment
            </p>
          </div>

          <section className="py-8 bg-background">
      <div className="flex flex-wrap justify-center gap-2">
  {categories.map((category) => (
    <Button
      key={category.value}
      variant={
        selectedCategory === category.value ? "default" : "outline"
      }
      size="sm"
      onClick={() => setSelectedCategory(category.value)}
      className="btn-hover"
    >
      {category.label}
    </Button>
  ))}
</div>
          </section>

          <motion.div
            className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
            layout
          >
         
            <AnimatePresence>
              {filteredCorePrograms.length > 0 ? (
                [...filteredCorePrograms].reverse().map((program, index) => (
                  <motion.div
                    key={program._id}
                    layout
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ duration: 0.5, delay: index * 0.05 }}
                    className="group relative overflow-hidden rounded-lg aspect-[4/3] cursor-pointer"
                    onClick={() => setSelectedProgram(program)}
                  >
                    <ImageWithFallback
                      src={getEventImageUrl(program.image)}
                      alt={program.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      <div className="absolute bottom-0 left-0 right-0 p-4">
                        <Badge className="mb-2">{program.category}</Badge>
                        {/* <h3 className="text-white font-semibold text-sm mb-1">
                          {program.title}
                        </h3> */}
                        <p className="text-white/80 text-xs line-clamp-2">
                          {program.description}
                        </p>
                      </div>
                      <div className="absolute top-4 right-4">
                        <div className="bg-white/20 backdrop-blur-sm p-2 rounded-full">
                          <ZoomIn className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))
              ) : (
                !(selectedCategory === "Para Sports Development") && (
                  <div className="text-center py-12 col-span-4">
                    <h3 className="text-xl font-semibold text-primary mb-2">
                      No core programs found
                    </h3>
                    <p className="text-muted-foreground">
                      Try selecting a different category.
                    </p>
                  </div>
                )
              )}
            </AnimatePresence>
          </motion.div>
          
        </div>
      </section>

      {/* Program Modal */}
      <AnimatePresence>
        {selectedProgram && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
            onClick={() => setSelectedProgram(null)}
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="relative max-w-4xl max-h-[90vh] bg-background rounded-lg overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedProgram(null)}
                className="absolute top-4 right-4 z-10 bg-background/80 backdrop-blur-sm p-2 rounded-full hover:bg-background transition-colors"
              >
                <X className="w-5 h-5" />
              </button>

              <ImageWithFallback
                src={getEventImageUrl(selectedProgram.image)}
                alt={selectedProgram.title}
                className="w-full h-auto max-h-[70vh] object-contain"
              />

              <div className="p-6">
                <Badge className="mb-2">{selectedProgram.category}</Badge>
                {/* <h3 className="text-xl font-bold text-primary mb-2">
                  {selectedProgram.title}
                </h3> */}
                <p className="text-muted-foreground">
                  {selectedProgram.description}
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Upcoming Events */}
      <section id="upcoming-events" className="section-padding">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
              Upcoming Events
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Don't miss out on these exciting opportunities to make a difference
              in your community
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {loading ? (
              <p className="text-center text-muted-foreground col-span-3">
                Loading upcoming events...
              </p>
            ) : error ? (
              <p className="text-center text-destructive col-span-3">{error}</p>
            ) : upcomingEvents.length > 0 ? (
              upcomingEvents.map((event) => (
                <Card key={event._id} className="donation-card overflow-hidden">
                  <div className="relative h-48 overflow-hidden rounded-t-xl">
                    <ImageWithFallback
                      src={getEventImageUrl(event.image)}
                      alt={event.title}
                      className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                    />

{/* Responsive Status and Category Badges */}
<div
  className="
    absolute left-3 right-3 top-3 z-20
    flex flex-col items-start gap-2
    sm:left-4 sm:right-4 sm:top-4
    lg:flex-row lg:items-start lg:justify-between
  "
>
  {/* Status Badge */}
  <Badge
    className={`
      ${getStatusColor(event.status)}
      inline-flex w-fit shrink-0 items-center
      rounded-full px-2.5 py-1
      text-[10px] font-semibold leading-tight
      shadow-md sm:px-3 sm:py-1.5 sm:text-xs
    `}
  >
    {event.status.charAt(0).toUpperCase() +
      event.status.slice(1)}
  </Badge>

  {/* Category Badge */}
  <Badge
    variant="outline"
    className="
      inline-flex w-fit max-w-full
      whitespace-normal break-words
      rounded-lg border-white/40
      bg-background/95 px-2.5 py-1.5
      text-left text-[10px] leading-snug
      font-medium text-foreground shadow-md
      backdrop-blur-sm
      sm:px-3 sm:text-xs
      lg:max-w-[58%] lg:text-center
    "
  >
    {event.category}
  </Badge>
</div>

                  </div>

                  <CardHeader>
                    <CardTitle className="text-xl text-primary line-clamp-2">
                      {event.title}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground line-clamp-3 leading-relaxed">
                      {event.description}
                    </p>

                    <div className="space-y-2 text-sm">
                      <div className="flex items-center space-x-2 text-muted-foreground">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span>
                          {getEventDateLabel(event.date, event.endDate)}
                        </span>
                      </div>
                      {event.time && (
                        <div className="flex items-center space-x-2 text-muted-foreground">
                          <Clock className="w-4 h-4 text-primary" />
                          <span>{event.time}</span>
                        </div>
                      )}
                      <div className="flex items-center space-x-2 text-muted-foreground">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span>{event.location}</span>
                      </div>
                      {/* <div className="flex items-center space-x-2 text-muted-foreground">
                        <Users className="w-4 h-4 text-primary" />
                        <span>
                          {event.attendees}/{event.maxAttendees} registered
                        </span>
                      </div> */}
                    </div>

                    {/* <div className="space-y-1">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Availability</span>
                        <span>
                          {Math.round(
                            getAvailabilityPercentage(
                              event.attendees,
                              event.maxAttendees
                            )
                          )}
                          % available
                        </span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-1.5">
                        <div
                          className="bg-accent h-1.5 rounded-full transition-all duration-300"
                          style={{
                            width: `${getAvailabilityPercentage(
                              event.attendees,
                              event.maxAttendees
                            )}%`,
                          }}
                        ></div>
                      </div>
                    </div> */}
                  </CardContent>

                  {getGoogleFormUrl(event.googleFormUrl) && (
                    <CardFooter>
                      <Button asChild className="w-full">
                        <a
                          href={getGoogleFormUrl(event.googleFormUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Register with Google Form
                        </a>
                      </Button>
                    </CardFooter>
                  )}
                </Card>
              ))
            ) : (
              <p className="text-center text-muted-foreground col-span-3">
                No upcoming events available.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Past Events */}
      <section className="section-padding bg-muted/30">
        <div className="container">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
              Past Events
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              See the impact we've made through our community programs and
              celebrations
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {pastEvents.length > 0 ? (
              pastEvents.map((event) => (
                <Card
                  key={event._id}
                  className="donation-card overflow-hidden opacity-80"
                >
                  <div className="relative h-48 overflow-hidden rounded-t-xl">
                    <ImageWithFallback
                      src={getEventImageUrl(event.image)}
                      alt={event.title}
                      className="w-full h-full object-cover grayscale"
                    />
                    <div className="absolute top-4 left-4">
                      <Badge className={getStatusColor(event.status)}>
                        Completed
                      </Badge>
                    </div>
                  </div>

                  <CardHeader>
                    <CardTitle className="text-xl text-primary line-clamp-2">
                      {event.title}
                    </CardTitle>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    <p className="text-muted-foreground line-clamp-2 leading-relaxed">
                      {event.description}
                    </p>

                    <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4" />
                        <span>
                          {getEventDateLabel(event.date, event.endDate)}
                        </span>
                      </div>
                      {/* <div className="flex items-center space-x-1">
                        <Users className="w-4 h-4" />
                        <span>{event.attendees} attended</span>
                      </div> */}
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <p className="text-center text-muted-foreground col-span-3">
                No past events available.
              </p>
            )}
          </div>
        </div>
      </section>
   {selectedCategory === "Para Sports Development" && (
              <div className="col-span-full mb-8">
                <h3 className="text-2xl font-bold text-center mb-8 text-primary border-b-2 border-primary w-max mx-auto pb-2">
                  Training Locations (Temporary)
                </h3>
                <div className="grid md:grid-cols-2 gap-8 mb-8">
                  {/* Gudiyatham Center */}
                  <div className="bg-card rounded-xl shadow-lg p-6 border text-center transition-transform hover:scale-[1.02] duration-300">
                    <h4 className="text-xl font-bold text-[#008080] mb-2">
                      Gudiyatham
                    </h4>
                    <p className="font-semibold mb-4 text-[17px]">
                      Sri Abiraami Arts & Science College for Women
                    </p>
                    <div className="mb-4 text-muted-foreground text-sm">
                      <p className="font-bold text-foreground text-[17px] mb-1">Address:</p>
                      <p className="text-base">Kilalathur, Gudiyatham,</p>
                      <p className="text-base">Tamil Nadu, India</p>
                    </div>
                    <div className="w-full h-48 rounded-lg overflow-hidden border">
                      <iframe
                        src="https://maps.google.com/maps?q=Sri+Abirami+Arts+and+Science+College+for+Women+Gudiyatham&t=&z=13&ie=UTF8&iwloc=&output=embed"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      ></iframe>
                    </div>
                  </div>

                  {/* Karigiri Center */}
                  <div className="bg-card rounded-xl shadow-lg p-6 border text-center transition-transform hover:scale-[1.02] duration-300">
                    <h4 className="text-xl font-bold text-[#008080] mb-2">
                      Karigiri, Vellore
                    </h4>
                    <p className="font-semibold mb-4 text-[17px]">
                      Schieffelin Institute of Health Research and Leprosy Centre
                    </p>
                    <div className="mb-4 text-muted-foreground text-sm">
                      <p className="font-bold text-foreground text-[17px] mb-1">Address:</p>
                      <p className="text-base">S.L.R. & T.C, Karigiri,</p>
                      <p className="text-base">Vellore, Tamil Nadu 632106</p>
                    </div>
                    <div className="w-full h-48 rounded-lg overflow-hidden border">
                      <iframe
                        src="https://maps.google.com/maps?q=Schieffelin+Institute+of+Health+Research+and+Leprosy+Centre+Karigiri&t=&z=13&ie=UTF8&iwloc=&output=embed"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      ></iframe>
                    </div>
                  </div>

                  {/* Katpadi Center */}
                  <div className="bg-card rounded-xl shadow-lg p-6 border text-center transition-transform hover:scale-[1.02] duration-300">
                    <h4 className="text-xl font-bold text-[#008080] mb-2">
                      Katpadi, Vellore
                    </h4>
                    <p className="font-semibold mb-4 text-[17px]">
                      Sports Development Authority of Tamil Nadu
                    </p>
                    <div className="mb-4 text-muted-foreground text-sm">
                      <p className="font-bold text-foreground text-[17px] mb-1">Address:</p>
                      <p className="text-base">Katpadi, Vellore,</p>
                      <p className="text-base">Tamil Nadu, India</p>
                    </div>
                    <div className="w-full h-48 rounded-lg overflow-hidden border">
                      <iframe
                        src="https://maps.google.com/maps?q=Sports+Development+Authority+of+Tamil+Nadu+Katpadi+Vellore&t=&z=13&ie=UTF8&iwloc=&output=embed"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      ></iframe>
                    </div>
                  </div>

                  {/* Bagayam Center */}
                  <div className="bg-card rounded-xl shadow-lg p-6 border text-center transition-transform hover:scale-[1.02] duration-300">
                    <h4 className="text-xl font-bold text-[#008080] mb-2">
                      Bagayam, Vellore
                    </h4>
                    <p className="font-semibold mb-4 text-[17px]">
                      Dr. Mary Verghese Institute of Rehabilitation
                    </p>
                    <div className="mb-4 text-muted-foreground text-sm">
                      <p className="font-bold text-foreground text-[17px] mb-1">Address:</p>
                      <p className="text-base">Bagayam, Vellore,</p>
                      <p className="text-base">Tamil Nadu 632002</p>
                    </div>
                    <div className="w-full h-48 rounded-lg overflow-hidden border">
                      <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3889.4727711920705!2d79.1322459748396!3d12.877292987429465!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bad396ad9365f65%3A0x3d8b80e74bf7dd32!2sRehabilitation%20Institute!5e0!3m2!1sen!2sus!4v1770712086990!5m2!1sen!2sus"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                      ></iframe>
                    </div>
                  </div>
                </div>
                <div className="bg-muted/30 p-4 rounded-lg border-l-4 border-primary">
                  <h4 className="font-bold text-primary mb-1">Disclaimer:</h4>
                  <p className="text-sm text-muted-foreground italic">
                    Training venues are utilized on a temporary and need-based basis, subject to availability and prior permission from the respective institutions.
                  </p>
                </div>
              </div>
            )}
      <Footer />
      
    </div>
  );
};

export default Programs;