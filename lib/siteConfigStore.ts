import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabaseAdmin";

// Nav + footer config lives in a single Supabase row so the admin panel can edit
// it in production. (Cloudflare Workers have a read-only filesystem, so the old
// local-file storage always failed to save there.) Falls back to the code
// defaults below whenever Supabase is unavailable or the row is empty.
const CONFIG_ID = "singleton";

export const defaultNavConfig = {
  // Two-level Services menu: each category (with its own icon) opens a flyout
  // of service links. Fully editable from the admin → Site Layout → Navigation.
  serviceGroups: [
    {
      label: "Yoga Classes", icon: "🧘", href: "/class-schedule",
      items: [
        { href: "/class-schedule",         label: "Class Schedule" },
        { href: "/yoga-for-beginners",     label: "Yoga for Beginners" },
        { href: "/class-schedule/drop-in", label: "Drop-In Sessions" },
        { href: "/class-schedule/virtual", label: "Virtual Live Yoga" },
        { href: "/class-schedule/private", label: "Private Classes" },
        { href: "/class-schedule/home",    label: "Yoga at Home" },
      ],
    },
    {
      label: "Teacher Training", icon: "📜", href: "/yoga-teacher-training",
      items: [
        { href: "/yoga-teacher-training/commuter",    label: "Commuter (200hr)" },
        { href: "/yoga-teacher-training/residential", label: "Residential (200hr)" },
        { href: "/yoga-teacher-training/online",      label: "Online (200hr)" },
        { href: "/yoga-teacher-training/300-hour",    label: "300hr Advanced Training" },
        { href: "/yoga-teacher-training/500-hour",    label: "500hr Master Training" },
      ],
    },
    {
      label: "Sound Healing", icon: "🎵", href: "/sound-healing-therapy",
      items: [
        { href: "/sound-healing-therapy",                label: "Singing Bowls (Nepal)" },
        { href: "/sound-healing-therapy/sessions",       label: "Sound Healing Sessions" },
        { href: "/sound-healing-therapy/course-level-1", label: "Course — Level I" },
        { href: "/sound-healing-therapy/course-level-2", label: "Course — Level II" },
      ],
    },
    {
      label: "Retreats & Special", icon: "⛰", href: "/yoga-retreat-nepal",
      items: [
        { href: "/yoga-retreat-nepal",                        label: "Yoga Retreat" },
        { href: "/yoga-retreat-nepal/weight-loss-bootcamp",   label: "Weight Loss Bootcamp" },
        { href: "/yoga-retreat-nepal/corporate-yoga",         label: "Corporate Yoga" },
        { href: "/yoga-retreat-nepal/yoga-trekking",          label: "Yoga Trekking" },
      ],
    },
    {
      label: "Therapy & Wellness", icon: "🌿", href: "/therapy-wellness",
      items: [
        { href: "/therapy-wellness/yoga-therapy",     label: "Yoga Therapy" },
        { href: "/therapy-wellness/reiki-healing",    label: "Reiki Healing" },
        { href: "/therapy-wellness/diet-consultation", label: "Diet Consultation" },
      ],
    },
    {
      label: "For Specific Groups", icon: "🌱", href: "/specialized-yoga",
      items: [
        { href: "/specialized-yoga/prenatal",       label: "Prenatal & Postnatal" },
        { href: "/specialized-yoga/childrens-yoga", label: "Children's Yoga" },
        { href: "/specialized-yoga/senior-yoga",    label: "Senior Citizens" },
        { href: "/specialized-yoga/school-yoga",    label: "School Programs" },
      ],
    },
  ],
  leftLinks: [
    { href: "/about",   label: "About" },
    { href: "/gallery", label: "Gallery" },
  ],
  rightLinks: [
    { href: "/events",  label: "Events" },
    { href: "/blog",    label: "Blog" },
    { href: "/locations", label: "Branches" },
    { href: "/contact", label: "Contact" },
  ],
  youtubeUrl:    "https://www.youtube.com/@yogmandu",
  tagline:       "Yoga & Sound Healing · Nepal",
  bookNowLabel:  "Book Now",
  bookNowHref:   "/contact",
};

export const defaultFooterConfig = {
  tagline:     "Nepal is calling.",
  taglineEm:   "Are you ready?",
  description: "Yoga Alliance certified teacher training & authentic Tibetan Sound Healing in Kathmandu, Nepal. Transforming practitioners since 2018.",
  programs: [
    { href: "/class-schedule",        label: "Class Schedule" },
    { href: "/yoga-teacher-training", label: "200 & 300hr Teacher Training" },
    { href: "/sound-healing-therapy", label: "Sound Healing Sessions" },
    { href: "/sound-healing-therapy", label: "Sound Healing Cert." },
  ],
  company: [
    { href: "/about",   label: "About Us" },
    { href: "/gallery", label: "Gallery" },
    { href: "/blog",    label: "Blog" },
    { href: "/locations", label: "Branches" },
    { href: "/contact", label: "Contact" },
  ],
  contact: [
    { icon: "📍", text: "Miteri Marg, Mid-Baneshwor-31, Kathmandu, Nepal" },
    { icon: "📞", text: "+977-9810263277" },
    { icon: "✉️", text: "yogmandu@gmail.com" },
    { icon: "🕐", text: "Sun–Fri · 5:30–18:30" },
  ],
  // Google Maps location — a name+address query, or a full Maps URL. Drives the
  // "Get Directions" link, the footer location link, and the contact-page embed.
  mapQuery:     "Yogmandu, Miteri Marg, Mid-Baneshwor, Kathmandu",
  youtubeUrl:   "https://www.youtube.com/@yogmandu",
  instagramUrl: "https://instagram.com/yogmandu",
  facebookUrl:  "https://facebook.com/yogmandu",
  whatsappUrl:  "https://wa.me/9779810263277",
  badge:        "Yoga Alliance RYS 200 & 300 · Kathmandu, Nepal",
  ctaTagline:   "Begin your journey",
};

export async function readSiteConfig() {
  const fallback = { nav: defaultNavConfig, footer: defaultFooterConfig };
  if (!isSupabaseConfigured) return fallback;
  try {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("yogmandu_site_config")
      .select("data")
      .eq("id", CONFIG_ID)
      .maybeSingle();
    if (error || !data?.data) return fallback;
    const cfg = data.data as { nav?: unknown; footer?: unknown };
    return {
      nav:    cfg.nav    ?? defaultNavConfig,
      footer: cfg.footer ?? defaultFooterConfig,
    };
  } catch {
    return fallback;
  }
}

export async function writeSiteConfig(config: object): Promise<boolean> {
  if (!isSupabaseConfigured) return false;
  try {
    const supabase = getSupabaseAdmin();
    const { error } = await supabase
      .from("yogmandu_site_config")
      .upsert(
        { id: CONFIG_ID, data: config, updated_at: new Date().toISOString() },
        { onConflict: "id" },
      );
    return !error;
  } catch {
    return false;
  }
}
