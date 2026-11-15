
import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Heart } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ImageWithFallback from "@/components/ImageWithFallback";

import wheelchairSupport from "@/assets/wheelchair.jpg";
import photoParaSports from "@/assets/Photos/Donation/Promotion Para Sports.jpg";
import photoEducation from "@/assets/Photos/Donation/Education & Learning.jpg";
import photoLivelihood from "../assets/Skill Development & Livelihood Training.jpg.jpeg";
import photoEmpowerment from "../assets/Environment.jpg.jpeg";

const CausesSection = () => {
  const navigate = useNavigate();
  const [selectedCause, setSelectedCause] = useState(null);

  const causes = [
    {
      id: 101,
      title: "Health Care & Rehabilitation",
      description:
        "Providing wheelchairs and mobility aids to those in need, ensuring everyone has the freedom of movement.",
      image: wheelchairSupport,
    },
    {
      id: 4,
      title: "Skill Development & Livelihood Training",
      description:
        "Empowering individuals through skill development, vocational education, and livelihood training to build confidence and achieve financial independence.",
      image: photoLivelihood,
    },
    {
      id: 105,
      title: "Education & Inclusive Learning",
      description:
        "Supporting children's education through school kits, scholarships, and inclusive learning programs to build a brighter future.",
      image: photoEducation,
    },
    {
      id: 104,
      title: "Promotion of Para Sports",
      description:
        "Supporting para athletes with specialized equipment, training, and opportunities to participate in competitive sports and build confidence.",
      image: photoParaSports,
    },
    {
      id: 5,
      title: "Environmental Sustainability",
      description:
        "Promoting environmental protection through tree planting, conservation awareness, and sustainable practices to help create a greener future.",
      image: photoEmpowerment,
    },
  ];

  return (
    <section className="section-padding bg-background">
      <div className="container">
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
            Our Causes
          </h2>

          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Every donation makes a difference. Choose a cause close to your
            heart and help us create positive change in our community.
          </p>
        </motion.div>

        {/* Causes Grid */}
       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {causes.map((cause, index) => (
            <motion.div
              key={cause.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="h-full"
            >
              <Card
                role="button"
                tabIndex={0}
                aria-label={`Learn more about ${cause.title}`}
                onClick={() => setSelectedCause(cause)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedCause(cause);
                  }
                }}
                className="group donation-card overflow-hidden h-full flex flex-col min-h-[360px] cursor-pointer transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {/* Cause Image */}
                <div className="relative h-48 sm:h-56 md:h-60 overflow-hidden">
                  <motion.img
                    src={cause.image}
                    alt={cause.title}
                    className="w-full h-full object-cover"
                    whileHover={{ scale: 1.05 }}
                    transition={{ duration: 0.3 }}
                  />
                </div>

                {/* Cause Title */}
                <CardHeader>
                  <CardTitle className="text-xl text-primary line-clamp-2">
                    {cause.title}
                  </CardTitle>
                </CardHeader>

                {/* Description is hidden on the card */}
              <CardContent className="mt-auto pt-2">
  <p className="text-sm text-primary">
    Learn more <span className="ml-1">→</span>
  </p>
</CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Cause Details Modal */}
        <Dialog
          open={!!selectedCause}
          onOpenChange={(open) => {
            if (!open) setSelectedCause(null);
          }}
        >
        <DialogContent
  className="
    w-[calc(100%-2rem)]
    max-w-lg
    max-h-[85dvh]
    overflow-y-auto
    overflow-x-hidden
    rounded-xl
    p-4
    sm:p-6
  "
>
  {selectedCause && (
    <>
      <div className="w-full overflow-hidden rounded-lg">
        <ImageWithFallback
          src={selectedCause.image}
          alt={selectedCause.title}
          className="block w-full h-auto max-h-[35dvh] object-cover rounded-lg"
        />
      </div>

      <DialogHeader className="text-left min-w-0">
        <DialogTitle className="text-lg sm:text-2xl font-bold text-primary break-words">
          {selectedCause.title}
        </DialogTitle>

        <DialogDescription className="text-sm sm:text-base leading-6 break-words">
          {selectedCause.description}
        </DialogDescription>
      </DialogHeader>
    </>
  )}
</DialogContent>
        </Dialog>

        {/* View All Causes Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-center mt-10"
        >
          {/* <Button
            onClick={() => navigate("/donate")}
            size="lg"
            className="bg-primary hover:bg-primary/90 text-white px-8"
          >
            View All Causes
          </Button> */}
        </motion.div>
      </div>
    </section>
  );
};

export default CausesSection;
