
import { useEffect, useState, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { X, Download, ZoomIn, ChevronLeft, ChevronRight } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { getEventImageUrl } from "@/lib/eventUtils";
import ImageWithFallback from "@/components/ImageWithFallback";

const API_BASE =
  import.meta.env.VITE_API_BASE ||
  "https://greenway-backend-psi.vercel.app/api";

type GalleryImage = {
  _id: string;
  title: string;
  category: string;
  imageUrl: string;
  description?: string;
  eventDate?: string;
  location?: string;
};

const CategoryGallery = () => {
  const { category } = useParams<{ category: string }>();

  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] =
    useState<GalleryImage | null>(null);
  const [downloadLoading, setDownloadLoading] = useState(false);

  const decodedCategory = category
    ? decodeURIComponent(category).replace(/-/g, " ").trim()
    : "";

  useEffect(() => {
    if (!category) {
      setImages([]);
      setLoading(false);
      return;
    }

    const fetchImages = async () => {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(`${API_BASE}/gallery/`, {
          params: { category: decodedCategory },
        });

        const data = Array.isArray(response.data)
          ? response.data
          : response.data?.results ?? [];

        const normalizedCategory = decodedCategory.toLowerCase();

        setImages(
          data.filter(
            (image: GalleryImage) =>
              (image.category || "").trim().toLowerCase() ===
              normalizedCategory
          )
        );
      } catch (err) {
        console.error("Error fetching category images:", err);
        setError("Failed to load gallery images. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchImages();
  }, [category, decodedCategory]);

  const closePreview = useCallback(() => {
    setSelectedImage(null);
  }, []);

  const showPreviousImage = useCallback(() => {
    if (!selectedImage || images.length < 2) return;

    const currentIndex = images.findIndex(
      (image) => image._id === selectedImage._id
    );

    const previousIndex =
      (currentIndex - 1 + images.length) % images.length;

    setSelectedImage(images[previousIndex]);
  }, [images, selectedImage]);

  const showNextImage = useCallback(() => {
    if (!selectedImage || images.length < 2) return;

    const currentIndex = images.findIndex(
      (image) => image._id === selectedImage._id
    );

    const nextIndex = (currentIndex + 1) % images.length;

    setSelectedImage(images[nextIndex]);
  }, [images, selectedImage]);

  // Keyboard controls while the preview is open.
  useEffect(() => {
    if (!selectedImage) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closePreview();
      if (event.key === "ArrowLeft") showPreviousImage();
      if (event.key === "ArrowRight") showNextImage();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    selectedImage,
    closePreview,
    showPreviousImage,
    showNextImage,
  ]);

  const handleDownload = async () => {
    if (!selectedImage || downloadLoading) return;

    const imageUrl = getEventImageUrl(selectedImage.imageUrl);
    if (!imageUrl) return;

    setDownloadLoading(true);

    try {
      const response = await fetch(imageUrl);

      if (!response.ok) {
        throw new Error(`Image request failed: ${response.status}`);
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const safeTitle = (selectedImage.title || "gallery-image")
        .replace(/[<>:"/\\|?*\x00-\x1F]/g, "-")
        .trim();

      const extension =
        blob.type.split("/")[1]?.split(";")[0] || "jpg";

      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = `${safeTitle || "gallery-image"}.${extension}`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    } catch (err) {
      console.error("Image download failed:", err);

      // Cross-origin restrictions may prevent direct downloading.
      // Opening the original image is a fallback.
      window.open(imageUrl, "_blank", "noopener,noreferrer");
    } finally {
      setDownloadLoading(false);
    }
  };

  const heading = decodedCategory || "Gallery";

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

          <h1 className="mb-8 text-3xl font-bold capitalize md:text-4xl">
            {heading} Gallery
          </h1>

          {loading ? (
            <p className="py-12 text-center">Loading images...</p>
          ) : error ? (
            <p className="py-12 text-center text-red-500">{error}</p>
          ) : images.length === 0 ? (
            <p className="py-12 text-center">
              No photos found in this category.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {images.map((image) => (
                <button
                  key={image._id}
                  type="button"
                  onClick={() => setSelectedImage(image)}
                  aria-label={`View full image: ${image.title || heading}`}
                  className="group overflow-hidden rounded-xl border bg-card text-left shadow-sm transition-shadow hover:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <div className="relative overflow-hidden">
                    <ImageWithFallback
                      src={getEventImageUrl(image.imageUrl)}
                      alt={image.title || heading}
                      className="h-64 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />

                    <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-300 group-hover:bg-black/35">
                      <ZoomIn className="h-9 w-9 scale-75 text-white opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100" />
                    </div>
                  </div>

                  <div className="p-4">
                    <h2 className="font-semibold">
                      {image.title}
                    </h2>

                    {image.eventDate && (
                      <p className="mt-2 text-sm text-muted-foreground">
                        Event Date: {image.eventDate}
                      </p>
                    )}

                    {image.location && (
                      <p className="mt-1 text-sm text-muted-foreground">
                        Location: {image.location}
                      </p>
                    )}

                    {image.description && (
                      <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                        {image.description}
                      </p>
                    )}

                    <p className="mt-3 text-sm font-medium text-primary">
                      Click to view full image
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Full Image Preview */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-3 sm:p-6"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closePreview}
            role="dialog"
            aria-modal="true"
            aria-label="Full image preview"
          >
            <motion.div
              className="flex max-h-[95vh] w-full max-w-6xl flex-col items-center"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(event) => event.stopPropagation()}
            >
              {/* Header actions */}
              <div className="mb-3 flex w-full items-center justify-between gap-3">
                <h2 className="truncate text-sm font-semibold text-white sm:text-lg">
                  {selectedImage.title || "Gallery Image"}
                </h2>

                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    onClick={handleDownload}
                    disabled={downloadLoading}
                    className="bg-white text-black hover:bg-gray-200"
                    size="sm"
                  >
                    <Download className="mr-2 h-4 w-4" />
                    {downloadLoading ? "Preparing..." : "Download"}
                  </Button>

                  <Button
                    variant="secondary"
                    size="icon"
                    onClick={closePreview}
                    aria-label="Close image preview"
                  >
                    <X className="h-5 w-5" />
                  </Button>
                </div>
              </div>

              {/* Main image and navigation */}
              <div className="relative flex min-h-0 w-full items-center justify-center">
                {images.length > 1 && (
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute left-1 z-10 rounded-full shadow-lg sm:left-3"
                    onClick={showPreviousImage}
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </Button>
                )}

                <img
                  src={getEventImageUrl(selectedImage.imageUrl)}
                  alt={selectedImage.title || "Full gallery image"}
                  className="max-h-[75vh] max-w-full rounded-lg object-contain"
                />

                {images.length > 1 && (
                  <Button
                    variant="secondary"
                    size="icon"
                    className="absolute right-1 z-10 rounded-full shadow-lg sm:right-3"
                    onClick={showNextImage}
                    aria-label="Next image"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </Button>
                )}
              </div>

              {/* Image details */}
              <div className="mt-3 max-w-full text-center text-sm text-white/80">
                {selectedImage.category && (
                  <span>{selectedImage.category}</span>
                )}

                {selectedImage.location && (
                  <span> · {selectedImage.location}</span>
                )}

                {selectedImage.eventDate && (
                  <span> · {selectedImage.eventDate}</span>
                )}

                {selectedImage.description && (
                  <p className="mx-auto mt-2 max-w-2xl text-xs text-white/70">
                    {selectedImage.description}
                  </p>
                )}

                {images.length > 1 && (
                  <p className="mt-2 text-xs text-white/60">
                    Use ← and → to browse · Esc to close
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Footer />
    </>
  );
};

export default CategoryGallery;
