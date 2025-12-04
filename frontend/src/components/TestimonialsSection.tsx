import { useState, useEffect } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Card } from "@/components/ui/card";
import { motion, AnimatePresence } from "framer-motion";

interface Testimonial {
  id: number;
  name: string;
  role: string;
  content: string;
  rating: number;
  image?: string | null;
  company?: string | null;
}

const TestimonialsSection = () => {
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [loading, setLoading] = useState(true);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    fetchTestimonials();
  }, []);

  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      const response = await fetch('http://localhost:8000/api/dashboard/testimonials/public/');
      if (response.ok) {
        const data = await response.json();
        setTestimonials(data);
        if (data.length > 0) {
          setCurrent(0);
        }
      }
    } catch (error) {
      console.error('Error fetching testimonials:', error);
    } finally {
      setLoading(false);
    }
  };

  const next = () => {
    if (testimonials.length > 0) {
      setCurrent((current + 1) % testimonials.length);
    }
  };
  
  const prev = () => {
    if (testimonials.length > 0) {
      setCurrent((current - 1 + testimonials.length) % testimonials.length);
    }
  };

  if (loading) {
    return (
      <section className="py-20 bg-secondary">
        <div className="container mx-auto px-6">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent mx-auto"></div>
            <p className="mt-4 text-muted-foreground">Loading testimonials...</p>
          </div>
        </div>
      </section>
    );
  }

  if (testimonials.length === 0) {
    return null; // Don't show section if no testimonials
  }

  return (
    <section className="py-20 bg-secondary">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            What Our Clients Say
          </h2>
          <p className="text-xl text-muted-foreground">
            Real experiences from real people
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              transition={{ duration: 0.3 }}
            >
              <Card className="p-8 md:p-12 shadow-card">
                <div className="text-center">
                  {/* Profile Photo */}
                  {testimonials[current].image && (
                    <motion.img
                      src={testimonials[current].image}
                      alt={testimonials[current].name}
                      className="w-20 h-20 rounded-full mx-auto mb-4 object-cover"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.3 }}
                    />
                  )}
                  
                  {/* Name */}
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="font-bold text-xl md:text-2xl text-foreground mb-2"
                  >
                    {testimonials[current].name}
                  </motion.p>
                  
                  {/* Position/Role */}
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-muted-foreground mb-1"
                  >
                    {testimonials[current].role}
                  </motion.p>
                  
                  {/* Company */}
                  {testimonials[current].company && (
                    <motion.p
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="text-sm text-muted-foreground mb-6"
                    >
                      {testimonials[current].company}
                    </motion.p>
                  )}
                  
                  {/* Testimonial Content */}
                  <motion.p
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="text-lg md:text-xl text-center mb-6 text-foreground leading-relaxed"
                  >
                    "{testimonials[current].content}"
                  </motion.p>
                  
                  {/* Rating Stars */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 }}
                    className="flex gap-1 justify-center"
                  >
                    {Array.from({ length: 5 }).map((_, i) => (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, scale: 0 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.5 + i * 0.1 }}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            i < testimonials[current].rating
                              ? 'fill-accent text-accent'
                              : 'text-gray-300'
                          }`}
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                </div>
              </Card>
            </motion.div>
          </AnimatePresence>

          {testimonials.length > 1 && (
            <>
              <motion.button
                onClick={prev}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-12 bg-primary text-primary-foreground hover:bg-primary/90 p-3 rounded-full shadow-glow transition-all"
              >
                <ChevronLeft className="h-6 w-6" />
              </motion.button>
              
              <motion.button
                onClick={next}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-12 bg-primary text-primary-foreground hover:bg-primary/90 p-3 rounded-full shadow-glow transition-all"
              >
                <ChevronRight className="h-6 w-6" />
              </motion.button>
            </>
          )}
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
