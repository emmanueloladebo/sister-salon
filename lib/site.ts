export const SITE = {
  name: "The Salon Sisters NG",
  brandLine: "A DEOLASANNI Brand. Hair. Café. Community.",
  handle: "@thesalonsisters.ng",
  address: "No 1 Ayigoro, Lekki",
  mapQuery: "No 1 Ayigoro, Lekki, Lagos",
  mapEmbedUrl:
    "https://maps.google.com/maps?q=No%201%20Ayigoro%2C%20Lekki%2C%20Lagos&t=&z=16&ie=UTF8&iwloc=&output=embed",
  mapLinkUrl:
    "https://www.google.com/maps/search/?api=1&query=No+1+Ayigoro+Lekki+Lagos",
  salonHours: "Open 8am to 8pm daily (appointments beyond walk-in hours with prior booking)",
  cafeHours: "Open every day, 9am to 7pm",
  phoneDisplay: "09164341090",
  bookingUrl: "/book",
  kindlyBookUrl: "https://kindlybook.me/TheSalonSistersNG",
  instagramUrl: "https://www.instagram.com/thesalonsisters.ng/",
  cafeMenuUrl:
    "https://drive.google.com/file/d/1mm-DtyLkcV_wupSlfhmmjLevwmGcylFM/view?usp=drivesdk",
  whatsappUrl: "https://wa.me/2349164341090",
} as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/shop", label: "Shop" },
  { href: "/cafe", label: "TSS Café" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
] as const;

export type HomeServiceCard = {
  slug: string;
  name: string;
  description: string;
  image: string;
  alt: string;
};

export const HOME_SERVICES: HomeServiceCard[] = [
  {
    slug: "healthy-hair",
    name: "Healthy Hair",
    description:
      "Care and treatments focused on keeping your natural hair neat and strong.",
    image: "/images/ponytail-sleek.jpg",
    alt: "Healthy sleek hair finish at The Salon Sisters NG",
  },
  {
    slug: "installs",
    name: "Installs",
    description:
      "Clean, flat lace installs styled to fit your face and last through the week.",
    image: "/images/install-straight.jpg",
    alt: "Sleek center-part install at The Salon Sisters NG",
  },
  {
    slug: "wig-services",
    name: "Wig Services",
    description:
      "Wig prep, styling, and refresh done carefully inside the salon.",
    image: "/images/wig-bob.jpg",
    alt: "Chocolate-brown wavy bob wig install at The Salon Sisters NG",
  },
  {
    slug: "sew-in",
    name: "Sew-In",
    description:
      "Secure, smooth sew-ins built for comfort and a neat everyday finish.",
    image: "/images/install-ginger.jpg",
    alt: "Copper-ginger body-wave sew-in install at The Salon Sisters NG",
  },
  {
    slug: "braids",
    name: "Braids",
    description:
      "Neat stitch braids, cornrows, and braided updos for adults and kids.",
    image: "/images/braids-heart.jpg",
    alt: "Heart-parted cornrow braids into a curly bun at The Salon Sisters NG",
  },
  {
    slug: "ponytail",
    name: "Ponytail",
    description:
      "Sleek high or low ponytails, straight or curled, ready for any outing.",
    image: "/images/ponytail-holiday.jpg",
    alt: "High sleek curled ponytail at The Salon Sisters NG",
  },
];

export type GalleryItem = {
  src: string;
  alt: string;
  label: string;
  category: "Braids" | "Installs" | "Wigs" | "Ponytails" | "Café";
};

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    src: "/images/braids-wavy.jpg",
    alt: "Side-parted cornrow braids into wavy lengths",
    label: "Cornrow Braids",
    category: "Braids",
  },
  {
    src: "/images/braids-heart.jpg",
    alt: "Heart-parted cornrow braids into a curly bun",
    label: "Heart-Parted Braids",
    category: "Braids",
  },
  {
    src: "/images/braids-updo.jpg",
    alt: "Side-parted sleek braided updo",
    label: "Braided Updo",
    category: "Braids",
  },
  {
    src: "/images/install-straight.jpg",
    alt: "Long sleek center-part install",
    label: "Sleek Straight Install",
    category: "Installs",
  },
  {
    src: "/images/install-ginger.jpg",
    alt: "Copper-ginger body-wave lace frontal install",
    label: "Ginger Body Wave",
    category: "Installs",
  },
  {
    src: "/images/wig-bob.jpg",
    alt: "Chocolate-brown wavy bob wig install",
    label: "Wavy Bob Wig",
    category: "Wigs",
  },
  {
    src: "/images/ponytail-holiday.jpg",
    alt: "High sleek curled ponytail",
    label: "Curled High Ponytail",
    category: "Ponytails",
  },
  {
    src: "/images/ponytail-sleek.jpg",
    alt: "Sleek straight brown ponytail",
    label: "Sleek Straight Ponytail",
    category: "Ponytails",
  },
  {
    src: "/images/tss-cafe.jpg",
    alt: "Guest relaxing with a drink at TSS Café",
    label: "TSS Café Lounge",
    category: "Café",
  },
];

export const FAQS = [
  {
    question: "What are your opening hours?",
    answer:
      "Walk-in hours are 8am to 8pm daily, with appointments available outside walk-in hours by prior booking. TSS Café, the sit-out lounge, is open every day from 9am to 7pm.",
  },
  {
    question: "How do I book an appointment?",
    answer:
      "Tap any Book button on this website to choose your service, pick your stylist, select an available time slot, and confirm in under two minutes — no account needed.",
  },
  {
    question: "Where are you located?",
    answer:
      "You can find us at No 1 Ayigoro, Lekki. Use the map on our Contact page to get directions straight to the door.",
  },
  {
    question: "How can I check the TSS Café menu?",
    answer:
      "Visit the TSS Café page for our menu and opening hours, or open our Google Drive menu directly. You can also message us on WhatsApp at 09164341090.",
  },
  {
    question: "Where can I see service prices?",
    answer:
      "Service prices and durations are shown right inside our Services and Booking pages as they are updated by the salon. For anything unlisted, message us on WhatsApp at 09164341090.",
  },
] as const;
