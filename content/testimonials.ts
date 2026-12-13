export type Testimonial = {
  quote: string;
  name: string;
  role: string;
};

export const testimonials: Testimonial[] = [
  {
    quote:
      "Midlaj takes a vague AI idea and comes back with something that actually runs in production: measured, documented and easy to hand over.",
    name: "Rishan",
    role: "Product Owner · Codely.ai",
  },
  {
    quote:
      "He moved our RAG stack from Weaviate to Qdrant without breaking a thing, and documented every step so the rest of the team could follow.",
    name: "Neha",
    role: "Python Full-Stack Developer · Scanntek",
  },
  {
    quote:
      "Quick to pick up our Node.js and Django services and ship clean APIs. He asks the right questions before he writes a line of code.",
    name: "Arun",
    role: "Software Development Engineer · Bluestock",
  },
];
