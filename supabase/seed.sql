-- Seed ONLY verified facts from PRD 2 (no invented prices, staff names, or cafe items).

insert into settings (key, value) values
(
  'site',
  '{
    "businessName": "The Salon Sisters NG",
    "brandLine": "A DEOLASANNI Brand. Hair. Café. Community.",
    "address": "No 1 Ayigoro, Lekki",
    "mapQuery": "No 1 Ayigoro, Lekki, Lagos",
    "whatsapp": "09164341090",
    "whatsappLink": "https://wa.me/2349164341090",
    "instagramHandle": "@thesalonsisters.ng",
    "instagramUrl": "https://www.instagram.com/thesalonsisters.ng/",
    "cafeDriveMenuUrl": "https://drive.google.com/file/d/1mm-DtyLkcV_wupSlfhmmjLevwmGcylFM/view?usp=drivesdk",
    "kindlyBookUrl": "https://kindlybook.me/TheSalonSistersNG",
    "open24Hours": false,
    "walkInHours": "8am to 8pm daily",
    "cafeHours": "9am to 7pm daily",
    "openingHours": {
      "0": { "open": "08:00", "close": "20:00", "closed": false },
      "1": { "open": "08:00", "close": "20:00", "closed": false },
      "2": { "open": "08:00", "close": "20:00", "closed": false },
      "3": { "open": "08:00", "close": "20:00", "closed": false },
      "4": { "open": "08:00", "close": "20:00", "closed": false },
      "5": { "open": "08:00", "close": "20:00", "closed": false },
      "6": { "open": "08:00", "close": "20:00", "closed": false }
    },
    "bookingWindowDays": 30,
    "minNoticeMinutes": 60,
    "slotStepMinutes": 30,
    "defaultBufferMinutes": 10,
    "depositMode": "percent",
    "depositPercent": 50,
    "depositFixedKobo": 0,
    "payAtSalonEnabled": true,
    "cancelWindowHours": 12,
    "cancellationPolicyText": "Free reschedule or cancel up to 12 hours before your appointment. Refunds for deposits are handled manually by the salon.",
    "deliveryEnabled": false,
    "deliveryFeeKobo": 0,
    "announcementText": "",
    "emailDisplay": ""
  }'::jsonb
)
on conflict (key) do nothing;

-- Six verified service categories with NO invented prices (client enters prices in /admin)
insert into services (slug, name, category, description, duration_minutes, price_kobo, image_url, active, sort_order) values
  ('healthy-hair', 'Healthy Hair', 'Healthy Hair', 'Care and treatments focused on keeping your natural hair neat and strong.', 60, null, '/images/ponytail-sleek.jpg', true, 1),
  ('installs', 'Installs', 'Installs', 'Clean, flat lace installs styled to fit your face and last through the week.', 120, null, '/images/install-straight.jpg', true, 2),
  ('wig-services', 'Wig Services', 'Wig Services', 'Wig prep, styling, and refresh done carefully inside the salon.', 90, null, '/images/wig-bob.jpg', true, 3),
  ('sew-in', 'Sew-In', 'Sew-In', 'Secure, smooth sew-ins built for comfort and a neat everyday finish.', 150, null, '/images/install-ginger.jpg', true, 4),
  ('braids', 'Braids', 'Braids', 'Neat stitch braids, cornrows, and braided updos for adults and kids.', 180, null, '/images/braids-heart.jpg', true, 5),
  ('ponytail', 'Ponytail', 'Ponytail', 'Sleek high or low ponytails, straight or curled, ready for any outing.', 60, null, '/images/ponytail-holiday.jpg', true, 6)
on conflict (slug) do nothing;
