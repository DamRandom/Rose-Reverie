export type Locale = "fr" | "en" | "es";

export const dictionaries = {
  fr: {
    nav: { about: "À propos", services: "Services", team: "L'Équipe", contact: "Contact", book: "Réserver", lang: "FR" },
    hero: {
      eyebrow: "Salon de Beauté & Coiffure",
      desc: "L'élégance dans chaque détail. Un sanctuaire de beauté où chaque visite devient une expérience inoubliable.",
      cta1: "Nos services",
      cta2: "Notre histoire",
      est: "Fondé",
      sat: "Satisfaction",
      exp: "Expertes"
    },
    about: {
      label: "À Propos de Nous",
      title1: "Qui sommes-",
      title2: "nous",
      p1: "Chez Rosé Reverie, nous sommes passionnés par l'art de révéler votre beauté naturelle. Notre équipe de professionnelles expérimentées s'engage à vous offrir des services personnalisés qui vous laisseront confiante et revitalisée.",
      p2: "Fondé en 2025, notre salon est un sanctuaire pour celles qui recherchent des soins beauté haut de gamme dans un environnement serein et accueillant. Nous croyons en l'utilisation des meilleurs produits et des dernières techniques.",
      quote: "Chaque visiteur mérite de se sentir unique, élégant et extraordinaire.",
      btn: "Découvrir nos services",
      stat: "Satisfaction"
    },
    history: {
      label: "Notre Histoire & Mission",
      title1: "Notre ",
      title2: "Histoire",
      p1: "Fondé en 2025, Rosé Reverie est né d'une passion profonde pour l'art de la beauté et du désir de créer un espace où chaque cliente se sent unique et valorisée.",
      quote: "Nous aspirons à devenir un leader dans l'industrie de la beauté, en mettant en avant des valeurs d'inclusivité et de bien-être.",
      stats: { sat: "Satisfaction", exp: "Expertes", passion: "Passion" },
      milestones: [
        { year: "2025", title: "La Fondation", desc: "Rosé Reverie ouvre ses portes avec une vision : créer un sanctuaire de beauté alliant luxe et accessibilité." },
        { year: "2025", title: "L'Expansion", desc: "Notre équipe d'expertes grandit, apportant de nouvelles techniques et une passion renouvelée pour l'art capillaire." },
        { year: "2025", title: "La Reconnaissance", desc: "Rosé Reverie devient une référence locale, reconnue pour son excellence et son attention aux moindres détails." }
      ]
    },
    services: {
      label: "Nos Services",
      title1: "L'art de la ",
      title2: "beauté",
      desc: "Chaque service est une invitation à vous révéler, avec soin et passion.",
      btn: "Réserver",
      items: [
        { name: "Coupe de Cheveux", nameEn: "Haircut", desc: "Des coupes modernes et élégantes, conçues pour refléter votre personnalité unique. Réalisées avec une précision artistique par nos experts." },
        { name: "Coiffure & Style", nameEn: "Styling", desc: "Transformez vos cheveux en une œuvre d'art. Pour chaque occasion, nos experts subliment votre beauté naturelle." },
        { name: "Coloration", nameEn: "Color", desc: "Techniques de pointe et produits haut de gamme pour des couleurs vibrantes, durables et parfaitement adaptées à votre teint." }
      ]
    },
    videos: {
      label: "Nos Vidéos",
      title1: "Découvrez notre ",
      title2: "univers",
      items: [
        { title: "Transformation", subtitle: "Avant / Après" },
        { title: "Soin Profond", subtitle: "Technique" },
        { title: "Coloration", subtitle: "Balayage" }
      ]
    },
    team: {
      label: "Notre Équipe",
      title1: "Les ",
      title2: "Artistes",
      desc: "Chez Rosé Reverie, nous croyons que chaque individu est unique. Notre équipe dévouée est là pour révéler votre élégance naturelle, avec passion et expertise.",
      ctaTitle: "Une expérience beauté inoubliable vous attend.",
      ctaBtn: "Prendre rendez-vous",
      members: [
        { role: "Styliste Capillaire", specialty: "Balayage & Coloration" },
        { role: "Styliste Capillaire", specialty: "Coupe & Coiffure" },
        { role: "Spécialiste des Ongles", specialty: "Manucure & Nail Art" }
      ]
    },
    testimonials: {
      label: "Témoignages",
      title1: "Ce qu'elles disent ",
      title2: "de nous",
      reviews: [
        { role: "Cliente fidèle", comment: "Une expérience incroyable ! Mes cheveux n'ont jamais été aussi beaux. Je recommande vivement Rosé Reverie à toutes mes amies." },
        { role: "Client depuis l'ouverture", comment: "Le service est impeccable, et l'équipe est vraiment talentueuse. Un salon d'exception qui mérite amplement sa réputation." },
        { role: "Cliente régulière", comment: "Je suis émerveillée par le professionnalisme et l'attention aux détails. Chaque visite est un vrai moment de luxe et de bien-être." }
      ]
    },
    booking: {
      label: "Contact & Réservation",
      title1: "Prenez ",
      title2: "rendez-vous",
      desc: "Votre expérience chez Rosé Reverie commence ici. Réservez votre moment de détente.",
      step1: "1. Service",
      step2: "2. Date & Heure",
      step3: "3. Vos Coordonnées",
      selectService: "Sélectionnez un service",
      selectDate: "Choisissez une date",
      selectTime: "Choisissez l'heure",
      name: "Votre Nom",
      email: "E-mail",
      confirm: "Confirmer la réservation",
      successTitle: "Réservation Confirmée !",
      successDesc: "Nous vous attendons avec impatience. Un email de confirmation vous sera envoyé.",
      newBooking: "Nouvelle réservation",
      back: "Retour",
      next: "Suivant",
      serviceLabel: "Service:",
      dateLabel: "Date:",
      at: "à",
      servicesList: ["Coupe & Coiffage", "Coloration Complète", "Balayage Signature", "Soin Profond", "Manucure Classique"]
    },
    footer: {
      desc: "L'élégance dans chaque détail. Un sanctuaire de beauté où l'art et le luxe se rencontrent pour vous sublimer.",
      nav: "Navigation",
      contact: "Contact",
      rights: "Tous droits réservés."
    },
    contact: {
      label: "Contact & Réservation",
      title1: "Prenez ",
      title2: "rendez-vous",
      desc: "Votre expérience chez Rosé Reverie commence ici. Laissez-nous un message et nous vous répondrons dans les plus brefs délais.",
      emailLabel: "Email",
      phoneLabel: "Téléphone",
      addressLabel: "Adresse",
      followUs: "Nous suivre",
      nameLabel: "Votre Nom",
      namePlaceholder: "Sophie Martin",
      emailPlaceholder: "sophie@exemple.com",
      messageLabel: "Message",
      messagePlaceholder: "Partagez votre demande ou expérience...",
      send: "Envoyer le message",
      responseTime: "Réponse sous 24h",
      successTitle: "Merci !",
      successDesc: "Votre message a été envoyé. Nous vous répondrons très bientôt."
    }
  },
  en: {
    nav: { about: "About", services: "Services", team: "The Team", contact: "Contact", book: "Book Now", lang: "EN" },
    hero: {
      eyebrow: "Beauty & Hair Salon",
      desc: "Elegance in every detail. A beauty sanctuary where every visit becomes an unforgettable experience.",
      cta1: "Our services",
      cta2: "Our story",
      est: "Est.",
      sat: "Satisfaction",
      exp: "Experts"
    },
    about: {
      label: "About Us",
      title1: "Who we ",
      title2: "are",
      p1: "At Rosé Reverie, we are passionate about the art of revealing your natural beauty. Our team of experienced professionals is dedicated to offering personalized services that will leave you feeling confident and revitalized.",
      p2: "Founded in 2025, our salon is a sanctuary for those seeking premium beauty treatments in a serene and welcoming environment. We believe in using the best products and the latest techniques.",
      quote: "Every visitor deserves to feel unique, elegant, and extraordinary.",
      btn: "Discover our services",
      stat: "Satisfaction"
    },
    history: {
      label: "Our History & Mission",
      title1: "Our ",
      title2: "History",
      p1: "Founded in 2025, Rosé Reverie was born from a deep passion for the art of beauty and the desire to create a space where every client feels unique and valued.",
      quote: "We aspire to become a leader in the beauty industry, highlighting values of inclusivity and well-being.",
      stats: { sat: "Satisfaction", exp: "Experts", passion: "Passion" },
      milestones: [
        { year: "2025", title: "The Foundation", desc: "Rosé Reverie opens its doors with a vision: to create a beauty sanctuary combining luxury and accessibility." },
        { year: "2025", title: "The Expansion", desc: "Our team of experts grows, bringing new techniques and renewed passion for hair art." },
        { year: "2025", title: "The Recognition", desc: "Rosé Reverie becomes a local reference, known for its excellence and attention to the finest details." }
      ]
    },
    services: {
      label: "Our Services",
      title1: "The art of ",
      title2: "beauty",
      desc: "Each service is an invitation to reveal yourself, with care and passion.",
      btn: "Book",
      items: [
        { name: "Haircut", nameEn: "Haircut", desc: "Modern and elegant cuts, designed to reflect your unique personality. Created with artistic precision by our experts." },
        { name: "Styling", nameEn: "Styling", desc: "Transform your hair into a work of art. For any occasion, our experts enhance your natural beauty." },
        { name: "Color", nameEn: "Color", desc: "Cutting-edge techniques and premium products for vibrant, long-lasting colors perfectly suited to your complexion." }
      ]
    },
    videos: {
      label: "Our Videos",
      title1: "Discover our ",
      title2: "universe",
      items: [
        { title: "Transformation", subtitle: "Before / After" },
        { title: "Deep Treatment", subtitle: "Technique" },
        { title: "Color", subtitle: "Balayage" }
      ]
    },
    team: {
      label: "Our Team",
      title1: "The ",
      title2: "Artists",
      desc: "At Rosé Reverie, we believe every individual is unique. Our dedicated team is here to reveal your natural elegance with passion and expertise.",
      ctaTitle: "An unforgettable beauty experience awaits you.",
      ctaBtn: "Book an appointment",
      members: [
        { role: "Hair Stylist", specialty: "Balayage & Color" },
        { role: "Hair Stylist", specialty: "Cut & Styling" },
        { role: "Nail Specialist", specialty: "Manicure & Nail Art" }
      ]
    },
    testimonials: {
      label: "Testimonials",
      title1: "What they say ",
      title2: "about us",
      reviews: [
        { role: "Loyal Client", comment: "An incredible experience! My hair has never looked so beautiful. I highly recommend Rosé Reverie to all my friends." },
        { role: "Client since opening", comment: "The service is flawless, and the team is truly talented. An exceptional salon that fully deserves its reputation." },
        { role: "Regular Client", comment: "I am amazed by the professionalism and attention to detail. Every visit is a true moment of luxury and well-being." }
      ]
    },
    booking: {
      label: "Contact & Booking",
      title1: "Book an ",
      title2: "appointment",
      desc: "Your experience at Rosé Reverie starts here. Book your moment of relaxation.",
      step1: "1. Service",
      step2: "2. Date & Time",
      step3: "3. Your Details",
      selectService: "Select a service",
      selectDate: "Choose a date",
      selectTime: "Choose time",
      name: "Your Name",
      email: "Email",
      confirm: "Confirm booking",
      successTitle: "Booking Confirmed!",
      successDesc: "We look forward to seeing you. A confirmation email will be sent shortly.",
      newBooking: "New booking",
      back: "Back",
      next: "Next",
      serviceLabel: "Service:",
      dateLabel: "Date:",
      at: "at",
      servicesList: ["Cut & Styling", "Full Color", "Signature Balayage", "Deep Treatment", "Classic Manicure"]
    },
    footer: {
      desc: "Elegance in every detail. A beauty sanctuary where art and luxury meet to sublimate you.",
      nav: "Navigation",
      contact: "Contact",
      rights: "All rights reserved."
    },
    contact: {
      label: "Contact & Booking",
      title1: "Book an ",
      title2: "appointment",
      desc: "Your experience at Rosé Reverie starts here. Leave us a message and we will reply as soon as possible.",
      emailLabel: "Email",
      phoneLabel: "Phone",
      addressLabel: "Address",
      followUs: "Follow us",
      nameLabel: "Your Name",
      namePlaceholder: "Sophie Martin",
      emailPlaceholder: "sophie@example.com",
      messageLabel: "Message",
      messagePlaceholder: "Share your request or experience...",
      send: "Send message",
      responseTime: "Response within 24h",
      successTitle: "Thank you!",
      successDesc: "Your message has been sent. We will get back to you very soon."
    }
  },
  es: {
    nav: { about: "Nosotros", services: "Servicios", team: "El Equipo", contact: "Contacto", book: "Reservar", lang: "ES" },
    hero: {
      eyebrow: "Salón de Belleza y Peluquería",
      desc: "Elegancia en cada detalle. Un santuario de belleza donde cada visita se convierte en una experiencia inolvidable.",
      cta1: "Servicios",
      cta2: "Historia",
      est: "Fundado",
      sat: "Satisfacción",
      exp: "Expertas"
    },
    about: {
      label: "Sobre Nosotros",
      title1: "Quiénes ",
      title2: "somos",
      p1: "En Rosé Reverie, nos apasiona el arte de revelar tu belleza natural. Nuestro equipo de profesionales experimentadas se dedica a ofrecer servicios personalizados que te harán sentir segura y revitalizada.",
      p2: "Fundado en 2025, nuestro salón es un santuario para quienes buscan tratamientos de belleza de primera calidad en un entorno sereno y acogedor. Creemos en el uso de los mejores productos y las técnicas más recientes.",
      quote: "Cada visitante merece sentirse único, elegante y extraordinario.",
      btn: "Descubrir nuestros servicios",
      stat: "Satisfacción"
    },
    history: {
      label: "Nuestra Historia y Misión",
      title1: "Nuestra ",
      title2: "Historia",
      p1: "Fundado en 2025, Rosé Reverie nació de una profunda pasión por el arte de la belleza y el deseo de crear un espacio donde cada cliente se sienta único y valorado.",
      quote: "Aspiramos a convertirnos en líderes de la industria de la belleza, destacando los valores de inclusividad y bienestar.",
      stats: { sat: "Satisfacción", exp: "Expertas", passion: "Pasión" },
      milestones: [
        { year: "2025", title: "La Fundación", desc: "Rosé Reverie abre sus puertas con una visión: crear un santuario de belleza combinando lujo y accesibilidad." },
        { year: "2025", title: "La Expansión", desc: "Nuestro equipo de expertas crece, aportando nuevas técnicas y una pasión renovada por el arte capilar." },
        { year: "2025", title: "El Reconocimiento", desc: "Rosé Reverie se convierte en una referencia local, conocida por su excelencia y atención a los más finos detalles." }
      ]
    },
    services: {
      label: "Nuestros Servicios",
      title1: "El arte de la ",
      title2: "belleza",
      desc: "Cada servicio es una invitación a revelarte, con cuidado y pasión.",
      btn: "Reservar",
      items: [
        { name: "Corte de Cabello", nameEn: "Haircut", desc: "Cortes modernos y elegantes, diseñados para reflejar tu personalidad única. Creados con precisión artística por nuestras expertas." },
        { name: "Peinado y Estilo", nameEn: "Styling", desc: "Transforma tu cabello en una obra de arte. Para cualquier ocasión, nuestras expertas realzan tu belleza natural." },
        { name: "Coloración", nameEn: "Color", desc: "Técnicas de vanguardia y productos de primera calidad para colores vibrantes, duraderos y perfectamente adaptados a tu tono de piel." }
      ]
    },
    videos: {
      label: "Nuestros Videos",
      title1: "Descubre nuestro ",
      title2: "universo",
      items: [
        { title: "Transformación", subtitle: "Antes / Después" },
        { title: "Tratamiento Profundo", subtitle: "Técnica" },
        { title: "Coloración", subtitle: "Balayage" }
      ]
    },
    team: {
      label: "Nuestro Equipo",
      title1: "Las ",
      title2: "Artistas",
      desc: "En Rosé Reverie, creemos que cada individuo es único. Nuestro equipo dedicado está aquí para revelar tu elegancia natural con pasión y experiencia.",
      ctaTitle: "Una experiencia de belleza inolvidable te espera.",
      ctaBtn: "Reservar una cita",
      members: [
        { role: "Estilista Capilar", specialty: "Balayage y Coloración" },
        { role: "Estilista Capilar", specialty: "Corte y Peinado" },
        { role: "Especialista en Uñas", specialty: "Manicura y Nail Art" }
      ]
    },
    testimonials: {
      label: "Testimonios",
      title1: "Lo que dicen ",
      title2: "de nosotros",
      reviews: [
        { role: "Clienta Fiel", comment: "¡Una experiencia increíble! Mi cabello nunca se ha visto tan hermoso. Recomiendo Rosé Reverie a todas mis amigas." },
        { role: "Clienta desde la apertura", comment: "El servicio es impecable y el equipo tiene mucho talento. Un salón excepcional que merece plenamente su reputación." },
        { role: "Clienta Regular", comment: "Estoy maravillada por la profesionalidad y atención a los detalles. Cada visita es un verdadero momento de lujo y bienestar." }
      ]
    },
    booking: {
      label: "Contacto y Reservas",
      title1: "Reserva tu ",
      title2: "cita",
      desc: "Tu experiencia en Rosé Reverie comienza aquí. Reserva tu momento de relajación.",
      step1: "1. Servicio",
      step2: "2. Fecha y Hora",
      step3: "3. Tus Datos",
      selectService: "Selecciona un servicio",
      selectDate: "Elige una fecha",
      selectTime: "Elige la hora",
      name: "Tu Nombre",
      email: "Correo",
      confirm: "Confirmar reserva",
      successTitle: "¡Reserva Confirmada!",
      successDesc: "Te esperamos con ansias. Recibirás un correo de confirmación pronto.",
      newBooking: "Nueva reserva",
      back: "Atrás",
      next: "Siguiente",
      serviceLabel: "Servicio:",
      dateLabel: "Fecha:",
      at: "a las",
      servicesList: ["Corte y Peinado", "Coloración Completa", "Balayage Signature", "Tratamiento Profundo", "Manicura Clásica"]
    },
    footer: {
      desc: "Elegancia en cada detalle. Un santuario de belleza donde el arte y el lujo se unen para resaltarte.",
      nav: "Navegación",
      contact: "Contacto",
      rights: "Todos los derechos reservados."
    },
    contact: {
      label: "Contacto y Reservas",
      title1: "Reserva tu ",
      title2: "cita",
      desc: "Tu experiencia en Rosé Reverie comienza aquí. Déjanos un mensaje y te responderemos lo antes posible.",
      emailLabel: "Email",
      phoneLabel: "Teléfono",
      addressLabel: "Dirección",
      followUs: "Síguenos",
      nameLabel: "Tu Nombre",
      namePlaceholder: "Sophie Martin",
      emailPlaceholder: "sophie@ejemplo.com",
      messageLabel: "Mensaje",
      messagePlaceholder: "Comparte tu solicitud o experiencia...",
      send: "Enviar mensaje",
      responseTime: "Respuesta en 24h",
      successTitle: "¡Gracias!",
      successDesc: "Tu mensaje ha sido enviado. Te responderemos muy pronto."
    }
  }
};
