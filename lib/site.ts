export const SITE = {
  name: "The Salon Sisters NG",
  brandLine: "A Deolasanni Brand",
  handle: "@thesalonsisters.ng",
  address: "No 1, Ayinde Goroso, Lekki",
  mapQuery: "No 1, Ayinde Goroso, Lekki, Lagos",
  mapEmbedUrl:
    "https://maps.google.com/maps?q=No%201%2C%20Ayinde%20Goroso%2C%20Lekki%2C%20Lagos&t=&z=16&ie=UTF8&iwloc=&output=embed",
  mapLinkUrl:
    "https://www.google.com/maps/search/?api=1&query=No+1+Ayinde+Goroso+Lekki+Lagos",
  salonHours: "Open 24 hours, Monday to Sunday",
  cafeHours: "Open every day, 9am to 7pm",
  phoneDisplay: "09164341090",
  bookingUrl: "https://kindlybook.me/TheSalonSistersNG",
  instagramUrl: "https://www.instagram.com/thesalonsisters.ng/",
  cafeMenuUrl:
    "https://drive.google.com/file/d/1mm-DtyLkcV_wupSlfhmmjLevwmGcylFM/view?usp=drivesdk",
  whatsappUrl: "https://wa.me/2349164341090",
} as const;

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/cafe", label: "TSS Café" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "Contact" },
] as const;

export type ServiceItem = {
  id: string;
  name: string;
  shortNote: string;
  detail: string;
  image: string;
  alt: string;
};

export const SERVICES: ServiceItem[] = [
  {
    id: "healthy-hair",
    name: "Healthy Hair",
    shortNote:
      "Care and treatments focused on keeping your natural hair neat and strong.",
    detail:
      "Whether you are keeping your hair natural or prepping between styles, our healthy hair care focuses on clean, gentle routines that leave your hair feeling soft and easy to manage.",
    image: "/images/ponytail-sleek.jpg",
    alt: "Healthy sleek hair finish at The Salon Sisters NG",
  },
  {
    id: "installs",
    name: "Installs",
    shortNote:
      "Clean, flat lace installs styled to fit your face and last through the week.",
    detail:
      "Book a neat, secure install finished cleanly inside our Lekki salon. Straight, wavy, or layered — we take the time to lay it properly so it looks right from every angle.",
    image: "/images/install-straight.jpg",
    alt: "Sleek center-part install at The Salon Sisters NG",
  },
  {
    id: "wig-services",
    name: "Wig Services",
    shortNote:
      "Wig prep, styling, and refresh done carefully inside the salon.",
    detail:
      "Bring your wig in for a fresh wash, trim, style, or install prep. It is a simple way to keep your favourite units looking neat and ready to wear.",
    image: "/images/wig-bob.jpg",
    alt: "Chocolate-brown wavy bob wig install at The Salon Sisters NG",
  },
  {
    id: "sew-in",
    name: "Sew-In",
    shortNote:
      "Secure, smooth sew-ins built for comfort and a neat everyday finish.",
    detail:
      "Our sew-ins are done flat and neatly so they sit comfortably and hold up well through workdays, travel, and events.",
    image: "/images/install-ginger.jpg",
    alt: "Copper-ginger body-wave sew-in install at The Salon Sisters NG",
  },
  {
    id: "braids",
    name: "Braids",
    shortNote:
      "Neat stitch braids, cornrows, and braided updos for adults and kids.",
    detail:
      "From clean stitch braids and heart-parted cornrows to braided updos, we handle careful parting and tidy finishes for both adults and younger clients.",
    image: "/images/braids-heart.jpg",
    alt: "Heart-parted cornrow braids into a curly bun at The Salon Sisters NG",
  },
  {
    id: "ponytail",
    name: "Ponytail",
    shortNote:
      "Sleek high or low ponytails, straight or curled, ready for any outing.",
    detail:
      "Choose a sleek high ponytail, curled ends, or a classic smooth finish. Great for quick outings, celebrations, or a clean everyday look.",
    image: "/images/ponytail-holiday.jpg",
    alt: "High sleek curled ponytail at The Salon Sisters NG",
  },
];

export const CAFE_MENU_PLACEHOLDERS = [
  {
    title: "Drinks",
    description: "Check exact options & prices in-store or on the Drive menu.",
    rows: [
      { name: "Iced Latte", price: "In-store" },
      { name: "Chapman", price: "In-store" },
      { name: "Fresh Orange Juice", price: "In-store" },
      { name: "Fruit Smoothie", price: "In-store" },
    ],
  },
  {
    title: "Food & Light Bites",
    description: "Check exact options & prices in-store or on the Drive menu.",
    rows: [
      { name: "Chicken Sandwich", price: "In-store" },
      { name: "Waffles & Syrup", price: "In-store" },
      { name: "Meat Pie", price: "In-store" },
      { name: "Small Chops", price: "In-store" },
    ],
  },
  {
    title: "Extras",
    description: "Check exact options & prices in-store or on the Drive menu.",
    rows: [
      { name: "Bottled Water", price: "In-store" },
      { name: "Extra Syrup", price: "In-store" },
      { name: "Takeaway Pack", price: "In-store" },
    ],
  },
] as const;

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
    question: "Are you really open 24 hours?",
    answer:
      "Yes. The hair salon is open 24 hours, Monday to Sunday. TSS Café, the sit-out lounge, is open every day from 9am to 7pm.",
  },
  {
    question: "How do I book an appointment?",
    answer:
      "Tap any Book button on this website to go straight to our KindlyBook page, pick your service and time slot, and confirm your booking.",
  },
  {
    question: "Where are you located?",
    answer:
      "You can find us at No 1, Ayinde Goroso, Lekki. Use the map on our Contact page to get directions straight to the door.",
  },
  {
    question: "How can I check the TSS Café menu?",
    answer:
      "Visit the TSS Café page to view the menu section or open our current Google Drive menu directly. You can also message us on WhatsApp at 09164341090.",
  },
  {
    question: "Where can I see service prices?",
    answer:
      "Check available services and current pricing directly on KindlyBook, or send us a quick message on WhatsApp at 09164341090.",
  },
] as const;
