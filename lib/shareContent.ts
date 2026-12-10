// Share-preview text (the title and blurb shown when a page link is pasted into
// WhatsApp, Facebook, Google, etc.).
//
// These are the built-in defaults. The admin's SEO / Share Preview screen saves
// overrides on top of them, so the client can change what a shared link says
// without a code change — previously this text existed only here and the admin
// screen that appeared to edit it saved nothing.

export type SharePage = {
  path: string;
  label: string;
  title: string;
  description: string;
  /** Optional custom preview image; blank uses the site-wide default. */
  image?: string;
};

export const SHARE_PAGES: SharePage[] = [
  {
    path: "/",
    label: "Homepage",
    title: "Yoga Classes & Teacher Training Kathmandu | Yogmandu",
    description: "Daily yoga classes, Tibetan sound healing and Yoga Alliance certified teacher training in Baneshwor, Kathmandu. Beginners welcome, since 2018.",
  },
  {
    path: "/about",
    label: "/about",
    title: "About Yogmandu | Nepal's First Yoga Alliance Registered Sister School",
    description: "Founded 2018 by Yogi Arjuna Rakhal and Dr. Chintamani Gautam. ERYT 500, PhD Yogic Science. 3,000+ teachers from 50+ countries. Kathmandu, Nepal.",
  },
  {
    path: "/blog",
    label: "/blog",
    title: "Yoga Blog — Philosophy & Sound Healing | Yogmandu",
    description: "Articles on yoga philosophy, pranayama, sound healing, teacher training and practising in Kathmandu, from the Yogmandu teaching team in Nepal.",
  },
  {
    path: "/class-schedule",
    label: "/class-schedule",
    title: "Yoga Classes in Kathmandu \u2014 Timetable & Fees | Yogmandu",
    description: "Daily yoga classes in Mid-Baneshwor, Kathmandu. Drop-in NPR 600 a class, monthly from NPR 5,000, live online from NPR 2,500 a month. See the timetable.",
  },
  {
    path: "/class-schedule/drop-in",
    label: "/class-schedule/drop-in",
    title: "Drop-In Yoga Classes Kathmandu | Yogmandu",
    description: "No membership needed \u2014 join any class on our weekly timetable. From NPR 600 per class in Mid-Baneshwor, Kathmandu.",
  },
  {
    path: "/class-schedule/home",
    label: "/class-schedule/home",
    title: "Yoga at Home Kathmandu | Yogmandu",
    description: "A Yogmandu teacher comes to your home anywhere in and around Kathmandu — private one-to-one or family yoga in your own space, by appointment.",
  },
  {
    path: "/class-schedule/private",
    label: "/class-schedule/private",
    title: "Private Yoga Classes Kathmandu | Yogmandu",
    description: "Private one-to-one yoga in Kathmandu, tailored to your body and goals. Faster progress with a teacher's full attention, at our studio or your location.",
  },
  {
    path: "/class-schedule/virtual",
    label: "/class-schedule/virtual",
    title: "Virtual Live Yoga Online | Yogmandu Nepal",
    description: "Live online yoga classes taught in real time from our Kathmandu studio, not recordings. Join from anywhere, from NPR 500 a class or NPR 2,500 a month.",
  },
  {
    path: "/locations",
    label: "/locations",
    title: "Yogmandu Locations in Kathmandu | Main Studio & New Branches",
    description: "Find a Yogmandu studio near you: our main studio in Mid-Baneshwor and new branches across Kathmandu, including Bansbari. Class times, maps and WhatsApp.",
  },
  {
    path: "/contact",
    label: "/contact",
    title: "Contact Yogmandu | Book Yoga & Sound Healing in Kathmandu",
    description: "Visit or message Yogmandu: Miteri Marg, Mid-Baneshwor-31, Kathmandu. WhatsApp +977-9810263277 or yogmandu@gmail.com. We usually reply within a day.",
  },
  {
    path: "/gallery",
    label: "/gallery",
    title: "Gallery | Yoga & Sound Healing in Kathmandu \u2014 Yogmandu",
    description: "Photos from yoga classes, Tibetan singing bowl sessions, and teacher training at Yogmandu Kathmandu.",
  },
  {
    path: "/gallery/all",
    label: "/gallery/all",
    title: "All Photos — Yoga & Sound Healing Nepal | Yogmandu",
    description: "Photos from yoga classes, Tibetan singing bowl sessions, teacher training graduations and retreats at Yogmandu in Kathmandu, Nepal.",
  },
  {
    path: "/services",
    label: "/services",
    title: "All Yogmandu Services \u2014 Yoga, Sound Healing, Therapy, Retreats",
    description: "The full range of Yogmandu programs: drop-in classes, virtual live yoga, retreats, corporate yoga, yoga therapy, sound healing, diet consultation, and more.",
  },
  {
    path: "/sound-healing-therapy",
    label: "/sound-healing-therapy",
    title: "Sound Healing Therapy Nepal \u2014 Tibetan Singing Bowls | Yogmandu",
    description: "Authentic Tibetan singing bowl sessions in Kathmandu. Individual USD 25 \u00b7 Group USD 10/person \u00b7 Level I & II certification. Book on WhatsApp.",
  },
  {
    path: "/sound-healing-therapy/course-level-1",
    label: "/sound-healing-therapy/course-level-1",
    title: "Sound Healing Certification Level I, Nepal | Yogmandu",
    description: "Level I foundational sound healing certification in Kathmandu, Nepal. 20 hours: science of sound, chakras, singing bowls and client session basics.",
  },
  {
    path: "/sound-healing-therapy/course-level-2",
    label: "/sound-healing-therapy/course-level-2",
    title: "Sound Healing Course \u2014 Level II | Yogmandu",
    description: "The advanced course in professional sound healing facilitation. Internationally recognised certificate.",
  },
  {
    path: "/sound-healing-therapy/sessions",
    label: "/sound-healing-therapy/sessions",
    title: "Sound Healing Sessions Kathmandu | Yogmandu",
    description: "Restorative Tibetan singing bowl sound baths in Kathmandu, Nepal. Individual or group sessions, no experience needed. From NPR 2,500.",
  },
  {
    path: "/specialized-yoga",
    label: "/specialized-yoga",
    title: "Specialized Yoga \u2014 Prenatal, Kids, Seniors, Schools | Yogmandu",
    description: "Prenatal, children's, senior and school yoga in Kathmandu: gentle, age-appropriate classes adapted for every stage of life, taught by experienced teachers.",
  },
  {
    path: "/specialized-yoga/childrens-yoga",
    label: "/specialized-yoga/childrens-yoga",
    title: "Children's Yoga Kathmandu | Yogmandu",
    description: "Playful, story-led yoga classes for children in Kathmandu — building strength, balance, confidence and focus through playful movement and calm.",
  },
  {
    path: "/specialized-yoga/prenatal",
    label: "/specialized-yoga/prenatal",
    title: "Prenatal & Postnatal Yoga Kathmandu | Yogmandu",
    description: "Gentle, trimester-safe yoga to support you through pregnancy and recovery, guided every step of the way.",
  },
  {
    path: "/specialized-yoga/school-yoga",
    label: "/specialized-yoga/school-yoga",
    title: "School Yoga Programs Kathmandu | Yogmandu",
    description: "Curriculum-friendly yoga for students and staff, delivered at your school in Kathmandu. Builds focus, wellbeing and resilience, with flexible scheduling.",
  },
  {
    path: "/specialized-yoga/senior-yoga",
    label: "/specialized-yoga/senior-yoga",
    title: "Senior Citizens' Yoga Kathmandu | Yogmandu",
    description: "Gentle, low-impact yoga for older adults in Kathmandu — improve balance, mobility and strength at your own pace, with chair-supported options available.",
  },
  {
    path: "/therapy-wellness",
    label: "/therapy-wellness",
    title: "Yoga Therapy, Reiki & Diet Nepal | Yogmandu",
    description: "One-to-one yoga therapy, Reiki healing and personalised diet consultation in Kathmandu, Nepal. Individual support for pain, stress and wellbeing.",
  },
  {
    path: "/therapy-wellness/diet-consultation",
    label: "/therapy-wellness/diet-consultation",
    title: "Diet Consultation Kathmandu | Yogmandu",
    description: "Eat in a way that suits your body \u2014 personalised, Ayurvedic-informed nutrition guidance you can sustain.",
  },
  {
    path: "/therapy-wellness/reiki-healing",
    label: "/therapy-wellness/reiki-healing",
    title: "Reiki Healing Kathmandu | Yogmandu",
    description: "One-to-one Reiki healing sessions in Mid-Baneshwor, Kathmandu: a gentle, non-invasive energy practice for deep relaxation, stress relief and balance.",
  },
  {
    path: "/therapy-wellness/yoga-therapy",
    label: "/therapy-wellness/yoga-therapy",
    title: "Yoga Therapy in Kathmandu \u2014 Yogic Therapy 1-to-1 | Yogmandu",
    description: "One-to-one yogic therapy in Kathmandu for back and neck pain, stiffness, stress, poor sleep and injury recovery. Assessment, personal plan and home routine.",
  },
  {
    path: "/yoga-for-beginners",
    label: "/yoga-for-beginners",
    title: "Yoga for Beginners in Kathmandu \u2014 From NPR 600 | Yogmandu",
    description: "Never done yoga? Start with gentle beginner classes in Mid-Baneshwor, Kathmandu. Drop in from NPR 600, no membership. No flexibility or experience needed.",
  },
  {
    path: "/yoga-retreat-nepal",
    label: "/yoga-retreat-nepal",
    title: "Yoga Retreat in Nepal \u2014 Kathmandu & Trekking | Yogmandu",
    description: "Tailored yoga retreats in Nepal, from 3-day resets to two-week immersions: daily yoga, Tibetan sound healing, meditation, temple visits and Himalayan treks.",
  },
  {
    path: "/yoga-retreat-nepal/corporate-yoga",
    label: "/yoga-retreat-nepal/corporate-yoga",
    title: "Corporate Yoga Kathmandu | Yogmandu",
    description: "Calmer, healthier, more focused teams. On-site or virtual workplace yoga tailored to your company.",
  },
  {
    path: "/yoga-retreat-nepal/weight-loss-bootcamp",
    label: "/yoga-retreat-nepal/weight-loss-bootcamp",
    title: "Weight-Loss Yoga Bootcamp Kathmandu | Yogmandu",
    description: "Dynamic yoga + mindful nutrition for a sustainable reset. Guided, progressive, and beginner-friendly.",
  },
  {
    path: "/yoga-retreat-nepal/yoga-trekking",
    label: "/yoga-retreat-nepal/yoga-trekking",
    title: "Yoga Trekking Nepal | Yogmandu",
    description: "Trek the Himalayas by day, practise yoga amid the mountains. Small groups, unforgettable journeys.",
  },
  {
    path: "/yoga-teacher-training",
    label: "/yoga-teacher-training",
    title: "200 Hour Yoga Teacher Training in Nepal | Yogmandu",
    description: "Yoga Alliance RYS 200 teacher training in Kathmandu. Monthly intakes, 28 days, cohorts of 12. Residential USD 1,400, non-residential USD 600, online USD 500.",
  },
  {
    path: "/yoga-teacher-training/300-hour",
    label: "/yoga-teacher-training/300-hour",
    title: "300-Hour Advanced Yoga Teacher Training Nepal | Yogmandu",
    description: "Yoga Alliance RYS 300 advanced yoga teacher training in Kathmandu, Nepal. For certified 200hr teachers: advanced asana, pranayama, philosophy and anatomy.",
  },
  {
    path: "/yoga-teacher-training/500-hour",
    label: "/yoga-teacher-training/500-hour",
    title: "500-Hour Yoga Teacher Training Nepal | Yogmandu",
    description: "Yoga Alliance RYS 500 \u00b7 45-day advanced immersion in Kathmandu, Nepal. The highest level of yoga certification.",
  },
  {
    path: "/yoga-teacher-training/commuter",
    label: "/yoga-teacher-training/commuter",
    title: "Non-Residential 200hr Yoga Teacher Training Nepal | Yogmandu",
    description: "Non-residential 200-hour Yoga Teacher Training in Kathmandu, Nepal. Train by day, stay in your own accommodation. Yoga Alliance RYT 200 from USD 600.",
  },
  {
    path: "/yoga-teacher-training/online",
    label: "/yoga-teacher-training/online",
    title: "Online 200hr Yoga Teacher Training \u2014 Live Virtual | Yogmandu",
    description: "Earn your Yoga Alliance RYT 200 online with live real-time classes taught from Kathmandu — not recordings. USD 500, same certificate as on-site.",
  },
  {
    path: "/events",
    label: "/events",
    title: "Yoga Events & Workshops in Kathmandu | Yogmandu",
    description: "Upcoming yoga workshops, sound healing evenings, meditation courses and retreats at Yogmandu in Kathmandu, Nepal.",
  },
  {
    path: "/yoga-teacher-training/residential",
    label: "/yoga-teacher-training/residential",
    title: "Residential 200hr Yoga Teacher Training Nepal | Yogmandu",
    description: "Live-in 200-hour Yoga Teacher Training in Kathmandu, Nepal. Yoga Alliance RYT 200 with accommodation and all organic meals included. From USD 1,400.",
  },
];

/** Built-in share text for a route, if we have one. */
export function defaultShareFor(path: string): SharePage | undefined {
  return SHARE_PAGES.find((p) => p.path === path);
}
