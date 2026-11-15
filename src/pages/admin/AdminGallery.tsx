import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  CalendarDays,
  Edit,
  Images,
  MapPin,
  Plus,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import heroBackground from "@/assets/Photos/Main1.jpg";
import { getEventImageUrl } from "@/lib/eventUtils";
import ImageWithFallback from "@/components/ImageWithFallback";

const API_BASE =
  import.meta.env.VITE_API_BASE ||
  "https://greenway-backend-psi.vercel.app/api";

type GalleryPhoto = {
  _id: string;
  title: string;
  imageUrl: string;
  isCover?: boolean;
};

type EventGallery = {
  _id: string;
  title: string;
  eventDate: string;
  location: string;
  coverImage: GalleryPhoto;
  images: GalleryPhoto[];
};

type EventForm = {
  title: string;
  eventDate: string;
  location: string;
};

const emptyForm: EventForm = { title: "", eventDate: "", location: "" };

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  if (!token) throw new Error("Please log in to manage event galleries.");
  return { Authorization: `Bearer ${token}` };
};

const getErrorMessage = (error: unknown) =>
  axios.isAxiosError(error)
    ? error.response?.data?.message || error.message
    : error instanceof Error
      ? error.message
      : "An unexpected error occurred.";

const AdminGallery = () => {
  const navigate = useNavigate();
  const [events, setEvents] = useState<EventGallery[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [manageEvent, setManageEvent] = useState<EventGallery | null>(null);
  const [editEvent, setEditEvent] = useState<EventGallery | null>(null);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const [files, setFiles] = useState<File[]>([]);
  const [coverIndex, setCoverIndex] = useState(0);
  const [saving, setSaving] = useState(false);

  const fetchEvents = async () => {
    try {
      const response = await axios.get(`${API_BASE}/gallery/events`);
      setEvents(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.error("Error fetching event galleries:", error);
      toast.error(`Failed to load event galleries: ${getErrorMessage(error)}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("isAdmin");
    localStorage.removeItem("token");
    navigate("/");
  };

  const replaceEvent = (
    updatedEvent: EventGallery,
    openPhotoManager = false
  ) => {
    setEvents((currentEvents) => {
      const exists = currentEvents.some((event) => event._id === updatedEvent._id);
      return exists
        ? currentEvents.map((event) =>
            event._id === updatedEvent._id ? updatedEvent : event
          )
        : [updatedEvent, ...currentEvents];
    });
    if (openPhotoManager) setManageEvent(updatedEvent);
  };

  const handleCreateEvent = async () => {
    if (!form.title.trim() || !form.eventDate || !form.location.trim()) {
      toast.error("Enter the event title, date, and venue.");
      return;
    }
    if (!files.length) {
      toast.error("Select at least one photo for this event.");
      return;
    }

    const payload = new FormData();
    payload.append("title", form.title.trim());
    payload.append("eventDate", form.eventDate);
    payload.append("location", form.location.trim());
    payload.append("coverIndex", String(coverIndex));
    files.forEach((file) => payload.append("images", file));

    setSaving(true);
    try {
      const response = await axios.post(`${API_BASE}/gallery/events`, payload, {
        headers: getAuthHeaders(),
      });
      setEvents((currentEvents) => [response.data, ...currentEvents]);
      setForm(emptyForm);
      setFiles([]);
      setCoverIndex(0);
      setCreateOpen(false);
      toast.success("Event gallery created.");
    } catch (error) {
      toast.error(`Could not create event gallery: ${getErrorMessage(error)}`);
      console.error("Event gallery creation failed:", error);
    } finally {
      setSaving(false);
    }
  };

  const handleEditEvent = async () => {
    if (!editEvent) return;
    if (!form.title.trim() || !form.eventDate || !form.location.trim()) {
      toast.error("Enter the event title, date, and venue.");
      return;
    }

    setSaving(true);
    try {
      const response = await axios.put(
        `${API_BASE}/gallery/events/${encodeURIComponent(editEvent._id)}`,
        { title: form.title.trim(), eventDate: form.eventDate, location: form.location.trim() },
        { headers: getAuthHeaders() }
      );
      replaceEvent(response.data);
      setEditEvent(null);
      toast.success("Event details updated.");
    } catch (error) {
      toast.error(`Could not update event: ${getErrorMessage(error)}`);
      console.error("Event update failed:", error);
    } finally {
      setSaving(false);
    }
  };

  const openEditDialog = (event: EventGallery) => {
    setForm({
      title: event.title,
      eventDate: event.eventDate,
      location: event.location,
    });
    setEditEvent(event);
  };

  const handleAddPhotos = async (selectedFiles: FileList | null) => {
    if (!manageEvent || !selectedFiles?.length) return;
    const payload = new FormData();
    Array.from(selectedFiles).forEach((file) => payload.append("images", file));

    try {
      const response = await axios.post(
        `${API_BASE}/gallery/events/${encodeURIComponent(manageEvent._id)}/photos`,
        payload,
        { headers: getAuthHeaders() }
      );
      replaceEvent(response.data, true);
      toast.success("Photos added to the event.");
    } catch (error) {
      toast.error(`Could not add photos: ${getErrorMessage(error)}`);
      console.error("Event photo upload failed:", error);
    }
  };

  const handleSetCover = async (imageId: string) => {
    if (!manageEvent) return;
    try {
      const response = await axios.put(
        `${API_BASE}/gallery/events/${encodeURIComponent(manageEvent._id)}/cover/${imageId}`,
        {},
        { headers: getAuthHeaders() }
      );
      replaceEvent(response.data, true);
      toast.success("Event cover photo updated.");
    } catch (error) {
      toast.error(`Could not update cover photo: ${getErrorMessage(error)}`);
      console.error("Cover photo update failed:", error);
    }
  };

  const handleDeletePhoto = async (photo: GalleryPhoto) => {
    if (
      !manageEvent ||
      !window.confirm("Delete this photo from the event gallery?")
    ) {
      return;
    }

    try {
      await axios.delete(`${API_BASE}/gallery/${photo._id}`, {
        headers: getAuthHeaders(),
      });
      const response = await axios.get(`${API_BASE}/gallery/events`);
      const updatedEvents: EventGallery[] = response.data;
      setEvents(updatedEvents);
      const updatedEvent =
        updatedEvents.find((event) => event._id === manageEvent._id) ||
        updatedEvents.find(
          (event) =>
            event.title === manageEvent.title &&
            event.eventDate === manageEvent.eventDate &&
            event.location === manageEvent.location
        );
      setManageEvent(updatedEvent || null);
      toast.success("Photo deleted.");
    } catch (error) {
      toast.error(`Could not delete photo: ${getErrorMessage(error)}`);
      console.error("Gallery photo deletion failed:", error);
    }
  };

  const openCreateDialog = () => {
    setForm(emptyForm);
    setFiles([]);
    setCoverIndex(0);
    setCreateOpen(true);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation isAdmin={true} onLogout={handleLogout} />

      <div
        className="hero-section relative flex items-center justify-center"
        style={{
          backgroundImage: `url(${heroBackground})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-primary/60" />
        <div className="relative z-10 text-center text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="mb-4 text-4xl font-bold">Gallery Management</h1>
            <p className="text-xl opacity-90">
              Create event galleries and manage their photos
            </p>
          </motion.div>
        </div>
      </div>

      <section className="section-padding">
        <div className="container">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold text-primary">Event galleries</h2>
              <p className="mt-1 text-muted-foreground">
                Add an event once, then update its details and photos here.
              </p>
            </div>
            <Button onClick={openCreateDialog} className="btn-hover">
              <Plus className="mr-2 h-4 w-4" />
              Create event gallery
            </Button>
          </div>

          {loading ? (
            <p className="py-12 text-center text-muted-foreground">
              Loading event galleries...
            </p>
          ) : events.length === 0 ? (
            <div className="rounded-xl border border-dashed py-14 text-center">
              <Images className="mx-auto mb-4 h-10 w-10 text-muted-foreground" />
              <p className="font-medium">No event galleries yet.</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Create the first event gallery to get started.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => (
                <Card key={event._id} className="overflow-hidden">
                  <div className="aspect-[4/3]">
                    <ImageWithFallback
                      src={getEventImageUrl(event.coverImage?.imageUrl)}
                      alt={event.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="space-y-3 p-4">
                    <div>
                      <h3 className="text-lg font-semibold">{event.title}</h3>
                      <p className="mt-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <CalendarDays className="h-4 w-4" />
                        {event.eventDate}
                      </p>
                      <p className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        {event.location}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {event.images.length}{" "}
                        {event.images.length === 1 ? "photo" : "photos"}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setManageEvent(event)}
                      >
                        <Images className="mr-2 h-4 w-4" />
                        Manage photos
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => openEditDialog(event)}
                      >
                        <Edit className="mr-2 h-4 w-4" />
                        Edit details
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Create event gallery</DialogTitle>
            <DialogDescription>
              Add event information, upload multiple photos, and choose a cover.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="event-title">Event title</Label>
              <Input
                id="event-title"
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({ ...current, title: event.target.value }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-date">Event date</Label>
              <Input
                id="event-date"
                type="date"
                value={form.eventDate}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    eventDate: event.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-location">Venue / place</Label>
              <Input
                id="event-location"
                value={form.location}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    location: event.target.value,
                  }))
                }
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="event-photos">Event photos</Label>
              <Input
                id="event-photos"
                type="file"
                accept="image/*"
                multiple
                onChange={(event) => {
                  setFiles(Array.from(event.target.files || []));
                  setCoverIndex(0);
                }}
              />
              {files.length > 0 && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    {files.length} photo{files.length === 1 ? "" : "s"} selected
                  </p>
                  <Label htmlFor="cover-photo">Cover photo</Label>
                  <select
                    id="cover-photo"
                    value={coverIndex}
                    onChange={(event) => setCoverIndex(Number(event.target.value))}
                    className="w-full rounded-md border bg-background p-2 text-sm"
                  >
                    {files.map((file, index) => (
                      <option key={`${file.name}-${index}`} value={index}>
                        {file.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setCreateOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateEvent} disabled={saving}>
                <Upload className="mr-2 h-4 w-4" />
                {saving ? "Creating..." : "Create gallery"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(editEvent)}
        onOpenChange={(open) => {
          if (!open) setEditEvent(null);
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit event details</DialogTitle>
            <DialogDescription>
              Changes apply to the entire event gallery.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="edit-event-title">Event title</Label>
              <Input
                id="edit-event-title"
                value={form.title}
                onChange={(event) =>
                  setForm((current) => ({ ...current, title: event.target.value }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-event-date">Event date</Label>
              <Input
                id="edit-event-date"
                type="date"
                value={form.eventDate}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    eventDate: event.target.value,
                  }))
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="edit-event-location">Venue / place</Label>
              <Input
                id="edit-event-location"
                value={form.location}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    location: event.target.value,
                  }))
                }
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditEvent(null)}>
                Cancel
              </Button>
              <Button onClick={handleEditEvent} disabled={saving}>
                {saving ? "Saving..." : "Save changes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(manageEvent)}
        onOpenChange={(open) => {
          if (!open) setManageEvent(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>{manageEvent?.title} photos</DialogTitle>
            <DialogDescription>
              Choose a cover photo, add images, or remove photos from this event.
            </DialogDescription>
          </DialogHeader>
          {manageEvent && (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground">
                  {manageEvent.images.length}{" "}
                  {manageEvent.images.length === 1 ? "photo" : "photos"}
                </p>
                <Label
                  htmlFor="add-event-photos"
                  className="inline-flex cursor-pointer items-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Add photos
                  <Input
                    id="add-event-photos"
                    type="file"
                    accept="image/*"
                    multiple
                    className="sr-only"
                    onChange={(event) => {
                      void handleAddPhotos(event.target.files);
                      event.currentTarget.value = "";
                    }}
                  />
                </Label>
              </div>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {manageEvent.images.map((image) => (
                  <div key={image._id} className="overflow-hidden rounded-lg border">
                    <div className="relative aspect-[4/3]">
                      <ImageWithFallback
                        src={getEventImageUrl(image.imageUrl)}
                        alt={manageEvent.title}
                        className="h-full w-full object-cover"
                      />
                      {image.isCover && (
                        <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-1 text-xs font-medium text-primary-foreground">
                          Cover
                        </span>
                      )}
                    </div>
                    <div className="flex gap-2 p-2">
                      {!image.isCover && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="flex-1"
                          onClick={() => void handleSetCover(image._id)}
                        >
                          <Star className="mr-2 h-4 w-4" />
                          Set cover
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="destructive"
                        className={image.isCover ? "flex-1" : ""}
                        onClick={() => void handleDeletePhoto(image)}
                        aria-label="Delete photo"
                      >
                        <Trash2 className="h-4 w-4" />
                        <span className="ml-2">Delete</span>
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
};

export default AdminGallery;
