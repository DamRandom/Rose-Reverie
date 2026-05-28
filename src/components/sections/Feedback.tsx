import TestimonialsSection from "./TestimonialsSection";
import CommentFormSection from "./CommentFormSection";

export default function Feedback() {
  return (
    <section id="contact" className="bg-background border-t border-border relative">
      {/* Ambient glow */}
      <div className="absolute right-0 bottom-0 w-[500px] h-[300px] bg-primary/5 blur-[120px] rounded-full pointer-events-none"></div>
      
      <div className="container mx-auto">
        <TestimonialsSection />
        <div className="border-t border-border">
          <CommentFormSection />
        </div>
      </div>
    </section>
  );
}
