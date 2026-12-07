import type { ServiceId } from "@/data/services";

export type Locale = "fr" | "en" | "es";

export interface ServiceCopy {
  name: string;
  subtitle: string;
  desc: string;
}

export interface Dictionary {
  nav: {
    about: string;
    services: string;
    team: string;
    booking: string;
    book: string;
    lang: string;
    menuLabel: string;
    openMenu: string;
    closeMenu: string;
    mainNavLabel: string;
    languageLabel: string;
  };
  hero: {
    eyebrow: string;
    desc: string;
    cta1: string;
    cta2: string;
    est: string;
    estBadgeTitle: string;
    estBadgeSub: string;
    sat: string;
    exp: string;
    scroll: string;
    imageAlt: string;
  };
  about: {
    label: string;
    title1: string;
    title2: string;
    p1: string;
    p2: string;
    quote: string;
    btn: string;
    stat: string;
    mainImageAlt: string;
    detailImageAlt: string;
  };
  history: {
    label: string;
    title1: string;
    title2: string;
    p1: string;
    quote: string;
    stats: { sat: string; exp: string; passion: string };
    milestones: { year: string; title: string; desc: string }[];
  };
  services: {
    label: string;
    title1: string;
    title2: string;
    desc: string;
    btn: string;
    bookAriaPrefix: string;
    catalog: Record<ServiceId, ServiceCopy>;
  };
  videos: {
    label: string;
    title1: string;
    title2: string;
    goToSlide: string;
    items: { title: string; subtitle: string; ariaLabel: string }[];
  };
  team: {
    label: string;
    title1: string;
    title2: string;
    desc: string;
    ctaTitle: string;
    ctaBtn: string;
    goToSlide: string;
    members: { role: string; specialty: string }[];
  };
  testimonials: {
    label: string;
    title1: string;
    title2: string;
    goToSlide: string;
    ratingAriaLabel: string;
    reviews: { role: string; comment: string }[];
  };
  booking: {
    label: string;
    title1: string;
    title2: string;
    desc: string;
    step1: string;
    step2: string;
    step3: string;
    stepCounter: string;
    selectService: string;
    selectDate: string;
    dateInputLabel: string;
    selectTime: string;
    name: string;
    namePlaceholder: string;
    email: string;
    emailPlaceholder: string;
    confirm: string;
    successTitle: string;
    successDesc: string;
    demoNote: string;
    newBooking: string;
    back: string;
    next: string;
    serviceLabel: string;
    dateLabel: string;
    at: string;
  };
  footer: {
    desc: string;
    nav: string;
    contact: string;
    rights: string;
    demoNotice: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  fr: {
    nav: {
      about: "À propos",
      services: "Services",
      team: "L'Équipe",
      booking: "Rendez-vous",
      book: "Réserver",
      lang: "FR",
      menuLabel: "Menu Principal",
      openMenu: "Ouvrir le menu",
      closeMenu: "Fermer le menu",
      mainNavLabel: "Navigation principale",
      languageLabel: "Choisir la langue",
    },
    hero: {
      eyebrow: "Salon de Beauté & Coiffure",
      desc: "L'élégance dans chaque détail. Un sanctuaire de beauté où chaque visite devient une expérience inoubliable.",
      cta1: "Nos services",
      cta2: "Notre histoire",
      est: "Fondé",
      estBadgeTitle: "Fondé",
      estBadgeSub: "2025 · Maison",
      sat: "Satisfaction",
      exp: "Expertes",
      scroll: "Défiler",
      imageAlt: "Rosé Reverie — Élégance et coiffure haute couture",
    },
    about: {
      label: "À Propos de Nous",
      title1: "Qui sommes-",
      title2: "nous",
      p1: "Chez Rosé Reverie, nous sommes passionnés par l'art de révéler votre beauté naturelle. Notre équipe de professionnelles expérimentées s'engage à vous offrir des services personnalisés qui vous laisseront confiante et revitalisée.",
      p2: "Fondé en 2025, notre salon est un sanctuaire pour celles qui recherchent des soins beauté haut de gamme dans un environnement serein et accueillant. Nous croyons en l'utilisation des meilleurs produits et des dernières techniques.",
      quote: "Chaque visiteur mérite de se sentir unique, élégant et extraordinaire.",
      btn: "Découvrir nos services",
      stat: "Satisfaction",
      mainImageAlt: "Intérieur et ambiance du salon Rosé Reverie",
      detailImageAlt: "Détail coiffure et coloration Rosé Reverie",
    },
    history: {
      label: "Notre Histoire & Mission",
      title1: "Notre ",
      title2: "Histoire",
      p1: "Fondé en 2025, Rosé Reverie est né d'une passion profonde pour l'art de la beauté et du désir de créer un espace où chaque cliente se sent unique et valorisée.",
      quote: "Nous aspirons à devenir un leader dans l'industrie de la beauté, en mettant en avant des valeurs d'inclusivité et de bien-être.",
      stats: { sat: "Satisfaction", exp: "Expertes", passion: "Passion" },
      milestones: [
        {
          year: "2025",
          title: "La Fondation",
          desc: "Rosé Reverie ouvre ses portes avec une vision : créer un sanctuaire de beauté alliant luxe et accessibilité.",
        },
        {
          year: "2025",
          title: "L'Expansion",
          desc: "Notre équipe d'expertes grandit, apportant de nouvelles techniques et une passion renouvelée pour l'art capillaire.",
        },
        {
          year: "2025",
          title: "La Reconnaissance",
          desc: "Rosé Reverie devient une référence locale, reconnue pour son excellence et son attention aux moindres détails.",
        },
      ],
    },
    services: {
      label: "Nos Services",
      title1: "L'art de la ",
      title2: "beauté",
      desc: "Chaque service est une invitation à vous révéler, avec soin et passion.",
      btn: "Réserver",
      bookAriaPrefix: "Réserver le service",
      catalog: {
        haircut: {
          name: "Coupe de Cheveux",
          subtitle: "Haircut",
          desc: "Des coupes modernes et élégantes, conçues pour refléter votre personnalité unique. Réalisées avec une précision artistique par nos experts.",
        },
        styling: {
          name: "Coiffure & Style",
          subtitle: "Styling",
          desc: "Transformez vos cheveux en une œuvre d'art. Pour chaque occasion, nos experts subliment votre beauté naturelle.",
        },
        color: {
          name: "Coloration & Balayage",
          subtitle: "Color",
          desc: "Techniques de pointe et produits haut de gamme pour des couleurs vibrantes, durables et parfaitement adaptées à votre teint.",
        },
        "deep-treatment": {
          name: "Soin Profond",
          subtitle: "Treatment",
          desc: "Rituels capillaires réparateurs et hydratants sur mesure pour redonner éclat, souplesse et vitalité.",
        },
        manicure: {
          name: "Manucure Classique",
          subtitle: "Nail Care",
          desc: "Soin délicat des mains et des ongles avec finitions impeccables et produits professionnels.",
        },
      },
    },
    videos: {
      label: "Nos Vidéos",
      title1: "Découvrez notre ",
      title2: "univers",
      goToSlide: "Voir la vidéo",
      items: [
        {
          title: "Transformation",
          subtitle: "Avant / Après",
          ariaLabel: "Vidéo de transformation capillaire avant et après",
        },
        {
          title: "Soin Profond",
          subtitle: "Technique",
          ariaLabel: "Vidéo de technique de soin capillaire profond",
        },
        {
          title: "Coloration",
          subtitle: "Balayage",
          ariaLabel: "Vidéo de coloration et balayage",
        },
      ],
    },
    team: {
      label: "Notre Équipe",
      title1: "Les ",
      title2: "Artistes",
      desc: "Chez Rosé Reverie, nous croyons que chaque individu est unique. Notre équipe dévouée est là pour révéler votre élégance naturelle, avec passion et expertise.",
      ctaTitle: "Une expérience beauté inoubliable vous attend.",
      ctaBtn: "Prendre rendez-vous",
      goToSlide: "Voir le membre",
      members: [
        { role: "Styliste Capillaire", specialty: "Balayage & Coloration" },
        { role: "Styliste Capillaire", specialty: "Coupe & Coiffure" },
        { role: "Spécialiste des Ongles", specialty: "Manucure & Nail Art" },
      ],
    },
    testimonials: {
      label: "Témoignages",
      title1: "Ce qu'elles disent ",
      title2: "de nous",
      goToSlide: "Voir le témoignage",
      ratingAriaLabel: "Note de 5 sur 5 étoiles",
      reviews: [
        {
          role: "Cliente fidèle",
          comment: "Une expérience incroyable ! Mes cheveux n'ont jamais été aussi beaux. Je recommande vivement Rosé Reverie à toutes mes amies.",
        },
        {
          role: "Client depuis l'ouverture",
          comment: "Le service est impeccable, et l'équipe est vraiment talentueuse. Un salon d'exception qui mérite amplement sa réputation.",
        },
        {
          role: "Cliente régulière",
          comment: "Je suis émerveillée par le professionnalisme et l'attention aux détails. Chaque visite est un vrai moment de luxe et de bien-être.",
        },
      ],
    },
    booking: {
      label: "Réservation",
      title1: "Prenez ",
      title2: "rendez-vous",
      desc: "Votre expérience chez Rosé Reverie commence ici. Réservez votre moment de détente.",
      step1: "1. Service",
      step2: "2. Date & Heure",
      step3: "3. Vos Coordonnées",
      stepCounter: "Étape",
      selectService: "Sélectionnez un service",
      selectDate: "Choisissez une date",
      dateInputLabel: "Date souhaitée",
      selectTime: "Choisissez l'heure",
      name: "Votre Nom",
      namePlaceholder: "Sophie Martin",
      email: "E-mail",
      emailPlaceholder: "sophie@exemple.com",
      confirm: "Envoyer la demande",
      successTitle: "Demande Enregistrée",
      successDesc: "Votre sélection a bien été préparée. Dans cette version de démonstration, aucun rendez-vous réel n'est créé ni envoyé par e-mail.",
      demoNote: "Aperçu interactif — la réservation en ligne sera connectée prochainement.",
      newBooking: "Nouvelle demande",
      back: "Retour",
      next: "Suivant",
      serviceLabel: "Service :",
      dateLabel: "Date :",
      at: "à",
    },
    footer: {
      desc: "L'élégance dans chaque détail. Un sanctuaire de beauté où l'art et le luxe se rencontrent pour vous sublimer.",
      nav: "Navigation",
      contact: "Contact",
      rights: "Tous droits réservés.",
      demoNotice: "Site vitrine de démonstration.",
    },
  },
  en: {
    nav: {
      about: "About",
      services: "Services",
      team: "The Team",
      booking: "Booking",
      book: "Book Now",
      lang: "EN",
      menuLabel: "Main Menu",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      mainNavLabel: "Main navigation",
      languageLabel: "Select language",
    },
    hero: {
      eyebrow: "Beauty & Hair Salon",
      desc: "Elegance in every detail. A beauty sanctuary where every visit becomes an unforgettable experience.",
      cta1: "Our services",
      cta2: "Our story",
      est: "Est.",
      estBadgeTitle: "Est.",
      estBadgeSub: "2025 · Maison",
      sat: "Satisfaction",
      exp: "Experts",
      scroll: "Scroll",
      imageAlt: "Rosé Reverie — Editorial hair and beauty",
    },
    about: {
      label: "About Us",
      title1: "Who we ",
      title2: "are",
      p1: "At Rosé Reverie, we are passionate about the art of revealing your natural beauty. Our team of experienced professionals is dedicated to offering personalized services that will leave you feeling confident and revitalized.",
      p2: "Founded in 2025, our salon is a sanctuary for those seeking premium beauty treatments in a serene and welcoming environment. We believe in using the best products and the latest techniques.",
      quote: "Every visitor deserves to feel unique, elegant, and extraordinary.",
      btn: "Discover our services",
      stat: "Satisfaction",
      mainImageAlt: "Rosé Reverie salon atmosphere",
      detailImageAlt: "Rosé Reverie hair styling and color detail",
    },
    history: {
      label: "Our History & Mission",
      title1: "Our ",
      title2: "History",
      p1: "Founded in 2025, Rosé Reverie was born from a deep passion for the art of beauty and the desire to create a space where every client feels unique and valued.",
      quote: "We aspire to become a leader in the beauty industry, highlighting values of inclusivity and well-being.",
      stats: { sat: "Satisfaction", exp: "Experts", passion: "Passion" },
      milestones: [
        {
          year: "2025",
          title: "The Foundation",
          desc: "Rosé Reverie opens its doors with a vision: to create a beauty sanctuary combining luxury and accessibility.",
        },
        {
          year: "2025",
          title: "The Expansion",
          desc: "Our team of experts grows, bringing new techniques and renewed passion for hair art.",
        },
        {
          year: "2025",
          title: "The Recognition",
          desc: "Rosé Reverie becomes a local reference, known for its excellence and attention to the finest details.",
        },
      ],
    },
    services: {
      label: "Our Services",
      title1: "The art of ",
      title2: "beauty",
      desc: "Each service is an invitation to reveal yourself, with care and passion.",
      btn: "Book",
      bookAriaPrefix: "Book service",
      catalog: {
        haircut: {
          name: "Haircut",
          subtitle: "Haircut",
          desc: "Modern and elegant cuts, designed to reflect your unique personality. Created with artistic precision by our experts.",
        },
        styling: {
          name: "Styling",
          subtitle: "Styling",
          desc: "Transform your hair into a work of art. For any occasion, our experts enhance your natural beauty.",
        },
        color: {
          name: "Color & Balayage",
          subtitle: "Color",
          desc: "Cutting-edge techniques and premium products for vibrant, long-lasting colors perfectly suited to your complexion.",
        },
        "deep-treatment": {
          name: "Deep Treatment",
          subtitle: "Treatment",
          desc: "Restorative and hydrating bespoke hair rituals to bring back shine, softness, and vitality.",
        },
        manicure: {
          name: "Classic Manicure",
          subtitle: "Nail Care",
          desc: "Delicate hand and nail care with flawless finishes and professional-grade products.",
        },
      },
    },
    videos: {
      label: "Our Videos",
      title1: "Discover our ",
      title2: "universe",
      goToSlide: "Go to video",
      items: [
        {
          title: "Transformation",
          subtitle: "Before / After",
          ariaLabel: "Before and after hair transformation video",
        },
        {
          title: "Deep Treatment",
          subtitle: "Technique",
          ariaLabel: "Deep hair treatment technique video",
        },
        {
          title: "Color",
          subtitle: "Balayage",
          ariaLabel: "Hair coloring and balayage video",
        },
      ],
    },
    team: {
      label: "Our Team",
      title1: "The ",
      title2: "Artists",
      desc: "At Rosé Reverie, we believe every individual is unique. Our dedicated team is here to reveal your natural elegance with passion and expertise.",
      ctaTitle: "An unforgettable beauty experience awaits you.",
      ctaBtn: "Book an appointment",
      goToSlide: "Go to team member",
      members: [
        { role: "Hair Stylist", specialty: "Balayage & Color" },
        { role: "Hair Stylist", specialty: "Cut & Styling" },
        { role: "Nail Specialist", specialty: "Manicure & Nail Art" },
      ],
    },
    testimonials: {
      label: "Testimonials",
      title1: "What they say ",
      title2: "about us",
      goToSlide: "Go to review",
      ratingAriaLabel: "Rated 5 out of 5 stars",
      reviews: [
        {
          role: "Loyal Client",
          comment: "An incredible experience! My hair has never looked so beautiful. I highly recommend Rosé Reverie to all my friends.",
        },
        {
          role: "Client since opening",
          comment: "The service is flawless, and the team is truly talented. An exceptional salon that fully deserves its reputation.",
        },
        {
          role: "Regular Client",
          comment: "I am amazed by the professionalism and attention to detail. Every visit is a true moment of luxury and well-being.",
        },
      ],
    },
    booking: {
      label: "Booking",
      title1: "Book an ",
      title2: "appointment",
      desc: "Your experience at Rosé Reverie starts here. Book your moment of relaxation.",
      step1: "1. Service",
      step2: "2. Date & Time",
      step3: "3. Your Details",
      stepCounter: "Step",
      selectService: "Select a service",
      selectDate: "Choose a date",
      dateInputLabel: "Preferred date",
      selectTime: "Choose time",
      name: "Your Name",
      namePlaceholder: "Sophie Martin",
      email: "Email",
      emailPlaceholder: "sophie@example.com",
      confirm: "Submit request",
      successTitle: "Request Recorded",
      successDesc: "Your selection has been prepared. In this demonstration preview, no live appointment is created or emailed.",
      demoNote: "Interactive preview — live online booking will be connected in a future phase.",
      newBooking: "New request",
      back: "Back",
      next: "Next",
      serviceLabel: "Service:",
      dateLabel: "Date:",
      at: "at",
    },
    footer: {
      desc: "Elegance in every detail. A beauty sanctuary where art and luxury meet to sublimate you.",
      nav: "Navigation",
      contact: "Contact",
      rights: "All rights reserved.",
      demoNotice: "Demonstration showcase website.",
    },
  },
  es: {
    nav: {
      about: "Nosotros",
      services: "Servicios",
      team: "El Equipo",
      booking: "Reservas",
      book: "Reservar",
      lang: "ES",
      menuLabel: "Menú Principal",
      openMenu: "Abrir menú",
      closeMenu: "Cerrar menú",
      mainNavLabel: "Navegación principal",
      languageLabel: "Seleccionar idioma",
    },
    hero: {
      eyebrow: "Salón de Belleza y Peluquería",
      desc: "Elegancia en cada detalle. Un santuario de belleza donde cada visita se convierte en una experiencia inolvidable.",
      cta1: "Servicios",
      cta2: "Historia",
      est: "Fundado",
      estBadgeTitle: "Fundado",
      estBadgeSub: "2025 · Maison",
      sat: "Satisfacción",
      exp: "Expertas",
      scroll: "Deslizar",
      imageAlt: "Rosé Reverie — Peluquería y belleza editorial",
    },
    about: {
      label: "Sobre Nosotros",
      title1: "Quiénes ",
      title2: "somos",
      p1: "En Rosé Reverie, nos apasiona el arte de revelar tu belleza natural. Nuestro equipo de profesionales experimentadas se dedica a ofrecer servicios personalizados que te harán sentir segura y revitalizada.",
      p2: "Fundado en 2025, nuestro salón es un santuario para quienes buscan tratamientos de belleza de primera calidad en un entorno sereno y acogedor. Creemos en el uso de los mejores productos y las técnicas más recientes.",
      quote: "Cada visitante merece sentirse único, elegante y extraordinario.",
      btn: "Descubrir nuestros servicios",
      stat: "Satisfacción",
      mainImageAlt: "Ambiente del salón Rosé Reverie",
      detailImageAlt: "Detalle de peinado y coloración Rosé Reverie",
    },
    history: {
      label: "Nuestra Historia y Misión",
      title1: "Nuestra ",
      title2: "Historia",
      p1: "Fundado en 2025, Rosé Reverie nació de una profunda pasión por el arte de la belleza y el deseo de crear un espacio donde cada cliente se sienta único y valorado.",
      quote: "Aspiramos a convertirnos en líderes de la industria de la belleza, destacando los valores de inclusividad y bienestar.",
      stats: { sat: "Satisfacción", exp: "Expertas", passion: "Pasión" },
      milestones: [
        {
          year: "2025",
          title: "La Fundación",
          desc: "Rosé Reverie abre sus puertas con una visión: crear un santuario de belleza combinando lujo y accesibilidad.",
        },
        {
          year: "2025",
          title: "La Expansión",
          desc: "Nuestro equipo de expertas crece, aportando nuevas técnicas y una pasión renovada por el arte capilar.",
        },
        {
          year: "2025",
          title: "El Reconocimiento",
          desc: "Rosé Reverie se convierte en una referencia local, conocida por su excelencia y atención a los más finos detalles.",
        },
      ],
    },
    services: {
      label: "Nuestros Servicios",
      title1: "El arte de la ",
      title2: "belleza",
      desc: "Cada servicio es una invitación a revelarte, con cuidado y pasión.",
      btn: "Reservar",
      bookAriaPrefix: "Reservar servicio",
      catalog: {
        haircut: {
          name: "Corte de Cabello",
          subtitle: "Haircut",
          desc: "Cortes modernos y elegantes, diseñados para reflejar tu personalidad única. Creados con precisión artística por nuestras expertas.",
        },
        styling: {
          name: "Peinado y Estilo",
          subtitle: "Styling",
          desc: "Transforma tu cabello en una obra de arte. Para cualquier ocasión, nuestras expertas realzan tu belleza natural.",
        },
        color: {
          name: "Coloración y Balayage",
          subtitle: "Color",
          desc: "Técnicas de vanguardia y productos de primera calidad para colores vibrantes, duraderos y perfectamente adaptados a tu tono de piel.",
        },
        "deep-treatment": {
          name: "Tratamiento Profundo",
          subtitle: "Treatment",
          desc: "Rituales capilares reparadores e hidratantes a medida para devolver brillo, suavidad y vitalidad.",
        },
        manicure: {
          name: "Manicura Clásica",
          subtitle: "Nail Care",
          desc: "Cuidado delicado de manos y uñas con acabados impecables y productos profesionales.",
        },
      },
    },
    videos: {
      label: "Nuestros Videos",
      title1: "Descubre nuestro ",
      title2: "universo",
      goToSlide: "Ir al video",
      items: [
        {
          title: "Transformación",
          subtitle: "Antes / Después",
          ariaLabel: "Video de transformación capilar antes y después",
        },
        {
          title: "Tratamiento Profundo",
          subtitle: "Técnica",
          ariaLabel: "Video de técnica de tratamiento capilar profundo",
        },
        {
          title: "Coloración",
          subtitle: "Balayage",
          ariaLabel: "Video de coloración y balayage",
        },
      ],
    },
    team: {
      label: "Nuestro Equipo",
      title1: "Las ",
      title2: "Artistas",
      desc: "En Rosé Reverie, creemos que cada individuo es único. Nuestro equipo dedicado está aquí para revelar tu elegancia natural con pasión y experiencia.",
      ctaTitle: "Una experiencia de belleza inolvidable te espera.",
      ctaBtn: "Reservar una cita",
      goToSlide: "Ir al integrante",
      members: [
        { role: "Estilista Capilar", specialty: "Balayage y Coloración" },
        { role: "Estilista Capilar", specialty: "Corte y Peinado" },
        { role: "Especialista en Uñas", specialty: "Manicura y Nail Art" },
      ],
    },
    testimonials: {
      label: "Testimonios",
      title1: "Lo que dicen ",
      title2: "de nosotros",
      goToSlide: "Ir al testimonio",
      ratingAriaLabel: "Calificación de 5 de 5 estrellas",
      reviews: [
        {
          role: "Clienta Fiel",
          comment: "¡Una experiencia increíble! Mi cabello nunca se ha visto tan hermoso. Recomiendo Rosé Reverie a todas mis amigas.",
        },
        {
          role: "Clienta desde la apertura",
          comment: "El servicio es impecable y el equipo tiene mucho talento. Un salón excepcional que merece plenamente su reputación.",
        },
        {
          role: "Clienta Regular",
          comment: "Estoy maravillada por la profesionalidad y atención a los detalles. Cada visita es un verdadero momento de lujo y bienestar.",
        },
      ],
    },
    booking: {
      label: "Reservas",
      title1: "Reserva tu ",
      title2: "cita",
      desc: "Tu experiencia en Rosé Reverie comienza aquí. Reserva tu momento de relajación.",
      step1: "1. Servicio",
      step2: "2. Fecha y Hora",
      step3: "3. Tus Datos",
      stepCounter: "Paso",
      selectService: "Selecciona un servicio",
      selectDate: "Elige una fecha",
      dateInputLabel: "Fecha deseada",
      selectTime: "Elige la hora",
      name: "Tu Nombre",
      namePlaceholder: "Sophie Martin",
      email: "Correo",
      emailPlaceholder: "sophie@ejemplo.com",
      confirm: "Enviar solicitud",
      successTitle: "Solicitud Registrada",
      successDesc: "Tu selección ha sido preparada. En esta versión de demostración, no se crea ni envía ninguna cita real por correo.",
      demoNote: "Vista previa interactiva — la reserva en línea se conectará próximamente.",
      newBooking: "Nueva solicitud",
      back: "Atrás",
      next: "Siguiente",
      serviceLabel: "Servicio:",
      dateLabel: "Fecha:",
      at: "a las",
    },
    footer: {
      desc: "Elegancia en cada detalle. Un santuario de belleza donde el arte y el lujo se unen para resaltarte.",
      nav: "Navegación",
      contact: "Contacto",
      rights: "Todos los derechos reservados.",
      demoNotice: "Sitio web de demostración.",
    },
  },
};
