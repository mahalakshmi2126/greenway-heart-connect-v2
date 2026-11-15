import React, { useState } from "react";
import { motion } from "framer-motion";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Heart,
  Users,
  GraduationCap,
  Stethoscope,
  Award,
} from "lucide-react";
import { Link } from "react-router-dom";
import wheelchairSupport from "@/assets/Photos/Main4.jpg";
import photoParaSports from "../assets/Photos/Donation/Promotion Para Sports.jpg";
import photoHealthCare from "../assets/Photos/Donation/Health Care.jpeg";
import photoEducation from "../assets/Photos/Donation/Education & Learning.jpg";
import photoLivelihood from "../assets/Skill Development & Livelihood Training.jpg.jpeg";
import photoEmpowerment from "../assets/Environment.jpg.jpeg";
import { toast } from "sonner";

const RAZORPAY_PAYMENT_LINK = "https://razorpay.me/@greenwaytrust";

const Donate = () => {
  const [customAmount, setCustomAmount] = useState("");
  const [customDonor, setCustomDonor] = useState({
    name: "",
    phone: "",
    email: "",
    pan: "",
    address: "",
    purpose: "",
  });

  const donationCategories = [
        {
      id: 2,
      title: "Health Care & Rehabilitation",
      catImage: photoHealthCare,
      items: [],
      icon: Stethoscope,
      color: "bg-red-500",
    },
        {
      id: 4,
      title: "Skill Development & Livelihood Training",
      catImage: photoLivelihood,
      items: [],
      icon: Users,
      color: "bg-orange-500",
    },
        {
      id: 3,
      title: "Education & Inclusive Learning",
      catImage: photoEducation,
      items: [],
      icon: GraduationCap,
      color: "bg-green-500",
    },
    {
      id: 1,
      title: "Promotion of Para Sports",
      catImage: photoParaSports,
      items: [],
      icon: Award,
      color: "bg-blue-500",
    },



    {
      id: 5,
      title: "Environmental Sustainability",
      catImage: photoEmpowerment,
      items: [],
      icon: Heart,
      color: "bg-emerald-500",
    },
  ];

  const [selectedCategory, setSelectedCategory] = useState(
    donationCategories[0]
  );
  const [hoveredItem, setHoveredItem] = useState<number | null>(null);

  const isPanRequired = Number(customAmount) >= 49999;
  const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

  const handlePayment = () => {
    const amount = Number(customAmount);
    const pan = customDonor.pan.trim().toUpperCase();

    if (!Number.isFinite(amount) || amount <= 0) {
      toast.error("Please enter a valid donation amount.");
      return;
    }
    if (!customDonor.name.trim()) {
      toast.error("Please enter your name.");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(customDonor.phone)) {
      toast.error("Please enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!isValidEmail(customDonor.email)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!customDonor.address.trim()) {
      toast.error("Please enter your address.");
      return;
    }
    if (!customDonor.purpose) {
      toast.error("Please select a donation category.");
      return;
    }
    if (isPanRequired && !/^[A-Z]{5}\d{4}[A-Z]$/.test(pan)) {
      toast.error("A valid PAN is required for donations of ₹49,999 or more.");
      return;
    }

    window.location.assign(RAZORPAY_PAYMENT_LINK);
  };

  return (
    <div className="min-h-screen bg-background">
      <Navigation />

      {/* Hero Section */}
      <section
        className="hero-section flex items-center relative"
        style={{
          backgroundImage: `url(${wheelchairSupport})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-primary/60"></div>
        <div className="container relative z-10 text-center text-primary-foreground">
          <motion.h1
            className="text-4xl md:text-6xl font-bold mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Make a Donation
          </motion.h1>
          <motion.p
            className="text-xl max-w-2xl mx-auto"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Choose what matters most to you and help us create positive change
            in our community
          </motion.p>
        </div>
      </section>

      {/* Category Selection */}
      <section className="section-padding">
        <div className="container">
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-4xl font-bold text-primary mb-4">
              Choose Your Donation Category
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Select a category to see specific items and their impact
            </p>
          </motion.div>

          {/* Category Tabs */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-10 max-w-7xl mx-auto">
            {donationCategories.map((category) => {
              const isSelected = selectedCategory.id === category.id;
              return (
                <div
                  key={category.id}
                  onClick={() => setSelectedCategory(category)}
                  className={`group relative rounded-xl overflow-hidden cursor-pointer transition-all duration-300 border-4 h-32 md:h-40 ${isSelected ? "border-primary shadow-xl scale-100" : "border-transparent hover:scale-105 opacity-90 hover:opacity-100"
                    }`}
                >
                  <img src={category.catImage} alt={category.title} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className={`absolute inset-0 flex flex-col items-center justify-center p-3 text-center transition-colors duration-300 ${isSelected ? "bg-primary/70" : "bg-black/60 group-hover:bg-primary/50"}`}>
                    <span className="text-white font-bold text-sm md:text-base leading-snug drop-shadow-lg">
                      {category.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Items Grid */}
          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
            key={selectedCategory.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {selectedCategory.items.map((item) => (
              <Card
                key={item.id}
                className="overflow-hidden cursor-pointer transition-all duration-300 hover:shadow-lg"
                onMouseEnter={() => setHoveredItem(item.id)}
                onMouseLeave={() => setHoveredItem(null)}
              >
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
                  />
                  {hoveredItem === item.id && (
                    <motion.div
                      className="absolute inset-0 bg-primary/90 flex items-center justify-center"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Button asChild variant="secondary">
                        <Link
                          to={`/cause/${item.id}?price=${item.price
                            }&name=${encodeURIComponent(item.name)}`}
                        >
                          <Heart className="w-4 h-4 mr-2" />
                          Donate Now
                        </Link>
                      </Button>
                    </motion.div>
                  )}
                </div>

                <CardHeader>
                  <CardTitle className="text-lg">{item.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </CardHeader>

                <CardContent>
                  <Badge className="text-lg font-semibold">
                    ₹{item.price.toLocaleString()}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Custom Donation Form */}
      <section className="section-padding bg-muted/20">
        <div className="container">
          <div className="grid max-w-2xl mx-auto">
            {/* Custom Amount */}
            <Card>
              <CardHeader>
                <CardTitle>Custom Donation</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Input
                  type="number"
                  placeholder="Enter amount (₹)"
                  min="0.01"
                  step="0.01"
                  value={customAmount}
                  onChange={(e) => setCustomAmount(e.target.value)}
                />
                <Input
                  placeholder="Your Name"
                  value={customDonor.name}
                  onChange={(e) =>
                    setCustomDonor({ ...customDonor, name: e.target.value })
                  }
                />
                <Input
                  placeholder="Phone Number"
                  value={customDonor.phone}
                  onChange={(e) => {
                    const onlyNums = e.target.value.replace(/\D/g, "");
                    if (onlyNums.length <= 10) {
                      setCustomDonor({ ...customDonor, phone: onlyNums });
                    }
                  }}
                />
                <Input
                  placeholder="Email Id"
                  type="email"
                  value={customDonor.email}
                  onChange={(e) =>
                    setCustomDonor({ ...customDonor, email: e.target.value })
                  }
                />
                <div className="space-y-1">
                  <Label htmlFor="donor-pan">
                    PAN Number{isPanRequired ? " (required)" : " (optional)"}
                  </Label>
                  <Input
                    id="donor-pan"
                    placeholder="ABCDE1234F"
                    value={customDonor.pan}
                    required={isPanRequired}
                    aria-required={isPanRequired}
                    aria-invalid={
                      isPanRequired &&
                      !!customDonor.pan &&
                      !/^[A-Z]{5}\d{4}[A-Z]$/.test(
                        customDonor.pan.toUpperCase()
                      )
                    }
                    maxLength={10}
                    onChange={(e) =>
                      setCustomDonor({
                        ...customDonor,
                        pan: e.target.value.toUpperCase(),
                      })
                    }
                  />
                  <p className="text-xs text-muted-foreground">
                    {isPanRequired
                      ? "PAN is mandatory for donations of ₹49,999 or more."
                      : "PAN is optional for donations below ₹49,999."}
                  </p>
                </div>
                <Input
                  placeholder="Address"
                  value={customDonor.address}
                  onChange={(e) =>
                    setCustomDonor({ ...customDonor, address: e.target.value })
                  }
                />
                <div>
                  <Label>Select Category</Label>
                  <div className="flex flex-wrap gap-2 mt-2 mb-4">
                    {["Health Care", "Livelihood", "Education", "Para Sports",   "Environment"].map(
                      (cat) => (
                        <Button
                          key={cat}
                          variant={
                            customDonor.purpose === cat
                              ? "default"
                              : "outline"
                          }
                          size="sm"
                          onClick={() =>
                            setCustomDonor({ ...customDonor, purpose: cat })
                          }
                        >
                          {cat}
                        </Button>
                      )
                    )}
                  </div>
                </div>

                <Button
                  className="w-full"
                  onClick={handlePayment}
                >
                  <Heart className="w-4 h-4 mr-2" />
                  Donate ₹
                  {(
                    Number(customAmount) || 0
                  ).toLocaleString("en-IN", { maximumFractionDigits: 2 })}
                </Button>
                <p className="text-center text-xs text-muted-foreground">
                  Secure payment powered by Razorpay. The fixed link cannot
                  transfer this form's amount or donor details; enter them
                  again on the Razorpay page.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <Footer />
    </div >
  );
};

export default Donate;
