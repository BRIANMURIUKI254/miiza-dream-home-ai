import { useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { Card } from "@/components/ui/card";

const testimonials = [
  {
    id: 1,
    name: "Sarah Johnson",
    role: "Homeowner",
    content:
      "MiiZA Realtors made finding our dream home effortless. Their professional service and attention to detail exceeded our expectations.",
    rating: 5,
  },
  {
    id: 2,
    name: "Michael Chen",
    role: "Business Owner",
    content:
      "Excellent service! They helped us find the perfect office space for our growing company. Highly recommended!",
    rating: 5,
  },
  {
    id: 3,
    name: "Emily Rodriguez",
    role: "Tenant",
    content:
      "The entire rental process was smooth and hassle-free. The team at MiiZA truly cares about their clients.",
    rating: 5,
  },
];

const TestimonialsSection = () => {
  const [current, setCurrent] = useState(0);

  const next = () => setCurrent((current + 1) % testimonials.length);
  const prev = () =>
    setCurrent((current - 1 + testimonials.length) % testimonials.length);

  return (
    <section className="py-20 bg-secondary">
      <div className="container mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-4 text-foreground">
            What Our Clients Say
          </h2>
          <p className="text-xl text-muted-foreground">
            Real experiences from real people
          </p>
        </div>

        <div className="max-w-4xl mx-auto relative">
          <Card className="p-8 md:p-12 shadow-card">
            <div className="flex gap-1 mb-4 justify-center">
              {Array.from({ length: testimonials[current].rating }).map((_, i) => (
                <Star key={i} className="h-5 w-5 fill-accent text-accent" />
              ))}
            </div>
            
            <p className="text-xl md:text-2xl text-center mb-8 text-foreground leading-relaxed">
              "{testimonials[current].content}"
            </p>
            
            <div className="text-center">
              <p className="font-bold text-lg text-foreground">
                {testimonials[current].name}
              </p>
              <p className="text-muted-foreground">{testimonials[current].role}</p>
            </div>
          </Card>

          <button
            onClick={prev}
            className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-12 bg-primary text-primary-foreground hover:bg-primary/90 p-3 rounded-full shadow-glow transition-all"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
          
          <button
            onClick={next}
            className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-12 bg-primary text-primary-foreground hover:bg-primary/90 p-3 rounded-full shadow-glow transition-all"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
