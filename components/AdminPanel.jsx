"use client";

import React, { useEffect, useReducer, useRef, useState } from "react";
import {
  Archive,
  Bell,
  Megaphone,
  AlertTriangle,
  BookOpen,
  CalendarDays,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  ChevronDown,
  Clock,
  Copy,
  Download,
  Edit3,
  Eye,
  FileText,
  Globe2,
  GripVertical,
  EyeOff,
  Image,
  LayoutDashboard,
  Link,
  ListFilter,
  Menu,
  Plus,
  RefreshCw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Tag,
  Sparkles,
  Star,
  Trash2,
  Upload,
  Users,
  X,
} from "lucide-react";
import { CARD_ICONS, CARD_ICON_NAMES } from "@/components/CardIcon";
import {
  sessionInstructorName,
  sessionSpotsLabel,
  sessionScheduleLabel,
  sessionTracksCapacity,
} from "@/lib/adminSessionDisplay";
import Turnstile from "@/components/Turnstile";

const STORAGE_KEY = "yogmandu-admin-state-v2";
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const SESSION_TYPES = ["Class", "Workshop", "Retreat", "Drop-in", "Online"];
const LEVELS = ["All Levels", "Beginner", "Intermediate", "Advanced"];
const STATUSES = ["Draft", "Published", "Scheduled", "Archived"];
const SESSION_STATUSES = ["Active", "Paused", "Full", "Cancelled", "Upcoming", "Archived"];
const STYLES = ["Vinyasa", "Hatha", "Ashtanga", "Yin", "Restorative", "Pranayama", "Meditation", "Sound Healing"];
const COLORS = ["#6B2D8B", "#F7941D", "#2A7A4F", "#1D7AF7", "#A65808"];

function uid(prefix = "id") {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function slugify(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function toMoney(value) {
  if (!value) return "Free";
  return `NPR ${Number(value).toLocaleString()}`;
}

function readTime(body) {
  return Math.max(1, Math.ceil((body || "").trim().split(/\s+/).filter(Boolean).length / 200));
}

function scoreSeo(page, allPages = []) {
  let score = 0;
  const title = page.seoTitle || page.title || "";
  const description = page.metaDescription || page.excerpt || page.description || "";
  if (title && title.length <= 60) score += 20;
  if (description && description.length <= 160) score += 20;
  if (page.ogImage || page.featuredImage) score += 15;
  if (page.schemaJson && isValidJson(page.schemaJson)) score += 15;
  if (page.canonical) score += 10;
  if (page.robotsIndex === "index" && page.robotsFollow === "follow") score += 10;
  const duplicates = allPages.filter((item) => (item.seoTitle || item.title) === title);
  if (title && duplicates.length <= 1) score += 10;
  return Math.min(100, score);
}

function isValidJson(value) {
  try {
    JSON.parse(value || "{}");
    return true;
  } catch {
    return false;
  }
}

function makeSeo(route, title, description, schemaType = "LocalBusiness") {
  return {
    id: uid("seo"),
    pageName: title.replace(" | Yogmandu", ""),
    route,
    title,
    seoTitle: title,
    metaDescription: description,
    canonical: `https://yogmandu.com${route === "/" ? "" : route}`,
    robotsIndex: "index",
    robotsFollow: "follow",
    ogTitle: title,
    ogDescription: description,
    ogImage: "https://images.unsplash.com/photo-1545389336-cf090694435e?w=1200&auto=format&fit=crop",
    ogType: "website",
    twitterCard: "summary_large_image",
    twitterTitle: title,
    twitterDescription: description,
    twitterImage: "https://images.unsplash.com/photo-1545389336-cf090694435e?w=1200&auto=format&fit=crop",
    schemaType,
    schemaJson: JSON.stringify({ "@context": "https://schema.org", "@type": schemaType, name: "Yogmandu", url: `https://yogmandu.com${route}` }, null, 2),
    customHeadTags: "",
    sitemapPriority: 0.8,
    changeFrequency: "weekly",
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}

const initialInstructors = [
  {
    id: "inst-chintamani",
    name: "Dr. Chintamani Gautam",
    role: "President & Lead Yoga Teacher",
    photo: "",
    bio: "Founder & President of Yogmandu. PhD in Yogic Science, E-RYT 500. Has trained over 3,000 teachers from 50+ countries since 2018. Expert in Tibetan singing bowl sound healing and classical yoga lineage.",
    specialties: ["Hatha", "Meditation", "Sound Healing", "Pranayama"],
    certifications: "PhD Yogic Science, E-RYT 500, Yoga Alliance USA",
    years: 20,
    social: { instagram: "@yogmandu", facebook: "yogmandu", website: "https://yogmandu.com" },
    status: "Active",
  },
  {
    id: "inst-arjun",
    name: "Arjun Rakhal Magar",
    role: "Senior Yoga Teacher & Trainer",
    photo: "/images/teachers/arjun-rakhal-magar.jpg",
    bio: "Senior Yoga Teacher at Yogmandu specialising in Hatha, Vinyasa, and Ashtanga. Leads morning flows, intensive workshops, and teacher training practical sessions.",
    specialties: ["Hatha", "Vinyasa", "Ashtanga"],
    certifications: "RYT 500, Yoga Alliance Registered",
    years: 12,
    social: { instagram: "@yogmandu", facebook: "", website: "" },
    status: "Active",
  },
  {
    id: "inst-dipika",
    name: "Arjun Neupane",
    role: "Yoga Teacher & Therapist",
    photo: "/images/teachers/arjun-neupane.jpg",
    bio: "Yoga Teacher at Yogmandu. Specialises in restorative yoga, Yin, Yoga Nidra, pranayama, and therapeutic applications of yoga for wellness and rehabilitation.",
    specialties: ["Yin", "Restorative", "Yoga Nidra", "Pranayama"],
    certifications: "Yoga Teacher, RYT 500",
    years: 10,
    social: { instagram: "@yogmandu", facebook: "", website: "" },
    status: "Active",
  },
];

const initialSessions = [
  {
    id: "session-morning-hatha",
    name: "Morning Hatha Flow",
    shortDescription: "An energising sunrise Hatha practice to build clarity, strength and steady breath.",
    fullDescription: "Start your day grounded. This 90-minute Hatha class moves through foundational postures with breath awareness, building heat and focus for the day ahead. Suitable for all levels.",
    type: "Class",
    styles: ["Hatha"],
    level: "All Levels",
    language: "Both",
    recurring: true,
    days: ["Mon", "Wed", "Fri"],
    date: "",
    startDate: "2026-05-01",
    endDate: "",
    startTime: "06:30",
    endTime: "08:00",
    duration: 90,
    instructorId: "inst-arjun",
    location: "In-studio",
    room: "Main Hall",
    meetingLink: "",
    capacity: 20,
    enrolled: 15,
    waitlist: false,
    waitlistCount: 0,
    pricingType: "Fixed Price",
    price: 800,
    trial: true,
    image: "https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?w=900&auto=format&fit=crop",
    gallery: [],
    video: "",
    status: "Active",
    homepage: true,
    featured: true,
    tags: ["morning", "hatha", "all-levels"],
    priority: 1,
    notes: "Open windows before class. Mats provided.",
    equipment: "Yoga mat, blocks and straps provided",
    prerequisites: "None",
    views: 3200,
  },
  {
    id: "session-pranayama-meditation",
    name: "Pranayama & Meditation",
    shortDescription: "Breathwork and seated meditation to calm the nervous system and centre the mind.",
    fullDescription: "A 60-minute practice of classical pranayama techniques (Nadi Shodhana, Kapalabhati, Bhramari) followed by guided meditation. Perfect before or after asana practice.",
    type: "Class",
    styles: ["Pranayama", "Meditation"],
    level: "All Levels",
    language: "Both",
    recurring: true,
    days: ["Mon", "Wed", "Thu"],
    date: "",
    startDate: "2026-05-01",
    endDate: "",
    startTime: "09:00",
    endTime: "10:00",
    duration: 60,
    instructorId: "inst-dipika",
    location: "In-studio",
    room: "Meditation Room",
    meetingLink: "",
    capacity: 20,
    enrolled: 14,
    waitlist: false,
    waitlistCount: 0,
    pricingType: "Fixed Price",
    price: 600,
    trial: false,
    image: "https://images.unsplash.com/photo-1474418397713-7ede21d49118?w=900&auto=format&fit=crop",
    gallery: [],
    video: "",
    status: "Active",
    homepage: false,
    featured: true,
    tags: ["breathwork", "meditation", "daily"],
    priority: 2,
    notes: "Keep cushions arranged in a circle.",
    equipment: "Meditation cushions provided",
    prerequisites: "None",
    views: 2100,
  },
  {
    id: "session-vinyasa",
    name: "Vinyasa Flow",
    shortDescription: "A dynamic flowing practice linking breath with movement.",
    fullDescription: "75-minute Vinyasa class for intermediate students. Builds heat through sun salutations and creative sequences, with emphasis on breath-to-movement coordination.",
    type: "Class",
    styles: ["Vinyasa"],
    level: "Intermediate",
    language: "Both",
    recurring: true,
    days: ["Mon", "Wed", "Fri"],
    date: "",
    startDate: "2026-05-01",
    endDate: "",
    startTime: "17:00",
    endTime: "18:15",
    duration: 75,
    instructorId: "inst-arjun",
    location: "In-studio",
    room: "Main Hall",
    meetingLink: "",
    capacity: 18,
    enrolled: 13,
    waitlist: false,
    waitlistCount: 0,
    pricingType: "Fixed Price",
    price: 800,
    trial: false,
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=900&auto=format&fit=crop",
    gallery: [],
    video: "",
    status: "Active",
    homepage: true,
    featured: true,
    tags: ["vinyasa", "flow", "intermediate"],
    priority: 3,
    notes: "",
    equipment: "Yoga mat provided",
    prerequisites: "Basic yoga experience recommended",
    views: 2650,
  },
  {
    id: "session-ashtanga",
    name: "Ashtanga Primary Series",
    shortDescription: "Traditional Ashtanga Vinyasa — primary series with full breath-led rhythm.",
    fullDescription: "90-minute guided Ashtanga Primary Series practice. Students work through the fixed sequence of postures with Ujjayi breath, bandhas and drishti. Builds strength, flexibility and focus.",
    type: "Class",
    styles: ["Ashtanga"],
    level: "Intermediate",
    language: "Both",
    recurring: true,
    days: ["Tue", "Thu"],
    date: "",
    startDate: "2026-05-01",
    endDate: "",
    startTime: "06:30",
    endTime: "08:00",
    duration: 90,
    instructorId: "inst-arjun",
    location: "In-studio",
    room: "Main Hall",
    meetingLink: "",
    capacity: 15,
    enrolled: 10,
    waitlist: false,
    waitlistCount: 0,
    pricingType: "Fixed Price",
    price: 800,
    trial: false,
    image: "https://images.unsplash.com/photo-1599447292180-45fd84092ef4?w=900&auto=format&fit=crop",
    gallery: [],
    video: "",
    status: "Active",
    homepage: false,
    featured: false,
    tags: ["ashtanga", "primary-series", "traditional"],
    priority: 4,
    notes: "",
    equipment: "Yoga mat provided",
    prerequisites: "Minimum 3 months yoga experience",
    views: 1850,
  },
  {
    id: "session-sound-healing",
    name: "Sound Healing Session",
    shortDescription: "Authentic Tibetan singing bowl therapy — deep vibration for stress relief and inner balance.",
    fullDescription: "60-minute individual or small-group Tibetan singing bowl session. Bowls placed on and around the body transmit healing frequencies through tissue and bone, releasing tension at a cellular level. NPR 2,000 / USD 20 per person (min 5 for group, NPR 1,000 pp).",
    type: "Class",
    styles: ["Sound Healing"],
    level: "All Levels",
    language: "Both",
    recurring: true,
    days: ["Tue", "Fri"],
    date: "",
    startDate: "2026-05-01",
    endDate: "",
    startTime: "10:00",
    endTime: "11:00",
    duration: 60,
    instructorId: "inst-chintamani",
    location: "In-studio",
    room: "Sound Healing Room",
    meetingLink: "",
    capacity: 10,
    enrolled: 6,
    waitlist: false,
    waitlistCount: 0,
    pricingType: "Fixed Price",
    price: 2000,
    trial: false,
    image: "https://images.unsplash.com/photo-1545389336-cf090694435e?w=900&auto=format&fit=crop",
    gallery: [],
    video: "",
    status: "Active",
    homepage: true,
    featured: true,
    tags: ["sound-healing", "tibetan-bowls", "stress-relief"],
    priority: 5,
    notes: "Pre-booking required. WhatsApp +977-9862909469.",
    equipment: "Tibetan singing bowls provided. Wear comfortable loose clothing.",
    prerequisites: "None",
    views: 3800,
  },
  {
    id: "session-yin",
    name: "Yin Yoga",
    shortDescription: "Long-held floor postures for deep connective tissue release and quiet integration.",
    fullDescription: "75-minute Yin Yoga class. Postures are held for 3–5 minutes, targeting fascia, ligaments and joints. Deeply restorative — suitable for all levels including those recovering from stress or injury.",
    type: "Class",
    styles: ["Yin"],
    level: "All Levels",
    language: "English",
    recurring: true,
    days: ["Tue"],
    date: "",
    startDate: "2026-05-01",
    endDate: "",
    startTime: "17:30",
    endTime: "18:45",
    duration: 75,
    instructorId: "inst-dipika",
    location: "In-studio",
    room: "Main Hall",
    meetingLink: "",
    capacity: 15,
    enrolled: 9,
    waitlist: false,
    waitlistCount: 0,
    pricingType: "Fixed Price",
    price: 800,
    trial: false,
    image: "https://images.unsplash.com/photo-1510894347713-fc3ed6fdf539?w=900&auto=format&fit=crop",
    gallery: [],
    video: "",
    status: "Active",
    homepage: false,
    featured: false,
    tags: ["yin", "restorative", "connective-tissue"],
    priority: 6,
    notes: "Bolsters and blankets provided.",
    equipment: "Bolsters, blankets, blocks provided",
    prerequisites: "None",
    views: 1900,
  },
  {
    id: "session-tibetan-bowl",
    name: "Tibetan Bowl Healing",
    shortDescription: "Extended group sound bath with multiple Tibetan bowls for deep chakra balancing.",
    fullDescription: "90-minute group Tibetan singing bowl healing session. Multiple bowls create a rich soundscape that guides participants into theta brainwave states, promoting deep rest, chakra alignment and stress release.",
    type: "Class",
    styles: ["Sound Healing"],
    level: "All Levels",
    language: "Both",
    recurring: true,
    days: ["Wed", "Sun"],
    date: "",
    startDate: "2026-05-01",
    endDate: "",
    startTime: "11:00",
    endTime: "12:30",
    duration: 90,
    instructorId: "inst-chintamani",
    location: "In-studio",
    room: "Sound Healing Room",
    meetingLink: "",
    capacity: 12,
    enrolled: 8,
    waitlist: false,
    waitlistCount: 0,
    pricingType: "Fixed Price",
    price: 1000,
    trial: false,
    image: "https://images.unsplash.com/photo-1545389336-cf090694435e?w=900&auto=format&fit=crop",
    gallery: [],
    video: "",
    status: "Active",
    homepage: false,
    featured: false,
    tags: ["sound-healing", "group", "chakra"],
    priority: 7,
    notes: "Pre-booking required. Min 5 participants for group rate.",
    equipment: "Tibetan bowls provided. Yoga mat optional.",
    prerequisites: "None",
    views: 2200,
  },
  {
    id: "session-restorative",
    name: "Restorative Yoga",
    shortDescription: "Supported postures and deep relaxation to restore the nervous system.",
    fullDescription: "60-minute restorative yoga class using props (bolsters, blankets, blocks) to fully support the body in passive postures. Ideal after a long week or as a regular recovery practice.",
    type: "Class",
    styles: ["Restorative"],
    level: "All Levels",
    language: "Both",
    recurring: true,
    days: ["Mon", "Fri"],
    date: "",
    startDate: "2026-05-01",
    endDate: "",
    startTime: "19:00",
    endTime: "20:00",
    duration: 60,
    instructorId: "inst-dipika",
    location: "In-studio",
    room: "Main Hall",
    meetingLink: "",
    capacity: 15,
    enrolled: 10,
    waitlist: false,
    waitlistCount: 0,
    pricingType: "Fixed Price",
    price: 700,
    trial: false,
    image: "https://images.unsplash.com/photo-1599447292180-45fd84092ef4?w=900&auto=format&fit=crop",
    gallery: [],
    video: "",
    status: "Active",
    homepage: false,
    featured: false,
    tags: ["restorative", "relaxation", "evening"],
    priority: 8,
    notes: "",
    equipment: "All props provided",
    prerequisites: "None",
    views: 1600,
  },
  {
    id: "session-weekend-ashtanga",
    name: "Weekend Ashtanga",
    shortDescription: "Two-hour Saturday morning Ashtanga practice for all levels.",
    fullDescription: "120-minute weekend Ashtanga class. Open to all levels — beginners receive foundational cues while experienced students can deepen their primary series. A full, unhurried practice with time for Q&A.",
    type: "Class",
    styles: ["Ashtanga"],
    level: "All Levels",
    language: "Both",
    recurring: true,
    days: ["Sat"],
    date: "",
    startDate: "2026-05-01",
    endDate: "",
    startTime: "07:00",
    endTime: "09:00",
    duration: 120,
    instructorId: "inst-arjun",
    location: "In-studio",
    room: "Main Hall",
    meetingLink: "",
    capacity: 20,
    enrolled: 14,
    waitlist: false,
    waitlistCount: 0,
    pricingType: "Fixed Price",
    price: 1000,
    trial: true,
    image: "https://images.unsplash.com/photo-1506126613408-eca07ce68773?w=900&auto=format&fit=crop",
    gallery: [],
    video: "",
    status: "Active",
    homepage: true,
    featured: true,
    tags: ["weekend", "ashtanga", "all-levels"],
    priority: 9,
    notes: "Popular — book ahead via WhatsApp.",
    equipment: "Yoga mat provided",
    prerequisites: "None",
    views: 2900,
  },
  {
    id: "session-group-sound-healing",
    name: "Group Sound Healing",
    shortDescription: "Saturday group sound bath — deep collective healing with Tibetan singing bowls.",
    fullDescription: "90-minute Saturday group sound healing session. USD 10 / NPR 1,000 per person (minimum 5 participants). Pre-booking mandatory. Experience profound stillness, chakra balancing and stress relief as a group.",
    type: "Class",
    styles: ["Sound Healing"],
    level: "All Levels",
    language: "Both",
    recurring: true,
    days: ["Sat"],
    date: "",
    startDate: "2026-05-01",
    endDate: "",
    startTime: "10:00",
    endTime: "11:30",
    duration: 90,
    instructorId: "inst-chintamani",
    location: "In-studio",
    room: "Sound Healing Room",
    meetingLink: "",
    capacity: 15,
    enrolled: 8,
    waitlist: false,
    waitlistCount: 0,
    pricingType: "Fixed Price",
    price: 1000,
    trial: false,
    image: "https://images.unsplash.com/photo-1545389336-cf090694435e?w=900&auto=format&fit=crop",
    gallery: [],
    video: "",
    status: "Active",
    homepage: false,
    featured: false,
    tags: ["sound-healing", "group", "saturday"],
    priority: 10,
    notes: "Min 5 participants. Pre-booking mandatory via WhatsApp +977-9862909469.",
    equipment: "Tibetan bowls, yoga mats provided",
    prerequisites: "None",
    views: 2400,
  },
  {
    id: "session-yoga-nidra",
    name: "Yoga Nidra",
    shortDescription: "Guided yogic sleep — the practice of conscious deep rest.",
    fullDescription: "45-minute Yoga Nidra (yogic sleep) session. Participants lie down in Savasana while being guided through systematic body scan, visualisation and intention-setting. Equivalent to 4 hours of sleep for the nervous system.",
    type: "Class",
    styles: ["Meditation"],
    level: "All Levels",
    language: "Both",
    recurring: true,
    days: ["Wed"],
    date: "",
    startDate: "2026-05-01",
    endDate: "",
    startTime: "19:00",
    endTime: "19:45",
    duration: 45,
    instructorId: "inst-dipika",
    location: "In-studio",
    room: "Meditation Room",
    meetingLink: "",
    capacity: 20,
    enrolled: 12,
    waitlist: false,
    waitlistCount: 0,
    pricingType: "Fixed Price",
    price: 500,
    trial: false,
    image: "https://images.unsplash.com/photo-1474418397713-7ede21d49118?w=900&auto=format&fit=crop",
    gallery: [],
    video: "",
    status: "Active",
    homepage: false,
    featured: false,
    tags: ["nidra", "relaxation", "sleep"],
    priority: 11,
    notes: "Blankets and eye pillows provided.",
    equipment: "Yoga mat, blanket, eye pillow provided",
    prerequisites: "None",
    views: 1750,
  },
];

const blogTopics = [
  ["Finding Stillness in Kathmandu", "Dr. Chintamani Gautam", "Yoga Philosophy", ["mindfulness", "kathmandu"], "Published", 4230],
  ["A Beginner Guide to Pranayama", "Dr. Dipika", "Breathwork", ["breath", "beginners"], "Published", 3880],
  ["Why Yin Yoga Supports Better Sleep", "Dr. Dipika", "Restorative", ["yin", "sleep"], "Published", 2760],
  ["Preparing for Your 200hr Yoga Teacher Training", "Dr. Chintamani Gautam", "Teacher Training", ["YTT", "200hr", "nepal"], "Draft", 920],
  ["Yoga Events in Kathmandu This Month", "Yogi Arjun Rakhal", "Community", ["events", "kathmandu"], "Scheduled", 1840],
  ["Sound Healing and Nervous-System Care", "Dr. Chintamani Gautam", "Sound Healing", ["sound", "healing", "tibetan-bowls"], "Published", 3310],
  ["Hatha Foundations for New Students", "Yogi Arjun Rakhal", "Practice", ["hatha", "alignment"], "Published", 1760],
  ["The Meaning of Daily Sadhana", "Dr. Chintamani Gautam", "Yoga Philosophy", ["sadhana", "routine"], "Published", 2010],
  ["Choosing Between Vinyasa and Ashtanga", "Yogi Arjun Rakhal", "Practice", ["vinyasa", "ashtanga"], "Draft", 1110],
];

function makeInitialState() {
  const pages = [
    makeSeo("/", "Home | Yogmandu", "Yoga Alliance certified teacher training, sound healing, and daily yoga classes in Kathmandu."),
    makeSeo("/about", "About Yogmandu | Founded 2018, 3,000+ Teachers Trained", "Dr. Chintamani Gautam leads Yogmandu — Nepal's first Yoga Alliance registered school. ERYT 500, PhD Yogic Science, 3,000+ teachers from 50+ countries."),
    makeSeo("/class-schedule", "Yoga Class Schedule Kathmandu | Yogmandu", "Weekly yoga timetable at Yogmandu Kathmandu — Hatha, Vinyasa, Ashtanga, Yin, Pranayama, Meditation and Sound Healing sessions.", "Event"),
    makeSeo("/blog", "Yogmandu Blog", "Yoga philosophy, breathwork, retreat notes, and Kathmandu wellness stories.", "Article"),
    makeSeo("/contact", "Contact Yogmandu | Miteri Marg, Mid-Baneshwor, Kathmandu", "Book a class or teacher training at Yogmandu. WhatsApp +977-9862909469. Miteri Marg, Mid-Baneshwor-31, Kathmandu."),
    makeSeo("/sound-healing-therapy", "Sound Healing Therapy Nepal — Tibetan Singing Bowls | Yogmandu", "Authentic Tibetan singing bowl sound healing in Kathmandu. Individual USD 20, Group USD 10/person, Level I & II Certification. Book with Yogmandu.", "Course"),
    makeSeo("/gallery", "Yogmandu Gallery | Yoga & Sound Healing in Kathmandu", "See the studio, classes, retreats, and sound healing sessions at Yogmandu Kathmandu."),
    makeSeo("/yoga-teacher-training", "200hr & 300hr Yoga Teacher Training Nepal | Yogmandu", "Yoga Alliance RYS 200 & 300 certified teacher training in Kathmandu, Nepal. USD 600 non-residential, USD 1,400 residential. 2026 batches: June, July, August.", "Course"),
  ];

  return {
    seoPages: pages,
    sessionTypes: SESSION_TYPES,
    instructors: initialInstructors,
    sessions: initialSessions,
    media: initialSessions.slice(0, 4).map((session) => ({ id: uid("media"), url: session.image, caption: session.name, usedBy: session.id })),
    gallery: [],
    blogs: blogTopics.map(([title, author, category, tags, status, views], index) => ({
      id: uid("post"),
      title,
      slug: slugify(title),
      excerpt: `${title} with practical guidance from the Yogmandu teaching team.`,
      body: `## ${title}\n\nBegin with breath, soften the jaw, and let the practice become specific to the day you are living.\n\n- Arrive gently\n- Practice steadily\n- Close with gratitude`,
      featuredImage: `https://images.unsplash.com/photo-${["1545389336-cf090694435e", "1506126613408-eca07ce68773", "1510894347713-fc3ed6fdf539", "1474418397713-7ede21d49118"][index % 4]}?w=900&auto=format&fit=crop`,
      gallery: [],
      author,
      category,
      tags,
      status,
      views,
      createdAt: `2026-05-${String(18 - index).padStart(2, "0")}`,
      publishDate: `2026-05-${String(20 + index).padStart(2, "0")}T08:00`,
      allowComments: true,
      featured: index < 3,
      revisions: [],
      lastSavedAt: new Date().toISOString(),
      seoTitle: title,
      metaDescription: `${title} from Yogmandu: yoga practice, breathwork, and wellness guidance in Kathmandu.`,
      canonical: `https://yogmandu.com/blog/${slugify(title)}`,
      robotsIndex: "index",
      robotsFollow: "follow",
      ogTitle: title,
      ogDescription: `${title} from the Yogmandu blog.`,
      ogImage: "",
      ogType: "article",
      twitterCard: "summary_large_image",
      twitterTitle: title,
      twitterDescription: `${title} from Yogmandu.`,
      twitterImage: "",
      schemaType: "Article",
      schemaJson: JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: title, author }, null, 2),
      customHeadTags: "",
      sitemapPriority: 0.6,
      changeFrequency: "monthly",
    })),
    settings: {
      siteName: "Yogmandu",
      tagline: "Yoga Alliance certified teacher training & authentic Sound Healing in Kathmandu, Nepal",
      siteUrl: "https://yogmandu.com",
      logoUrl: "/logo.png",
      address: "Miteri Marg, Mid-Baneshwor-31, Kathmandu, Nepal",
      phone: "+977-9862909469 / +977-9810263277",
      email: "yogmandu@gmail.com",
      defaultOgImage: "https://images.unsplash.com/photo-1545389336-cf090694435e?w=1200&auto=format&fit=crop",
      twitterHandle: "@yogmandu",
      analyticsId: "",
      searchConsoleTag: "",
      pixelId: "",
      packages: ["Individual Sound Healing - NPR 2,000 / USD 20", "3-Session Sound Healing Package - NPR 5,500 / USD 55", "Group Sound Healing (min 5) - NPR 1,000 pp / USD 10 pp", "200hr YTT Non-Residential - NPR 70,000 / USD 600", "200hr YTT Residential - USD 1,400 (meals & accommodation included)"],
      bookingFields: "Name, Email, Phone, Program, Message",
      autoReply: "Namaste, thank you for contacting Yogmandu. We will reply within 24 hours. You can also reach us on WhatsApp: +977-9862909469",
    },
  };
}

// Records pulled from Supabase (or an older localStorage cache) can be missing
// array fields, which crashes the Sessions/Blog managers (e.g. `session.tags.join`
// / `session.days.includes`). Guarantee the arrays exist at every data boundary.
function asArray(value) {
  return Array.isArray(value) ? value : [];
}
function normalizeSession(session) {
  return {
    ...session,
    tags:    asArray(session?.tags),
    days:    asArray(session?.days),
    styles:  asArray(session?.styles),
    gallery: asArray(session?.gallery),
  };
}
function normalizeBlog(blog) {
  return { ...blog, tags: asArray(blog?.tags) };
}
function normalizeCmsState(state) {
  if (!state || typeof state !== "object") return state;
  return {
    ...state,
    sessions: asArray(state.sessions).map(normalizeSession),
    blogs:    asArray(state.blogs).map(normalizeBlog),
  };
}

// Supabase owns these two, and they are far larger than everything else put
// together (~1.9 MB of JSON for media alone, which took the saved state to 91%
// of the 5 MB localStorage quota). Caching them bought nothing and risked a
// QuotaExceededError on every save once the libraries grew.
const UNCACHED_PARTS = ["media", "gallery"];

function usePersistentAdminState() {
  const [state, setState] = useState(makeInitialState);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Merge over the seeded state rather than replacing it: a cache written
        // by an older build predates newer keys, and the managers read those
        // keys unguarded.
        setState((current) => normalizeCmsState({ ...current, ...parsed }));
      } catch {
        /* corrupt cache — fall back to seeded initial state */
      }
    }
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const cacheable = { ...state };
    for (const key of UNCACHED_PARTS) delete cacheable[key];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cacheable));
    } catch {
      /* Quota exceeded or storage disabled. Supabase holds everything, so the
         panel stays fully usable — it just reloads from the API next time. */
    }
  }, [ready, state]);
  return [state, setState, ready];
}

async function fetchJson(path, options) {
  const response = await fetch(path, {
    headers: { "Content-Type": "application/json", ...(options?.headers || {}) },
    ...options,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `Request failed: ${path}`);
  return payload;
}

// Loads every collection from Supabase and hands each one to `apply` the moment
// it arrives, rather than waiting on the slowest. This used to be a single
// Promise.all: the media library alone is ~1.9 MB of JSON, so on a slow
// connection every manager — Blog Manager included — sat on seeded demo content
// until that download finished, which reads as "my posts are missing".
// Resolves to a short status string once all six have settled.
function loadRemoteCms(apply) {
  // Every fetch also gets its own catch, so one dead endpoint can no longer
  // reject the batch and strand the whole panel on demo content.
  const get = (path) => fetchJson(path).catch(() => null);

  // Each job returns true when its endpoint answered with Supabase configured.
  const jobs = [
    get("/api/admin/blogs").then((payload) => {
      if (!payload) return false;
      const blogs = asArray(payload.data).map(normalizeBlog);
      if (blogs.length) apply({ blogs });
      return Boolean(payload.configured);
    }),
    get("/api/admin/sessions").then((payload) => {
      if (!payload) return false;
      const sessions = asArray(payload.data).map(normalizeSession);
      if (sessions.length) apply({ sessions });
      return Boolean(payload.configured);
    }),
    get("/api/admin/media").then((payload) => {
      if (!payload) return false;
      if (asArray(payload.data).length) apply({ media: payload.data });
      return Boolean(payload.configured);
    }),
    get("/api/admin/gallery").then((payload) => {
      if (!payload) return false;
      // An empty gallery is a legitimate state (the client can delete every
      // photo), so only overwrite when the fetch actually succeeded.
      if (payload.configured) apply({ gallery: asArray(payload.data) });
      return Boolean(payload.configured);
    }),
    get("/api/admin/instructors").then((payload) => {
      if (!payload) return false;
      if (asArray(payload.data).length) apply({ instructors: payload.data });
      return Boolean(payload.configured);
    }),
    get("/api/admin/page-content").then((payload) => {
      // Session categories are editable content (Page Content →
      // section:SESSION_TYPES), so the dropdown and filters always reflect
      // whatever the client has saved.
      const saved = (payload?.items || []).find((item) => item.key === "section:SESSION_TYPES")?.data?.types;
      apply({ sessionTypes: Array.isArray(saved) && saved.length ? saved : SESSION_TYPES });
      return false;
    }),
  ];

  return Promise.all(jobs).then((flags) =>
    flags.some(Boolean) ? "Connected to Supabase" : "Supabase not configured"
  );
}


function classNames(...items) {
  return items.filter(Boolean).join(" ");
}

function typeColor(type) {
  return {
    Class: "bg-emerald-100 text-emerald-700",
    Workshop: "bg-amber-100 text-amber-700",
    Retreat: "bg-orange-100 text-orange-700",
    "Drop-in": "bg-teal-100 text-teal-700",
    Online: "bg-sky-100 text-sky-700",
  }[type] || "bg-stone-100 text-stone-700";
}

function scoreColor(score) {
  if (score >= 80) return "bg-emerald-100 text-emerald-700";
  if (score >= 50) return "bg-amber-100 text-amber-700";
  return "bg-red-100 text-red-700";
}

function Button({ children, variant = "primary", className = "", ...props }) {
  const variants = {
    primary: "bg-emerald-600 text-white hover:bg-emerald-700",
    secondary: "border border-stone-300 bg-white text-stone-700 hover:bg-stone-50",
    ghost: "text-stone-600 hover:bg-stone-100",
    danger: "bg-red-600 text-white hover:bg-red-700",
  };
  return (
    <button
      type="button"
      className={classNames("inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50", variants[variant], className)}
      {...props}
    >
      {children}
    </button>
  );
}

function Field({ label, hint, className = "", children }) {
  return (
    <label className={classNames("block", className)}>
      <span className="mb-1 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-stone-500">
        {label}
        {hint && <span className="font-normal normal-case tracking-normal text-stone-400">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function TextInput({ className = "", ...props }) {
  return <input className={classNames("w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100", className)} {...props} />;
}

// forwardRef so the markdown toolbars can reach the real <textarea> and read
// selectionStart/selectionEnd. Without a ref the toolbar cannot know what the
// user highlighted, which is how it ended up appending a literal
// "selected text" placeholder instead of formatting the selection.
const TextArea = React.forwardRef(function TextArea({ className = "", ...props }, ref) {
  return <textarea ref={ref} className={classNames("min-h-24 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100", className)} {...props} />;
});

function Select({ className = "", ...props }) {
  return <select className={classNames("w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100", className)} {...props} />;
}

function Badge({ children, className = "" }) {
  return <span className={classNames("inline-flex items-center rounded-full px-2 py-1 text-xs font-semibold", className)}>{children}</span>;
}

function Modal({ title, children, onClose, wide = false }) {
  useEffect(() => {
    const onKey = (event) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4">
      <div className={classNames("max-h-[92vh] w-full overflow-hidden rounded-xl bg-stone-50 shadow-2xl", wide ? "max-w-6xl" : "max-w-2xl")}>
        <div className="flex items-center justify-between border-b border-stone-200 bg-white px-5 py-4">
          <h2 className="text-lg font-semibold text-stone-900">{title}</h2>
          <Button variant="ghost" className="h-9 w-9 p-0" onClick={onClose} aria-label="Close modal"><X size={18} /></Button>
        </div>
        <div className="max-h-[calc(92vh-72px)] overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center">
      <Icon className="mx-auto mb-3 text-stone-400" size={28} />
      <h3 className="font-semibold text-stone-800">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-stone-500">{text}</p>
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

async function uploadFile(event, callback, options = {}) {
  const file = event.target.files?.[0];
  if (!file) return;
  const report = (msg) => (options.onError ? options.onError(msg) : window.alert(msg));
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("caption", options.caption || file.name);
    formData.append("usedBy", options.usedBy || "");
    const response = await fetch("/api/admin/media/upload", {
      method: "POST",
      body: formData,
    });
    const payload = await response.json().catch(() => ({}));
    if (response.ok && payload.data?.url) {
      callback(payload.data.url, payload.data);
      return;
    }
    // Only fall back to an inline base64 image when storage isn't set up at all
    // (503, e.g. local dev without Supabase). For any other server error, surface
    // it — silently embedding a huge data URL used to make later saves fail with
    // "Request too large".
    if (response.status !== 503) {
      report(payload.error || `Upload failed (${response.status}). Please try again.`);
      return;
    }
  } catch {
    // Network error — fall through to local base64 storage for offline dev.
  }
  const reader = new FileReader();
  reader.onload = () => callback(reader.result, {
    id: uid("media"),
    url: reader.result,
    caption: options.caption || file.name,
    usedBy: options.usedBy || "",
  });
  reader.readAsDataURL(file);
}

function SeoEditorFields({ value, onChange, allPages = [] }) {
  const update = (key, next) => onChange({ ...value, [key]: next });
  const score = scoreSeo(value, allPages);
  const [jsonMessage, setJsonMessage] = useState("");
  return (
    <div className="grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
      <div className="space-y-5">
        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-semibold text-stone-900">Basic SEO</h3>
            <Badge className={scoreColor(score)}>{score}/100</Badge>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Page title" hint={`${(value.seoTitle || "").length}/60`}>
              <TextInput value={value.seoTitle || ""} onChange={(e) => update("seoTitle", e.target.value)} />
            </Field>
            <Field label="Canonical URL">
              <TextInput value={value.canonical || ""} onChange={(e) => update("canonical", e.target.value)} />
            </Field>
            <Field label="Meta description" hint={`${(value.metaDescription || "").length}/160`} className="md:col-span-2">
              <TextArea value={value.metaDescription || ""} onChange={(e) => update("metaDescription", e.target.value)} />
            </Field>
            <Field label="Robots index">
              <Select value={value.robotsIndex || "index"} onChange={(e) => update("robotsIndex", e.target.value)}>
                <option>index</option>
                <option>noindex</option>
              </Select>
            </Field>
            <Field label="Robots follow">
              <Select value={value.robotsFollow || "follow"} onChange={(e) => update("robotsFollow", e.target.value)}>
                <option>follow</option>
                <option>nofollow</option>
              </Select>
            </Field>
          </div>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <h3 className="mb-3 font-semibold text-stone-900">Open Graph & Twitter</h3>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="OG title"><TextInput value={value.ogTitle || ""} onChange={(e) => update("ogTitle", e.target.value)} /></Field>
            <Field label="OG type"><Select value={value.ogType || "website"} onChange={(e) => update("ogType", e.target.value)}><option>website</option><option>article</option><option>product</option></Select></Field>
            <Field label="OG description" className="md:col-span-2"><TextArea value={value.ogDescription || ""} onChange={(e) => update("ogDescription", e.target.value)} /></Field>
            <Field label="OG image URL" className="md:col-span-2"><TextInput value={value.ogImage || ""} onChange={(e) => update("ogImage", e.target.value)} /></Field>
            {value.ogImage && <img src={value.ogImage} alt="" className="h-28 w-44 rounded-lg object-cover" />}
            <Field label="Twitter card"><Select value={value.twitterCard || "summary_large_image"} onChange={(e) => update("twitterCard", e.target.value)}><option>summary</option><option>summary_large_image</option></Select></Field>
            <Field label="Twitter title"><TextInput value={value.twitterTitle || ""} onChange={(e) => update("twitterTitle", e.target.value)} /></Field>
            <Field label="Twitter image URL"><TextInput value={value.twitterImage || ""} onChange={(e) => update("twitterImage", e.target.value)} /></Field>
            <Field label="Twitter description" className="md:col-span-2"><TextArea value={value.twitterDescription || ""} onChange={(e) => update("twitterDescription", e.target.value)} /></Field>
          </div>
        </section>

        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <h3 className="mb-3 font-semibold text-stone-900">Schema & Advanced</h3>
          <div className="grid gap-4">
            <Field label="Schema type">
              <Select value={value.schemaType || "Article"} onChange={(e) => update("schemaType", e.target.value)}>
                {["Article", "LocalBusiness", "Product", "FAQ", "BreadcrumbList", "Event", "Course"].map((item) => <option key={item}>{item}</option>)}
              </Select>
            </Field>
            <Field label="JSON-LD editor">
              <TextArea rows={9} value={value.schemaJson || ""} onChange={(e) => update("schemaJson", e.target.value)} className="font-mono" />
            </Field>
            <div className="flex items-center gap-3">
              <Button variant="secondary" onClick={() => setJsonMessage(isValidJson(value.schemaJson) ? "Valid JSON-LD" : "Invalid JSON. Check commas, quotes, and braces.")}>
                <ShieldCheck size={16} /> Validate JSON
              </Button>
              {jsonMessage && <span className={classNames("text-sm", jsonMessage.startsWith("Valid") ? "text-emerald-700" : "text-red-600")}>{jsonMessage}</span>}
            </div>
            <Field label="Custom head tags"><TextArea value={value.customHeadTags || ""} onChange={(e) => update("customHeadTags", e.target.value)} /></Field>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Sitemap priority" hint={value.sitemapPriority || 0.5}>
                <input type="range" min="0.1" max="1" step="0.1" value={value.sitemapPriority || 0.5} onChange={(e) => update("sitemapPriority", Number(e.target.value))} className="w-full accent-emerald-600" />
              </Field>
              <Field label="Change frequency">
                <Select value={value.changeFrequency || "weekly"} onChange={(e) => update("changeFrequency", e.target.value)}>
                  {["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"].map((item) => <option key={item}>{item}</option>)}
                </Select>
              </Field>
            </div>
          </div>
        </section>
      </div>
      <aside className="space-y-4">
        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <h3 className="mb-3 font-semibold text-stone-900">Google Preview</h3>
          <p className="text-xs text-emerald-700">{value.canonical}</p>
          <p className="mt-1 text-lg text-blue-700">{value.seoTitle || "Untitled page"}</p>
          <p className="mt-1 text-sm leading-relaxed text-stone-600">{value.metaDescription || "Add a meta description to preview the search snippet."}</p>
        </section>
        <section className="rounded-xl border border-stone-200 bg-white p-4">
          <h3 className="mb-3 font-semibold text-stone-900">Score Checklist</h3>
          {[
            ["Title present and <= 60 chars", value.seoTitle && value.seoTitle.length <= 60],
            ["Description present and <= 160 chars", value.metaDescription && value.metaDescription.length <= 160],
            ["OG image present", value.ogImage || value.featuredImage],
            ["Valid schema markup", value.schemaJson && isValidJson(value.schemaJson)],
            ["Canonical URL set", value.canonical],
            ["Robots index, follow", value.robotsIndex === "index" && value.robotsFollow === "follow"],
          ].map(([label, ok]) => (
            <div key={label} className="flex items-center gap-2 py-1 text-sm text-stone-600">
              <Check size={15} className={ok ? "text-emerald-600" : "text-stone-300"} /> {label}
            </div>
          ))}
        </section>
      </aside>
    </div>
  );
}

function Dashboard({ data, setActive }) {
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/bookings")
      .then((r) => r.json())
      .then((json) => { if (json.data) setBookings(json.data); })
      .catch(() => {})
      .finally(() => setBookingsLoading(false));
  }, []);

  const activeSessions = data.sessions.filter((s) => s.status === "Active");
  const lowSpots       = data.sessions.filter((s) => sessionTracksCapacity(s) && s.capacity - s.enrolled < 3 && s.status !== "Archived");
  const mostPopular    = [...data.sessions].sort((a, b) => b.views - a.views)[0];
  const pendingBookings = bookings.filter((b) => b.status === "pending").length;
  const publishedPosts  = data.blogs.filter((b) => b.status === "Published").length;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {[
          ["Total Bookings",        bookingsLoading ? "—" : bookings.length, Bell],
          ["Pending Bookings",      bookingsLoading ? "—" : pendingBookings,  Clock],
          ["Active Sessions",       activeSessions.length,                     CalendarDays],
          ["Published Blog Posts",  publishedPosts,                            BookOpen],
        ].map(([label, value, Icon]) => (
          <div key={label} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
            <Icon className="text-emerald-600" />
            <p className="mt-4 text-sm text-stone-500">{label}</p>
            <p className="mt-1 text-3xl font-semibold text-stone-900">{value}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h3 className="mb-4 font-semibold text-stone-900">Sessions Overview</h3>
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 lg:grid-cols-5">
          <div className="rounded-lg bg-emerald-50 p-3"><p className="text-xs text-emerald-700">Active this week</p><p className="mt-1 text-2xl font-semibold text-emerald-900">{activeSessions.length}</p></div>
          <div className="rounded-lg bg-teal-50 p-3 min-w-0"><p className="text-xs text-teal-700">Most popular</p><p className="mt-1 truncate text-sm font-semibold text-teal-900" title={mostPopular?.name}>{mostPopular?.name || "—"}</p></div>
          <div className="rounded-lg bg-amber-50 p-3"><p className="text-xs text-amber-700">Low spots (&lt;3)</p><p className="mt-1 text-2xl font-semibold text-amber-900">{lowSpots.length}</p></div>
          <div className="rounded-lg bg-red-50 p-3"><p className="text-xs text-red-700">Fully booked</p><p className="mt-1 text-2xl font-semibold text-red-900">{data.sessions.filter((s) => sessionTracksCapacity(s) && s.enrolled >= s.capacity).length}</p></div>
          <div className="rounded-lg bg-stone-100 p-3"><p className="text-xs text-stone-600">Upcoming</p><p className="mt-1 text-2xl font-semibold text-stone-900">{data.sessions.filter((s) => s.status === "Upcoming").length}</p></div>
        </div>
      </section>

      <div className="grid gap-4 xl:grid-cols-3">
        <MiniTable title="Recent Blog Posts" action={() => setActive("blog")} columns={["Title", "Status"]} rows={data.blogs.slice(0, 5).map((post) => [post.title, post.status])} />
        <MiniTable title="Upcoming Sessions" action={() => setActive("sessions")} columns={["Session", "Instructor", "Spots"]} rows={data.sessions.slice(0, 5).map((session) => [session.name, sessionInstructorName(session, data.instructors), sessionSpotsLabel(session)])} />
        <MiniTable title="SEO Health Overview" action={() => setActive("seo")} columns={["Page", "Score", "Missing"]} rows={data.seoPages.slice(0, 5).map((page) => [page.pageName, `${scoreSeo(page, data.seoPages)}/100`, scoreSeo(page, data.seoPages) > 80 ? "None" : "Review tags"])} />
      </div>
    </div>
  );
}

function MiniTable({ title, columns, rows, action }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4 overflow-hidden">
      <div className="mb-3 flex items-center justify-between gap-2">
        <h3 className="truncate font-semibold text-stone-900">{title}</h3>
        <Button variant="ghost" onClick={action}>Open</Button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-left text-sm">
          <thead className="text-xs uppercase text-stone-400">
            <tr>{columns.map((item, idx) => <th key={item} className={classNames("py-2", idx === 0 ? "w-1/2" : "w-1/4")}>{item}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {rows.map((row, index) => (
              <tr key={index}>{row.map((cell, idx) => (
                <td key={idx} className="truncate py-2 pr-2 text-stone-700" title={typeof cell === "string" ? cell : undefined}>{cell}</td>
              ))}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

// ── Share previews / SEO ──────────────────────────────────────────────────────
// The title and blurb that WhatsApp, Facebook, LinkedIn and Google show when a
// link to the site is shared. This screen previously kept its edits in the
// browser only — nothing was ever sent to the server — so changes appeared to
// save and then vanished. It now reads and writes the same Page Content record
// the pages themselves render from.
function SeoManager({ toast }) {
  const [pages, setPages]     = useState(null);
  const [error, setError]     = useState("");
  const [query, setQuery]     = useState("");
  const [selected, setSelected] = useState(null);
  const [saving, setSaving]   = useState(false);
  const [dirty, setDirty]     = useState(false);

  const load = () => {
    setError("");
    // /api/admin/share-previews returns the effective text for every page the
    // site has, not just the ones in the last save, and keeps only genuine
    // edits when written back.
    fetchJson("/api/admin/share-previews")
      .then((res) => {
        const list = res.pages || [];
        setPages(list);
        setSelected((cur) => cur ?? list[0]?.path ?? null);
        setDirty(false);
      })
      .catch((e) => { setPages([]); setError(e.message || "Could not load share previews"); });
  };
  useEffect(load, []);

  const setPage = (path, patch) => {
    setPages((list) => list.map((p) => (p.path === path ? { ...p, ...patch } : p)));
    setDirty(true);
  };

  async function save() {
    setSaving(true);
    try {
      await fetchJson("/api/admin/share-previews", { method: "PUT", body: JSON.stringify({ pages }) });
      toast("Share text saved — new shares show it within a few minutes");
      setDirty(false);
    } catch (e) {
      toast(e.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (pages === null) {
    return <div className="space-y-4">{Array.from({ length: 3 }, (_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-stone-200" />)}</div>;
  }
  if (error) {
    return <EmptyState icon={AlertTriangle} title="Couldn't load share previews" text={error} action={<Button onClick={load}><RefreshCw size={16} /> Retry</Button>} />;
  }

  const q = query.trim().toLowerCase();
  const visible = pages.filter((p) => !q || `${p.path} ${p.label} ${p.title}`.toLowerCase().includes(q));
  const current = pages.find((p) => p.path === selected) || visible[0];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Share previews</h2>
          <p className="text-sm text-stone-500">What people see when a link to a page is pasted into WhatsApp, Facebook or Google — {pages.length} pages.</p>
        </div>
        <div className="flex items-center gap-2">
          {dirty && <Badge className="bg-amber-100 text-amber-700">Unsaved changes</Badge>}
          <Button onClick={save} disabled={saving || !dirty}><Save size={16} /> {saving ? "Saving…" : "Save & Publish"}</Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[280px_1fr]">
        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 text-stone-400" size={16} />
            <TextInput className="pl-9" placeholder="Find a page" value={query} onChange={(e) => setQuery(e.target.value)} />
          </div>
          <div className="max-h-[28rem] space-y-1 overflow-y-auto rounded-xl border border-stone-200 bg-white p-2">
            {visible.map((p) => (
              <button
                key={p.path}
                type="button"
                onClick={() => setSelected(p.path)}
                className={classNames(
                  "w-full truncate rounded-lg px-3 py-2 text-left text-sm transition",
                  current?.path === p.path ? "bg-emerald-50 font-medium text-emerald-800" : "text-stone-600 hover:bg-stone-50",
                )}
              >
                {p.label || p.path}
              </button>
            ))}
            {visible.length === 0 && <p className="p-3 text-sm text-stone-400">No pages match.</p>}
          </div>
        </div>

        {current && (
          <div className="space-y-4 rounded-xl border border-stone-200 bg-white p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{current.path}</p>

            <Field label="Share title" hint={`${(current.title || "").length} characters · about 60 shows`}>
              <TextInput value={current.title || ""} onChange={(e) => setPage(current.path, { title: e.target.value })} />
            </Field>
            <Field label="Share text" hint={`${(current.description || "").length} characters · about 150 shows`}>
              <TextArea rows={3} value={current.description || ""} onChange={(e) => setPage(current.path, { description: e.target.value })} />
            </Field>
            <Field label="Preview image" hint="leave blank to use the site-wide default">
              <ImageField value={current.image} onChange={(v) => setPage(current.path, { image: v })} toast={toast} />
            </Field>

            {/* Roughly how the link will look once shared. */}
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-stone-500">Preview</p>
              <div className="max-w-md overflow-hidden rounded-lg border border-stone-200">
                <div className="flex h-24 items-center justify-center bg-stone-100 text-xs text-stone-400">
                  {current.image ? <img src={current.image} alt="" className="h-full w-full object-cover" /> : "default share image"}
                </div>
                <div className="space-y-1 bg-white p-3">
                  <p className="line-clamp-2 text-sm font-semibold text-stone-900">{current.title || "(no title)"}</p>
                  <p className="line-clamp-3 text-xs text-stone-500">{current.description || "(no description)"}</p>
                  <p className="text-xs text-stone-400">yogmandu.com</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


function BlogManager({ blogs, setBlogs, media, setMedia, toast }) {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [sort, setSort] = useState("Date");
  const [selected, setSelected] = useState([]);
  const [editing, setEditing] = useState(null);
  const filtered = blogs
    .filter((post) => status === "All" || post.status === status)
    .filter((post) => `${post.title} ${post.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === "Views" ? b.views - a.views : sort === "Title" ? a.title.localeCompare(b.title) : sort === "Status" ? a.status.localeCompare(b.status) : b.createdAt.localeCompare(a.createdAt));

  const bulk = (nextStatus) => {
    setBlogs(blogs.map((post) => selected.includes(post.id) ? { ...post, status: nextStatus } : post));
    setSelected([]);
    toast(`Selected posts moved to ${nextStatus}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <div className="relative"><Search className="absolute left-3 top-2.5 text-stone-400" size={16} /><TextInput placeholder="Search posts or tags" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" /></div>
          <Select value={status} onChange={(e) => setStatus(e.target.value)}>{["All", ...STATUSES].map((item) => <option key={item}>{item}</option>)}</Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value)}>{["Date", "Views", "Title", "Status"].map((item) => <option key={item}>{item}</option>)}</Select>
        </div>
        <div className="flex items-center gap-3">
          {/* Shows at a glance whether the list is filtered or simply empty. */}
          <span className="text-xs text-stone-500">
            {filtered.length === blogs.length
              ? `${blogs.length} post${blogs.length === 1 ? "" : "s"}`
              : `${filtered.length} of ${blogs.length} posts shown`}
          </span>
          <Button onClick={() => setEditing(newPost())}><Plus size={16} /> New Post</Button>
        </div>
      </div>
      {selected.length > 0 && <div className="flex flex-wrap items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900"><span>{selected.length} selected</span><Button variant="secondary" onClick={() => bulk("Published")}>Publish</Button><Button variant="secondary" onClick={() => bulk("Archived")}>Archive</Button><Button variant="danger" onClick={() => { setBlogs(blogs.filter((post) => !selected.includes(post.id))); setSelected([]); toast("Selected posts deleted"); }}>Delete</Button></div>}
      <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr><th className="p-3"><input type="checkbox" onChange={(e) => setSelected(e.target.checked ? filtered.map((post) => post.id) : [])} /></th>{["Title", "Author", "Category", "Tags", "Status", "Views", "Date Created", "Actions"].map((item) => <th key={item} className="p-3">{item}</th>)}</tr></thead>
          <tbody className="divide-y divide-stone-100">
            {filtered.map((post) => (
              <tr key={post.id} className="hover:bg-stone-50">
                <td className="p-3"><input type="checkbox" checked={selected.includes(post.id)} onChange={(e) => setSelected(e.target.checked ? [...selected, post.id] : selected.filter((id) => id !== post.id))} /></td>
                <td className="p-3 font-medium text-stone-900">{post.title}</td>
                <td className="p-3 text-stone-600">{post.author}</td>
                <td className="p-3 text-stone-600">{post.category}</td>
                <td className="p-3"><div className="flex flex-wrap gap-1">{(post.tags ?? []).slice(0, 2).map((tag) => <Badge key={tag} className="bg-stone-100 text-stone-600">{tag}</Badge>)}</div></td>
                <td className="p-3"><Badge className={post.status === "Published" ? "bg-emerald-100 text-emerald-700" : "bg-stone-100 text-stone-600"}>{post.status}</Badge></td>
                <td className="p-3 text-stone-600">{(post.views ?? 0).toLocaleString()}</td>
                <td className="p-3 text-stone-600">{post.createdAt}</td>
                <td className="p-3"><Button variant="ghost" onClick={() => setEditing(post)}><Edit3 size={16} /></Button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {editing && <BlogEditor post={editing} blogs={blogs} setBlogs={setBlogs} media={media} setMedia={setMedia} onClose={() => setEditing(null)} toast={toast} />}
    </div>
  );
}

function newPost() {
  const title = "Untitled Yogmandu Post";
  return {
    id: uid("post"),
    title,
    slug: slugify(title),
    excerpt: "",
    body: "",
    featuredImage: "",
    gallery: [],
    author: "Priya Sharma",
    category: "Practice",
    tags: [],
    status: "Draft",
    views: 0,
    createdAt: new Date().toISOString().slice(0, 10),
    publishDate: new Date().toISOString().slice(0, 16),
    allowComments: true,
    featured: false,
    revisions: [],
    lastSavedAt: new Date().toISOString(),
    seoTitle: title,
    metaDescription: "",
    canonical: "https://yogmandu.com/blog/untitled-yogmandu-post",
    robotsIndex: "index",
    robotsFollow: "follow",
    ogTitle: title,
    ogDescription: "",
    ogImage: "",
    ogType: "article",
    twitterCard: "summary_large_image",
    twitterTitle: title,
    twitterDescription: "",
    twitterImage: "",
    schemaType: "Article",
    schemaJson: JSON.stringify({ "@context": "https://schema.org", "@type": "Article", headline: title }, null, 2),
    customHeadTags: "",
    sitemapPriority: 0.6,
    changeFrequency: "monthly",
  };
}

function BlogEditor({ post, blogs, setBlogs, media, setMedia, onClose, toast }) {
  const [draft, setDraft] = useState(post);
  const [tab, setTab] = useState("Content");
  const [preview, setPreview] = useState(false);
  const exists = blogs.some((item) => item.id === post.id);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setDraft((current) => ({ ...current, lastSavedAt: new Date().toISOString(), revisions: [snapshot(current), ...(current.revisions || [])].slice(0, 5) }));
    }, 30000);
    return () => window.clearInterval(timer);
  }, []);

  const save = () => {
    const next = { ...draft, readingTime: readTime(draft.body), lastSavedAt: new Date().toISOString(), revisions: [snapshot(draft), ...(draft.revisions || [])].slice(0, 5) };
    setBlogs(exists ? blogs.map((item) => item.id === next.id ? next : item) : [next, ...blogs]);
    toast("Post saved");
    onClose();
  };

  const bodyRef = useRef(null);
  const selRef  = useRef(null);
  // Record the caret/selection while the textarea still has it.
  const rememberSel = () => {
    const el = bodyRef.current;
    if (el) selRef.current = { start: el.selectionStart, end: el.selectionEnd };
  };

  const wrap = (before, after = before) => {
    const el = bodyRef.current;
    const next = applyMarkdown(el, draft.body, before, after, selRef.current);
    if (!next) {
      if (el) el.focus();
      toast("Click in the article text first, then choose a format");
      return;
    }
    selRef.current = { start: next.from, end: next.to };
    setDraft({ ...draft, body: next.body });
    // Restore focus and reselect the affected text so the user can keep typing
    // or immediately apply a second marker.
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(next.from, next.to);
    });
  };

  const insertAtEnd = (snippet) => {
    setDraft({ ...draft, body: `${draft.body}${draft.body ? "\n\n" : ""}${snippet}` });
  };

  const insertImageByUrl = () => {
    const url = window.prompt("Image URL (paste a direct link to a .jpg/.png/.webp)");
    if (!url) return;
    const alt = window.prompt("Alt text (describe the image)") || "Image";
    insertAtEnd(`![${alt}](${url.trim()})`);
  };

  const insertImageByUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("caption", draft.title || "Blog image");
      formData.append("usedBy", draft.id);
      const response = await fetch("/api/admin/media/upload", { method: "POST", body: formData });
      const payload  = await response.json().catch(() => ({}));
      if (response.ok && payload.data?.url) {
        const alt = draft.title || file.name.replace(/\.[^.]+$/, "");
        insertAtEnd(`![${alt}](${payload.data.url})`);
        setMedia([payload.data, ...media]);
        toast("Image inserted");
      } else {
        toast(payload.error || "Upload failed");
      }
    } catch (err) {
      toast(err.message || "Upload failed");
    }
  };

  return (
    <Modal title={draft.title || "Post Editor"} onClose={onClose} wide>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">{["Content", "SEO", "Revisions"].map((item) => <Button key={item} variant={tab === item ? "primary" : "secondary"} onClick={() => setTab(item)}>{item}</Button>)}</div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => setPreview(true)}><Eye size={16} /> Preview</Button>
          <Button variant="secondary" onClick={() => { const copy = { ...draft, id: uid("post"), title: `${draft.title} Copy`, slug: `${draft.slug}-copy`, status: "Draft" }; setBlogs([copy, ...blogs]); toast("Post duplicated"); }}>Duplicate</Button>
          {exists && <Button variant="danger" onClick={() => { if (confirm("Delete this post?")) { setBlogs(blogs.filter((item) => item.id !== draft.id)); toast("Post deleted"); onClose(); } }}><Trash2 size={16} /> Delete</Button>}
          <Button onClick={save}><Save size={16} /> Save</Button>
        </div>
      </div>
      {tab === "Content" && (
        <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
          <div className="space-y-4">
            <Field label="Title" hint={`${draft.title.length} chars`}><TextInput value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value, slug: slugify(e.target.value), seoTitle: e.target.value, ogTitle: e.target.value, twitterTitle: e.target.value })} /></Field>
            <Field label="Slug" hint={`/blog/${draft.slug}`}><TextInput value={draft.slug} onChange={(e) => setDraft({ ...draft, slug: slugify(e.target.value), canonical: `https://yogmandu.com/blog/${slugify(e.target.value)}` })} /></Field>
            <Field label="Excerpt" hint={`${draft.excerpt.length}/160`}><TextArea maxLength={160} value={draft.excerpt} onChange={(e) => setDraft({ ...draft, excerpt: e.target.value, metaDescription: e.target.value })} /></Field>
            <div className="rounded-xl border border-stone-200 bg-white p-3">
              <div className="mb-3 flex flex-wrap gap-2">
                {[["B", "**", "**"], ["I", "_", "_"], ["U", "<u>", "</u>"], ["S", "~~", "~~"], ["H1", "# ", ""], ["H2", "## ", ""], ["H3", "### ", ""], ["H4", "#### ", ""], ["•", "- ", ""], ["1.", "1. ", ""], ["Quote", "> ", ""], ["Code", "`", "`"], ["Block", "```\n", "\n```"], ["HR", "\n---\n", ""]].map(([label, before, after]) => <Button key={label} variant="secondary" onClick={() => wrap(before, after)}>{label}</Button>)}
                <Button variant="secondary" onClick={() => wrap("[link text](", ")") }><Link size={15} /> Link</Button>
                <Button variant="secondary" onClick={insertImageByUrl}><Image size={15} /> Image URL</Button>
                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">
                  <Upload size={15} /> Upload
                  <input type="file" accept="image/*" className="hidden" onChange={insertImageByUpload} />
                </label>
              </div>
              <p className="mb-2 text-xs text-stone-500">Insert images on their own line. Markdown: <code className="rounded bg-stone-100 px-1">![alt](url)</code></p>
              <TextArea ref={bodyRef} rows={14} value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} onSelect={rememberSel} onKeyUp={rememberSel} onClick={rememberSel} onFocus={rememberSel} />
            </div>
            <GalleryEditor items={draft.gallery || []} onChange={(gallery) => setDraft({ ...draft, gallery })} />
          </div>
          <aside className="space-y-4">
            <Field label="Featured Image"><TextInput value={draft.featuredImage} onChange={(e) => setDraft({ ...draft, featuredImage: e.target.value, ogImage: e.target.value, twitterImage: e.target.value })} /></Field>
            <input type="file" accept="image/*" onChange={(e) => uploadFile(e, (url, item) => { setDraft({ ...draft, featuredImage: url, ogImage: url, twitterImage: url }); setMedia([item || { id: uid("media"), url, caption: draft.title, usedBy: draft.id }, ...media]); }, { caption: draft.title, usedBy: draft.id })} className="text-sm" />
            {draft.featuredImage && <img src={draft.featuredImage} alt="" className="h-40 w-full rounded-xl object-cover" />}
            <Field label="Author"><TextInput value={draft.author} onChange={(e) => setDraft({ ...draft, author: e.target.value })} /></Field>
            <Field label="Category"><TextInput value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} /></Field>
            <TagInput value={draft.tags} onChange={(tags) => setDraft({ ...draft, tags })} />
            <Field label="Publish Date"><TextInput type="datetime-local" value={draft.publishDate} onChange={(e) => setDraft({ ...draft, publishDate: e.target.value })} /></Field>
            <Field label="Status"><Select value={draft.status} onChange={(e) => setDraft({ ...draft, status: e.target.value })}>{STATUSES.map((item) => <option key={item}>{item}</option>)}</Select></Field>
            <div className="rounded-xl bg-stone-100 p-3 text-sm text-stone-600">Reading time: {readTime(draft.body)} min</div>
            <Toggle label="Allow comments" checked={draft.allowComments} onChange={(checked) => setDraft({ ...draft, allowComments: checked })} />
            <Toggle label="Featured post" checked={draft.featured} onChange={(checked) => setDraft({ ...draft, featured: checked })} />
          </aside>
        </div>
      )}
      {tab === "SEO" && <SeoEditorFields value={draft} onChange={setDraft} allPages={blogs} />}
      {tab === "Revisions" && <div className="space-y-3">{(draft.revisions || []).length ? (draft.revisions || []).map((rev) => <div key={rev.savedAt} className="flex items-center justify-between rounded-xl border border-stone-200 bg-white p-3"><div><p className="font-medium">{rev.title}</p><p className="text-sm text-stone-500">{new Date(rev.savedAt).toLocaleString()}</p></div><Button variant="secondary" onClick={() => setDraft({ ...draft, ...rev })}><RefreshCw size={16} /> Restore</Button></div>) : <EmptyState icon={Clock} title="No revisions yet" text="Auto-save keeps the last five saved versions here." />}</div>}
      {preview && <Modal title="Post Preview" onClose={() => setPreview(false)} wide><article className="mx-auto max-w-3xl rounded-xl bg-white p-8"><h1 className="text-4xl font-semibold text-stone-900">{draft.title}</h1><p className="mt-3 text-stone-500">{draft.excerpt}</p>{draft.featuredImage && <img src={draft.featuredImage} alt="" className="my-6 h-72 w-full rounded-xl object-cover" />}<pre className="whitespace-pre-wrap font-sans leading-7 text-stone-700">{draft.body}</pre></article></Modal>}
    </Modal>
  );
}

function snapshot(post) {
  return { title: post.title, excerpt: post.excerpt, body: post.body, savedAt: new Date().toISOString() };
}

function TagInput({ value, onChange, label = "Tags" }) {
  const [text, setText] = useState("");
  return (
    <Field label={label}>
      <div className="rounded-lg border border-stone-300 bg-white p-2 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-100">
        <div className="mb-2 flex flex-wrap gap-1">{value.map((tag) => <Badge key={tag} className="bg-emerald-100 text-emerald-700">{tag}<button className="ml-1" onClick={() => onChange(value.filter((item) => item !== tag))}>x</button></Badge>)}</div>
        <input className="w-full text-sm outline-none" value={text} placeholder="Type and press Enter" onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && text.trim()) { e.preventDefault(); onChange([...new Set([...value, text.trim()])]); setText(""); } }} />
      </div>
    </Field>
  );
}

function Toggle({ label, checked, onChange }) {
  return <label className="flex items-center justify-between rounded-lg border border-stone-200 bg-white p-3 text-sm font-medium text-stone-700"><span>{label}</span><input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-5 w-5 accent-emerald-600" /></label>;
}

// `items` defaults to [] because most saved records predate this field and
// store no `gallery` at all. Without the default, items.map() below threw
// "Cannot read properties of undefined (reading 'map')" and the editor
// modal crashed on open — which silently blocked editing 14 of 19 posts.

/**
 * Apply a markdown marker to whatever is selected in a textarea.
 *
 * The old toolbar ignored the selection entirely and appended the literal
 * string "selected text" to the end of the body, so highlighting a line and
 * clicking H2 or B did nothing to that line — the client reported this as
 * "H1/H2/H3 and bolding not working".
 *
 * Inline markers (bold, italic, code) wrap the selection. Block markers —
 * where `after` is empty, i.e. headings, list bullets, quotes — prefix each
 * selected line and strip any marker already there, so clicking H3 on a line
 * that is already "## Foo" gives "### Foo" rather than "### ## Foo".
 *
 * Returns the new body plus the selection range to restore afterwards.
 */
function applyMarkdown(el, body, before, after, remembered) {
  // Prefer the selection recorded while the caret was actually in the textarea.
  // Reading it off the element at click time is unreliable: the toolbar button
  // takes focus first, and if the box has never been clicked selectionStart is
  // 0, which silently formats line 1 instead of where the user is looking —
  // indistinguishable from "the button does nothing".
  const sel = remembered
    || (el && typeof el.selectionStart === "number" && (el.selectionStart > 0 || el.selectionEnd > 0)
        ? { start: el.selectionStart, end: el.selectionEnd }
        : null);
  // No caret anywhere means we genuinely don't know what to format. Appending
  // to the end is what used to happen, and it reads as a bug: stray ** turn up
  // at the bottom and the view jumps down there. Say so instead.
  if (!sel) return null;
  const start = sel.start;
  const end   = sel.end;

  // Block-level marker: operate on whole lines.
  if (after === "") {
    const lineStart = body.lastIndexOf("\n", start - 1) + 1;
    let lineEnd = body.indexOf("\n", end);
    if (lineEnd === -1) lineEnd = body.length;
    const target = body.slice(lineStart, lineEnd);
    const lines = (target || "Heading").split("\n");
    const out = lines
      .map((line) => before + line.replace(/^(#{1,6} +|[-*+] +|\d+\. +|> +)/, ""))
      .join("\n");
    return {
      body: body.slice(0, lineStart) + out + body.slice(lineEnd),
      from: lineStart + before.length,
      to: lineStart + out.length,
    };
  }

  // Inline marker: wrap the selection, or insert a placeholder to overtype.
  const selected = body.slice(start, end);
  const text = selected || "text";
  const out = before + text + after;
  return {
    body: body.slice(0, start) + out + body.slice(end),
    from: start + before.length,
    to: start + before.length + text.length,
  };
}

function GalleryEditor({ items = [], onChange }) {
  return (
    <section className="rounded-xl border border-stone-200 bg-white p-4">
      <div className="mb-3 flex items-center justify-between"><h3 className="font-semibold">Image Gallery</h3><Button variant="secondary" onClick={() => onChange([...items, { id: uid("gallery"), url: "", caption: "" }])}><Plus size={16} /> Add Image</Button></div>
      <div className="grid gap-3 md:grid-cols-2">{items.map((item, index) => <div key={item.id} className="rounded-lg border border-stone-200 p-3"><TextInput placeholder="Image URL" value={item.url} onChange={(e) => onChange(items.map((img) => img.id === item.id ? { ...img, url: e.target.value } : img))} /><TextInput placeholder="Caption" value={item.caption} onChange={(e) => onChange(items.map((img) => img.id === item.id ? { ...img, caption: e.target.value } : img))} className="mt-2" />{item.url && <img src={item.url} alt="" className="mt-2 h-28 w-full rounded-lg object-cover" />}<div className="mt-2 flex gap-2"><Button variant="secondary" disabled={index === 0} onClick={() => { const next = [...items]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; onChange(next); }}>Up</Button><Button variant="secondary" disabled={index === items.length - 1} onClick={() => { const next = [...items]; [next[index + 1], next[index]] = [next[index], next[index + 1]]; onChange(next); }}>Down</Button><Button variant="danger" onClick={() => onChange(items.filter((img) => img.id !== item.id))}><Trash2 size={16} /></Button></div></div>)}</div>
    </section>
  );
}

function SessionsManager({ sessions, setSessions, instructors, setInstructors, media, setMedia, sessionTypes = SESSION_TYPES, setSessionTypes, toast }) {
  const [view, setView] = useState("Table");
  const [tab, setTab] = useState("Sessions");
  const [editingTypes, setEditingTypes] = useState(false);
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useReducer((state, patch) => ({ ...state, ...patch }), { type: "All", instructor: "All", level: "All", status: "All", day: "All" });
  const [editing, setEditing] = useState(null);
  const matchesFilters = (session) => {
    const instructor = instructors.find((item) => item.id === session.instructorId)?.name || "";
    return (filters.type === "All" || session.type === filters.type) && (filters.instructor === "All" || session.instructorId === filters.instructor) && (filters.level === "All" || session.level === filters.level) && (filters.status === "All" || session.status === filters.status) && (filters.day === "All" || session.days.includes(filters.day)) && `${session.name} ${instructor} ${session.tags.join(" ")}`.toLowerCase().includes(query.toLowerCase());
  };
  // Website order first (display_order / priority), falling back to day of week
  // then start time. Sessions that have never been re-ordered all share the same
  // priority, so the list still reads Sunday → Saturday out of the box.
  const filtered = sessions.filter(matchesFilters).sort(compareByWebsiteOrder);

  // Re-ordering only makes sense against the full, unfiltered list — otherwise
  // "move up" would jump over rows the admin cannot see.
  const filtersActive = query.trim() !== "" || Object.values(filters).some((v) => v !== "All");

  // Move one session up/down and renumber every session's priority to match the
  // new visual order. priority → display_order in the API, which is what the
  // public schedule sorts by, so the admin list and the website always agree.
  const moveSession = (id, direction) => {
    const ordered = [...sessions].sort(compareByWebsiteOrder);
    const from = ordered.findIndex((s) => s.id === id);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= ordered.length) return;
    [ordered[from], ordered[to]] = [ordered[to], ordered[from]];
    const rank = new Map(ordered.map((s, i) => [s.id, i + 1]));
    setSessions((items) => items.map((s) => ({ ...s, priority: rank.get(s.id) ?? s.priority })));
    toast("Order updated");
  };

  // After editing, if the current search/filters would hide the saved session,
  // clear them so the user never "loses" the class they were just editing.
  const revealSaved = (saved) => {
    if (matchesFilters(saved)) return;
    setQuery("");
    setFilters({ type: "All", instructor: "All", level: "All", status: "All", day: "All" });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">{["Sessions", "Weekly Schedule", "Instructors"].map((item) => <Button key={item} variant={tab === item ? "primary" : "secondary"} onClick={() => setTab(item)}>{item}</Button>)}</div>
        {tab === "Sessions" && (
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => setEditingTypes(true)}><Tag size={16} /> Manage types</Button>
            <Button onClick={() => setEditing(newSession(instructors[0]?.id, sessionTypes[0]))}><Plus size={16} /> Add New Session</Button>
          </div>
        )}
      </div>

      {tab === "Sessions" && (
        <>
          <div className="grid gap-3 rounded-xl border border-stone-200 bg-white p-4 md:grid-cols-3 xl:grid-cols-7">
            <div className="relative md:col-span-2"><Search className="absolute left-3 top-2.5 text-stone-400" size={16} /><TextInput placeholder="Search sessions, instructors, or tags" value={query} onChange={(e) => setQuery(e.target.value)} className="pl-9" /></div>
            <Select value={filters.type} onChange={(e) => setFilters({ type: e.target.value })}>{["All", ...sessionTypes].map((item) => <option key={item}>{item}</option>)}</Select>
            <Select value={filters.instructor} onChange={(e) => setFilters({ instructor: e.target.value })}><option>All</option>{instructors.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select>
            <Select value={filters.level} onChange={(e) => setFilters({ level: e.target.value })}>{["All", ...LEVELS].map((item) => <option key={item}>{item}</option>)}</Select>
            <Select value={filters.status} onChange={(e) => setFilters({ status: e.target.value })}>{["All", ...SESSION_STATUSES].map((item) => <option key={item}>{item}</option>)}</Select>
            <Select value={filters.day} onChange={(e) => setFilters({ day: e.target.value })}>{["All", ...DAYS].map((item) => <option key={item}>{item}</option>)}</Select>
          </div>
          <div className="flex justify-end gap-2"><Button variant={view === "Table" ? "primary" : "secondary"} onClick={() => setView("Table")}><ListFilter size={16} /> Table</Button><Button variant={view === "Grid" ? "primary" : "secondary"} onClick={() => setView("Grid")}><Image size={16} /> Grid</Button></div>
          {view === "Table"
            ? <SessionsTable sessions={filtered} instructors={instructors} onEdit={setEditing} setSessions={setSessions} toast={toast} onMove={moveSession} canReorder={!filtersActive} />
            : <SessionsGrid sessions={filtered} instructors={instructors} onEdit={setEditing} />}
        </>
      )}

      {tab === "Weekly Schedule" && <WeeklySchedule sessions={sessions} instructors={instructors} onEdit={setEditing} />}
      {tab === "Instructors" && <InstructorsManager instructors={instructors} setInstructors={setInstructors} sessions={sessions} toast={toast} />}
      {editing && <SessionEditor session={editing} sessions={sessions} setSessions={setSessions} instructors={instructors} media={media} setMedia={setMedia} sessionTypes={sessionTypes} onClose={() => setEditing(null)} onSaved={revealSaved} toast={toast} />}
      {editingTypes && <SessionTypesEditor types={sessionTypes} sessions={sessions} onSave={setSessionTypes} onClose={() => setEditingTypes(false)} toast={toast} />}
    </div>
  );
}

// Add / rename / remove the categories behind the session "Type" dropdown.
// Saved to Page Content (section:SESSION_TYPES) so the list survives redeploys
// and every admin screen picks it up straight away.
function SessionTypesEditor({ types, sessions, onSave, onClose, toast }) {
  const [draft, setDraft] = useState(types);
  const [adding, setAdding] = useState("");
  const [busy, setBusy] = useState(false);

  const usageCount = (type) => sessions.filter((s) => s.type === type).length;

  const add = () => {
    const value = adding.trim();
    if (!value) return;
    if (draft.some((t) => t.toLowerCase() === value.toLowerCase())) { toast("That type already exists"); return; }
    setDraft([...draft, value]);
    setAdding("");
  };

  const remove = (type) => {
    const used = usageCount(type);
    if (used > 0 && !confirm(`${used} session${used === 1 ? "" : "s"} still use "${type}". They keep the label but it won't be selectable any more. Remove it?`)) return;
    setDraft(draft.filter((t) => t !== type));
  };

  const save = async () => {
    const cleaned = draft.map((t) => t.trim()).filter(Boolean);
    if (cleaned.length === 0) { toast("Keep at least one type"); return; }
    setBusy(true);
    try {
      await fetchJson("/api/admin/page-content", { method: "PUT", body: JSON.stringify({ key: "section:SESSION_TYPES", data: { types: cleaned } }) });
      onSave(cleaned);
      toast("Session types saved");
      onClose();
    } catch (e) {
      toast(e.message || "Could not save the types");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title="Session types" onClose={onClose}>
      <div className="space-y-4">
        <p className="text-sm text-stone-500">These are the options in the Type dropdown on every session. Changes apply everywhere as soon as you save.</p>
        <div className="space-y-2">
          {draft.map((type, i) => (
            <div key={i} className="flex items-center gap-2">
              <TextInput value={type} onChange={(e) => setDraft(draft.map((t, j) => (j === i ? e.target.value : t)))} />
              <span className="w-24 flex-shrink-0 text-xs text-stone-400">{usageCount(type)} in use</span>
              <Button variant="ghost" className="text-red-600 hover:bg-red-50" title="Remove type" aria-label={`Remove ${type}`} onClick={() => remove(type)}><Trash2 size={16} /></Button>
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <TextInput value={adding} placeholder="Add a new type, e.g. Masterclass" onChange={(e) => setAdding(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
          <Button variant="secondary" onClick={add}><Plus size={15} /> Add</Button>
        </div>
        <div className="flex justify-end gap-2 border-t border-stone-200 pt-4">
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button onClick={save} disabled={busy}><Save size={16} /> {busy ? "Saving…" : "Save types"}</Button>
        </div>
      </div>
    </Modal>
  );
}

function newSession(instructorId, defaultType = "Class") {
  return { id: uid("session"), name: "New Yoga Session", shortDescription: "", fullDescription: "", type: defaultType, styles: [], level: "All Levels", language: "Both", recurring: true, days: ["Mon"], date: "", startDate: new Date().toISOString().slice(0, 10), endDate: "", startTime: "07:00", endTime: "08:00", duration: 60, instructorId, location: "In-studio", room: "Main Hall", meetingLink: "", capacity: 15, enrolled: 0, waitlist: true, waitlistCount: 0, pricingType: "Fixed Price", price: 800, trial: false, image: "", gallery: [], video: "", status: "Active", homepage: false, featured: false, tags: [], priority: 10, notes: "", equipment: "", prerequisites: "", views: 0 };
}

function SessionsTable({ sessions, instructors, onEdit, setSessions, toast, onMove, canReorder }) {
  return (
    // overflow-x-auto (not overflow-hidden): with 11 columns the Actions cell used
    // to be clipped off the right edge on laptops and phones, which is why the
    // delete button looked missing. The table now scrolls sideways instead.
    <section className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
      {!canReorder && <p className="border-b border-stone-100 bg-amber-50 px-3 py-2 text-xs text-amber-700">Clear the search and filters above to re-order sessions.</p>}
      <table className="w-full min-w-[64rem] text-left text-sm">
        <thead className="bg-stone-50 text-xs uppercase text-stone-500"><tr>{["Order", "Session Name", "Type", "Instructor", "Schedule", "Duration", "Level", "Capacity", "Price", "Status", "Actions"].map((item) => <th key={item} className="p-3">{item}</th>)}</tr></thead>
        <tbody className="divide-y divide-stone-100">{sessions.map((session, i) => <tr key={session.id} className="hover:bg-stone-50"><td className="p-3"><div className="flex gap-1"><Button variant="ghost" className="h-8 w-8 p-0" title="Move up" aria-label="Move up" disabled={!canReorder || i === 0} onClick={() => onMove(session.id, -1)}><ChevronUp size={16} /></Button><Button variant="ghost" className="h-8 w-8 p-0" title="Move down" aria-label="Move down" disabled={!canReorder || i === sessions.length - 1} onClick={() => onMove(session.id, 1)}><ChevronDown size={16} /></Button></div></td><td className="p-3 font-medium text-stone-900">{session.name}</td><td className="p-3"><Badge className={typeColor(session.type)}>{session.type}</Badge></td><td className="p-3 text-emerald-700">{sessionInstructorName(session, instructors)}</td><td className="p-3 text-stone-600">{sessionScheduleLabel(session)}</td><td className="p-3 text-stone-600">{session.duration} min</td><td className="p-3"><Badge className="bg-stone-100 text-stone-700">{session.level}</Badge></td><td className="p-3 text-stone-600">{sessionSpotsLabel(session)}</td><td className="p-3 text-stone-600">{toMoney(session.price)}</td><td className="p-3"><Badge className={session.status === "Active" ? "bg-emerald-100 text-emerald-700" : session.status === "Cancelled" ? "bg-red-100 text-red-700" : "bg-amber-100 text-amber-700"}>{session.status}</Badge></td><td className="p-3"><div className="flex flex-nowrap gap-1"><Button variant="ghost" title="Edit" aria-label="Edit session" onClick={() => onEdit(session)}><Edit3 size={16} /></Button><Button variant="ghost" title="Duplicate" aria-label="Duplicate session" onClick={() => { setSessions((items) => [{ ...session, id: uid("session"), name: `${session.name} Copy`, status: "Paused" }, ...items]); toast("Session duplicated"); }}><Copy size={16} /></Button><Button variant="ghost" title="Archive (hides it from the website)" aria-label="Archive session" onClick={() => setSessions((items) => items.map((item) => item.id === session.id ? { ...item, status: "Archived" } : item))}><Archive size={16} /></Button><Button variant="ghost" className="text-red-600 hover:bg-red-50" title="Delete permanently" aria-label="Delete session" onClick={() => { if (confirm(`Permanently delete "${session.name}"? This cannot be undone.`)) { setSessions((items) => items.filter((item) => item.id !== session.id)); toast("Session deleted"); } }}><Trash2 size={16} /></Button></div></td></tr>)}</tbody>
      </table>
    </section>
  );
}

function SessionsGrid({ sessions, instructors, onEdit }) {
  return <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{sessions.map((session) => <article key={session.id} className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm"><img src={session.image || "https://images.unsplash.com/photo-1545389336-cf090694435e?w=900&auto=format&fit=crop"} alt="" className="h-44 w-full object-cover" /><div className="p-4"><div className="mb-2 flex items-center justify-between"><Badge className={typeColor(session.type)}>{session.type}</Badge><Badge className="bg-stone-100 text-stone-700">{session.status}</Badge></div><h3 className="text-lg font-semibold text-stone-900">{session.name}</h3><p className="mt-1 text-sm text-stone-500">{session.shortDescription}</p><p className="mt-3 text-sm text-stone-600">{instructors.find((item) => item.id === session.instructorId)?.name} - {session.days.join(", ")} {session.startTime}</p><Button className="mt-4 w-full" onClick={() => onEdit(session)}><Edit3 size={16} /> Edit Session</Button></div></article>)}</div>;
}

// Day-of-week rank (Sunday = 0 … Saturday = 6) for sorting. Accepts short or
// full day names as stored on sessions (e.g. "Mon" or "Monday").
const DAY_RANK = { Sun: 0, Sunday: 0, Mon: 1, Monday: 1, Tue: 2, Tuesday: 2, Wed: 3, Wednesday: 3, Thu: 4, Thursday: 4, Fri: 5, Friday: 5, Sat: 6, Saturday: 6 };
function sessionDayRank(session) {
  const ranks = (session.days || []).map((d) => DAY_RANK[d]).filter((n) => n != null);
  return ranks.length ? Math.min(...ranks) : 99; // undated/one-off classes sort last
}
// The order the website uses: display_order (stored as `priority`) first, with
// the schedule as the tie-breaker so un-ordered sessions still read Sun→Sat.
function compareByWebsiteOrder(a, b) {
  const pa = typeof a.priority === "number" ? a.priority : 999;
  const pb = typeof b.priority === "number" ? b.priority : 999;
  if (pa !== pb) return pa - pb;
  return compareBySchedule(a, b);
}

// Order sessions by their earliest weekday (Sun→Sat), then start time, then name.
function compareBySchedule(a, b) {
  const dr = sessionDayRank(a) - sessionDayRank(b);
  if (dr !== 0) return dr;
  const ta = timeToMinutes(a.startTime) ?? 9999;
  const tb = timeToMinutes(b.startTime) ?? 9999;
  if (ta !== tb) return ta - tb;
  return (a.name || "").localeCompare(b.name || "");
}

// Minutes since midnight from an "HH:MM" (24h) time, or null if unparseable.
function timeToMinutes(t) {
  if (!t || typeof t !== "string") return null;
  const m = t.match(/^(\d{1,2}):(\d{2})/);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

// Find existing sessions whose day + time range overlaps the draft, so the
// admin is warned before double-booking a slot. Archived/Cancelled are ignored.
function sessionTimeConflicts(draft, sessions) {
  const ds = timeToMinutes(draft.startTime);
  const de = timeToMinutes(draft.endTime);
  if (ds == null || de == null) return [];
  const draftDays = draft.recurring ? (draft.days || []) : (draft.date ? [draft.date] : []);
  if (draftDays.length === 0) return [];

  const out = [];
  for (const item of sessions) {
    if (item.id === draft.id) continue;
    if (item.status === "Archived" || item.status === "Cancelled") continue;
    const is = timeToMinutes(item.startTime);
    const ie = timeToMinutes(item.endTime);
    if (is == null || ie == null) continue;
    const itemDays = item.recurring ? (item.days || []) : (item.date ? [item.date] : []);
    const sharedDays = draftDays.filter((d) => itemDays.includes(d));
    if (sharedDays.length === 0) continue;
    if (ds < ie && is < de) {
      out.push(`${sharedDays.join(", ")} · ${item.startTime}–${item.endTime} · ${item.name}`);
    }
  }
  return out;
}

function SessionEditor({ session, sessions, setSessions, instructors, media, setMedia, sessionTypes = SESSION_TYPES, onClose, onSaved, toast }) {
  const [draft, setDraft] = useState(session);
  const [tab, setTab] = useState("Basic");
  const exists = sessions.some((item) => item.id === session.id);
  const update = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const save = () => {
    // Warn if this day + time slot already has a class (the public schedule
    // sorts chronologically, so the new one will slot into the right place).
    const conflicts = sessionTimeConflicts(draft, sessions);
    if (conflicts.length > 0) {
      const ok = confirm(
        `Heads up — this time overlaps ${conflicts.length} existing ${conflicts.length === 1 ? "class" : "classes"}:\n\n` +
        conflicts.map((c) => `• ${c}`).join("\n") +
        `\n\nSave anyway?`,
      );
      if (!ok) return;
    }
    const next = { ...draft, duration: calculateDuration(draft.startTime, draft.endTime, draft.duration) };
    setSessions(exists ? sessions.map((item) => item.id === next.id ? next : item) : [next, ...sessions]);
    onSaved?.(next);
    toast(conflicts.length ? "Session saved — note the time overlap" : "Session saved");
    onClose();
  };

  return (
    <Modal title={draft.name} onClose={onClose} wide>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">{["Basic", "Schedule", "Media", "SEO", "Notes"].map((item) => <Button key={item} variant={tab === item ? "primary" : "secondary"} onClick={() => setTab(item)}>{item}</Button>)}</div>
        <Button onClick={save}><Save size={16} /> Save Session</Button>
      </div>
      {tab === "Basic" && <div className="grid gap-4 md:grid-cols-2"><Field label="Session Name" hint={`${draft.name.length}/80`}><TextInput maxLength={80} value={draft.name} onChange={(e) => update("name", e.target.value)} /></Field><Field label="Type"><Select value={draft.type} onChange={(e) => update("type", e.target.value)}>{(sessionTypes.includes(draft.type) ? sessionTypes : [draft.type, ...sessionTypes]).map((item) => <option key={item}>{item}</option>)}</Select></Field><Field label="Short Description" hint={`${draft.shortDescription.length}/200`} className="md:col-span-2"><TextArea maxLength={200} value={draft.shortDescription} onChange={(e) => update("shortDescription", e.target.value)} /></Field><Field label="Full Description" className="md:col-span-2"><TextArea rows={6} value={draft.fullDescription} onChange={(e) => update("fullDescription", e.target.value)} /></Field><Field label="Difficulty"><Select value={draft.level} onChange={(e) => update("level", e.target.value)}>{LEVELS.map((item) => <option key={item}>{item}</option>)}</Select></Field><Field label="Language"><Select value={draft.language} onChange={(e) => update("language", e.target.value)}>{["English", "Nepali", "Both"].map((item) => <option key={item}>{item}</option>)}</Select></Field><TagChooser label="Styles" options={STYLES} value={draft.styles} onChange={(value) => update("styles", value)} /><TagInput value={draft.tags} onChange={(value) => update("tags", value)} /></div>}
      {tab === "Schedule" && <div className="grid gap-4 md:grid-cols-2"><Toggle label="Recurring session" checked={draft.recurring} onChange={(checked) => update("recurring", checked)} />{draft.recurring ? <TagChooser label="Days of week" options={DAYS} value={draft.days} onChange={(value) => update("days", value)} /> : <Field label="Specific date"><TextInput type="date" value={draft.date} onChange={(e) => update("date", e.target.value)} /></Field>}<Field label="Start time"><TextInput type="time" value={draft.startTime} onChange={(e) => update("startTime", e.target.value)} /></Field><Field label="End time"><TextInput type="time" value={draft.endTime} onChange={(e) => update("endTime", e.target.value)} /></Field><Field label="Start date"><TextInput type="date" value={draft.startDate} onChange={(e) => update("startDate", e.target.value)} /></Field><Field label="Optional end date"><TextInput type="date" value={draft.endDate} onChange={(e) => update("endDate", e.target.value)} /></Field><div className="rounded-xl bg-stone-100 p-4 text-sm text-stone-600">Duration: {calculateDuration(draft.startTime, draft.endTime, draft.duration)} min<br />Time zone: Nepal Time, UTC+5:45</div><Field label="Instructor"><Select value={draft.instructorId} onChange={(e) => update("instructorId", e.target.value)}>{instructors.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select></Field><Field label="Location"><Select value={draft.location} onChange={(e) => update("location", e.target.value)}>{["In-studio", "Online", "Both"].map((item) => <option key={item}>{item}</option>)}</Select></Field>{draft.location !== "Online" && <Field label="Room"><TextInput value={draft.room} onChange={(e) => update("room", e.target.value)} /></Field>}{draft.location !== "In-studio" && <Field label="Meeting link"><TextInput value={draft.meetingLink} onChange={(e) => update("meetingLink", e.target.value)} /></Field>}<Field label="Max Capacity"><TextInput type="number" value={draft.capacity} onChange={(e) => update("capacity", Number(e.target.value))} /></Field><Field label="Current Enrollment"><TextInput readOnly value={draft.enrolled} /></Field><Toggle label="Allow waitlist when full" checked={draft.waitlist} onChange={(checked) => update("waitlist", checked)} /><Field label="Pricing type"><Select value={draft.pricingType} onChange={(e) => update("pricingType", e.target.value)}>{["Free", "Fixed Price", "Drop-in + Package"].map((item) => <option key={item}>{item}</option>)}</Select></Field><Field label="NPR Amount"><TextInput type="number" value={draft.price} onChange={(e) => update("price", Number(e.target.value))} /></Field><Toggle label="Trial class available" checked={draft.trial} onChange={(checked) => update("trial", checked)} /><Field label="Status"><Select value={draft.status} onChange={(e) => update("status", e.target.value)}>{SESSION_STATUSES.map((item) => <option key={item}>{item}</option>)}</Select></Field><Toggle label="Show on homepage" checked={draft.homepage} onChange={(checked) => update("homepage", checked)} /><Toggle label="Featured session" checked={draft.featured} onChange={(checked) => update("featured", checked)} /><Field label="Display order"><TextInput type="number" value={draft.priority} onChange={(e) => update("priority", Number(e.target.value))} /></Field></div>}
      {tab === "Media" && <div className="space-y-4"><Field label="Featured Image"><TextInput value={draft.image} onChange={(e) => update("image", e.target.value)} /></Field><input type="file" accept="image/*" onChange={(e) => uploadFile(e, (url, item) => { update("image", url); setMedia([item || { id: uid("media"), url, caption: draft.name, usedBy: draft.id }, ...media]); }, { caption: draft.name, usedBy: draft.id })} className="text-sm" />{draft.image && <img src={draft.image} alt="" className="h-64 w-full rounded-xl object-cover" />}<GalleryEditor items={draft.gallery || []} onChange={(gallery) => update("gallery", gallery)} /><Field label="Promo video URL"><TextInput value={draft.video} onChange={(e) => update("video", e.target.value)} /></Field></div>}
      {tab === "SEO" && <SeoEditorFields value={sessionSeoDraft(draft)} onChange={(next) => setDraft({ ...draft, ...next })} allPages={sessions.map(sessionSeoDraft)} />}
      {tab === "Notes" && <div className="grid gap-4"><Field label="Admin-only notes"><TextArea rows={5} value={draft.notes} onChange={(e) => update("notes", e.target.value)} /></Field><Field label="Props / equipment needed"><TextArea value={draft.equipment} onChange={(e) => update("equipment", e.target.value)} /></Field><Field label="Prerequisites"><TextArea value={draft.prerequisites} onChange={(e) => update("prerequisites", e.target.value)} /></Field></div>}
    </Modal>
  );
}

function sessionSeoDraft(session) {
  const title = session.seoTitle || `${session.name} | Yogmandu`;
  return { ...session, seoTitle: title, metaDescription: session.metaDescription || session.shortDescription, canonical: session.canonical || `https://yogmandu.com/sessions/${slugify(session.name)}`, robotsIndex: session.robotsIndex || "index", robotsFollow: session.robotsFollow || "follow", ogTitle: session.ogTitle || title, ogDescription: session.ogDescription || session.shortDescription, ogImage: session.ogImage || session.image, ogType: "article", twitterCard: "summary_large_image", twitterTitle: session.twitterTitle || title, twitterDescription: session.twitterDescription || session.shortDescription, twitterImage: session.twitterImage || session.image, schemaType: "Event", schemaJson: session.schemaJson || JSON.stringify({ "@context": "https://schema.org", "@type": "Event", name: session.name, startDate: session.date || session.startDate }, null, 2), customHeadTags: session.customHeadTags || "", sitemapPriority: session.sitemapPriority || 0.7, changeFrequency: session.changeFrequency || "weekly" };
}

function calculateDuration(start, end, fallback) {
  if (!start || !end) return fallback;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const minutes = eh * 60 + em - (sh * 60 + sm);
  return minutes > 0 ? minutes : fallback;
}

function TagChooser({ label, options, value, onChange }) {
  return <Field label={label} className="md:col-span-2"><div className="flex flex-wrap gap-2">{options.map((option) => <button key={option} className={classNames("rounded-full border px-3 py-1 text-sm", value.includes(option) ? "border-emerald-600 bg-emerald-50 text-emerald-700" : "border-stone-300 bg-white text-stone-600")} onClick={() => onChange(value.includes(option) ? value.filter((item) => item !== option) : [...value, option])}>{option}</button>)}</div></Field>;
}

function WeeklySchedule({ sessions, instructors, onEdit }) {
  const [instructor, setInstructor] = useState("All");
  const [location, setLocation] = useState("All");
  const times = ["06:00", "07:00", "08:00", "12:00", "18:00", "20:00"];
  const filtered = sessions.filter((session) => session.status === "Active" && (instructor === "All" || session.instructorId === instructor) && (location === "All" || session.location === location));
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 rounded-xl border border-stone-200 bg-white p-4"><Select value={instructor} onChange={(e) => setInstructor(e.target.value)}><option>All</option>{instructors.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</Select><Select value={location} onChange={(e) => setLocation(e.target.value)}>{["All", "In-studio", "Online", "Both"].map((item) => <option key={item}>{item}</option>)}</Select><Button variant="secondary" onClick={() => window.print()}><Download size={16} /> Print Schedule</Button></div>
      <section className="overflow-auto rounded-xl border border-stone-200 bg-white p-4">
        <div className="grid min-w-[850px] grid-cols-[80px_repeat(7,1fr)] gap-2">
          <div />
          {DAYS.map((day) => <div key={day} className="rounded-lg bg-stone-100 p-2 text-center text-sm font-semibold text-stone-700">{day}</div>)}
          {times.map((time) => <React.Fragment key={time}><div className="py-3 text-sm text-stone-500">{time}</div>{DAYS.map((day) => <div key={`${day}-${time}`} className="min-h-24 rounded-lg border border-stone-100 bg-stone-50 p-1">{filtered.filter((session) => session.days.includes(day) && session.startTime === time).map((session) => <button key={session.id} onClick={() => onEdit(session)} className={classNames("mb-1 block w-full rounded-lg p-2 text-left text-xs", typeColor(session.type))}><strong>{session.name}</strong><br />{sessionTracksCapacity(session) ? `${sessionSpotsLabel(session)} spots` : sessionInstructorName(session, instructors)}</button>)}</div>)}</React.Fragment>)}
        </div>
      </section>
    </div>
  );
}

// A teacher shows on the public site only while their status is "Active" — the
// About page filters on exactly that, so "Hidden" takes them off the website
// without deleting anything.
const instructorVisible = (inst) => (inst.status ?? "Active") === "Active";

// Saved order: explicit displayOrder first, then name so a teacher without one
// never jumps around between loads.
function compareInstructors(a, b) {
  const oa = typeof a.displayOrder === "number" ? a.displayOrder : 9999;
  const ob = typeof b.displayOrder === "number" ? b.displayOrder : 9999;
  if (oa !== ob) return oa - ob;
  return (a.name || "").localeCompare(b.name || "");
}

function InstructorsManager({ instructors, setInstructors, sessions, toast }) {
  const [editing, setEditing] = useState(null);
  const [view, setView] = useState("List");
  const [busy, setBusy] = useState(false);
  const [dragId, setDragId] = useState(null);
  const [dragOrder, setDragOrder] = useState(null);

  const ordered = [...instructors].sort(compareInstructors);
  const list = dragOrder ?? ordered;

  // Teachers persist one row at a time (never a full-replace PUT), so saving a
  // new order means POSTing just the rows whose position actually changed.
  const persistOrder = async (next) => {
    const numbered = next.map((inst, i) => ({ ...inst, displayOrder: i }));
    const changed = numbered.filter((inst, i) => ordered[i]?.id !== inst.id || ordered[i]?.displayOrder !== inst.displayOrder);
    setInstructors(numbered);
    if (changed.length === 0) return;
    setBusy(true);
    try {
      for (const inst of changed) {
        const res = await fetch("/api/admin/instructors", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(inst) });
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Could not save the new order");
      }
      toast("Order saved");
    } catch (e) {
      toast(e.message || "Could not save the new order");
    } finally {
      setBusy(false);
    }
  };

  const move = (id, direction) => {
    const from = ordered.findIndex((i) => i.id === id);
    const to = from + direction;
    if (from < 0 || to < 0 || to >= ordered.length) return;
    const next = [...ordered];
    [next[from], next[to]] = [next[to], next[from]];
    persistOrder(next);
  };

  const toggleVisible = async (inst) => {
    const next = { ...inst, status: instructorVisible(inst) ? "Hidden" : "Active" };
    setBusy(true);
    try {
      const res = await fetch("/api/admin/instructors", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(next) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Update failed");
      setInstructors(instructors.map((i) => (i.id === inst.id ? next : i)));
      toast(instructorVisible(next) ? `${next.name || "Teacher"} is now shown on the website` : `${next.name || "Teacher"} is hidden from the website`);
    } catch (e) {
      toast(e.message || "Update failed");
    } finally {
      setBusy(false);
    }
  };

  const removeInstructor = async (inst) => {
    if (!confirm(`Permanently delete ${inst.name || "this teacher"}? This cannot be undone — use "hide" instead if you only want them off the website.`)) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/instructors?id=${encodeURIComponent(inst.id)}`, { method: "DELETE" });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Delete failed");
      setInstructors(instructors.filter((i) => i.id !== inst.id));
      toast("Teacher deleted");
    } catch (e) {
      toast(e.message || "Delete failed");
    } finally {
      setBusy(false);
    }
  };

  // Drag to any position. Pointer events (not HTML5 drag-and-drop) so the same
  // code works with a mouse and with a finger on a phone; the handle captures
  // the pointer and elementFromPoint tells us which card we are hovering.
  const startDrag = (e, id) => {
    e.preventDefault();
    setDragId(id);
    setDragOrder(ordered);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const dragOver = (e) => {
    if (!dragId || !dragOrder) return;
    const el = document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-inst-id]");
    const overId = el?.getAttribute("data-inst-id");
    if (!overId || overId === dragId) return;
    const from = dragOrder.findIndex((i) => i.id === dragId);
    const to = dragOrder.findIndex((i) => i.id === overId);
    if (from < 0 || to < 0) return;
    const next = [...dragOrder];
    next.splice(to, 0, next.splice(from, 1)[0]);
    setDragOrder(next);
  };
  const endDrag = () => {
    if (dragId && dragOrder) persistOrder(dragOrder);
    setDragId(null);
    setDragOrder(null);
  };

  const newInstructor = () => ({ id: uid("inst"), name: "", photo: "", bio: "", specialties: [], certifications: "", years: 1, social: { instagram: "", facebook: "", website: "" }, status: "Active" });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex gap-2">
          <Button variant={view === "List" ? "primary" : "secondary"} onClick={() => setView("List")}><ListFilter size={16} /> List</Button>
          <Button variant={view === "Grid" ? "primary" : "secondary"} onClick={() => setView("Grid")}><Image size={16} /> Drag to re-order</Button>
        </div>
        <Button onClick={() => setEditing(newInstructor())}><Plus size={16} /> Add Instructor</Button>
      </div>

      {view === "List" ? (
        <section className="overflow-x-auto rounded-xl border border-stone-200 bg-white">
          <table className="w-full min-w-[52rem] text-left text-sm">
            <thead className="bg-stone-50 text-xs uppercase text-stone-500">
              <tr>{["Order", "Name", "Photo", "Specialties", "Active Sessions", "Show on web", "Actions"].map((item) => <th key={item} className="p-3">{item}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {list.map((inst, i) => (
                <tr key={inst.id} className={classNames("hover:bg-stone-50", !instructorVisible(inst) && "opacity-60")}>
                  <td className="p-3">
                    <div className="flex gap-1">
                      <Button variant="ghost" className="h-8 w-8 p-0" title="Move up" aria-label="Move up" disabled={busy || i === 0} onClick={() => move(inst.id, -1)}><ChevronUp size={16} /></Button>
                      <Button variant="ghost" className="h-8 w-8 p-0" title="Move down" aria-label="Move down" disabled={busy || i === list.length - 1} onClick={() => move(inst.id, 1)}><ChevronDown size={16} /></Button>
                    </div>
                  </td>
                  <td className="p-3 font-medium">{inst.name}</td>
                  <td className="p-3">{inst.photo && <img src={inst.photo} alt="" className="h-12 w-12 rounded-full object-cover" />}</td>
                  <td className="p-3"><div className="flex flex-wrap gap-1">{(inst.specialties || []).map((item) => <Badge key={item} className="bg-emerald-100 text-emerald-700">{item}</Badge>)}</div></td>
                  <td className="p-3">{sessions.filter((session) => session.instructorId === inst.id && session.status === "Active").length}</td>
                  <td className="p-3"><VisibilityToggle inst={inst} busy={busy} onToggle={() => toggleVisible(inst)} /></td>
                  <td className="p-3">
                    <div className="flex flex-nowrap gap-1">
                      <Button variant="ghost" title="Edit" aria-label="Edit teacher" onClick={() => setEditing(inst)}><Edit3 size={16} /></Button>
                      <Button variant="ghost" className="text-red-600 hover:bg-red-50" title="Delete permanently" aria-label="Delete teacher" disabled={busy} onClick={() => removeInstructor(inst)}><Trash2 size={16} /></Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : (
        <>
          <p className="text-sm text-stone-500">Press and hold the <GripVertical size={14} className="inline" /> handle on a card, then drag it to any position — on a phone too. The order here is the order teachers appear on the website.</p>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {list.map((inst, i) => (
              <article
                key={inst.id}
                data-inst-id={inst.id}
                className={classNames(
                  "rounded-xl border bg-white p-3 transition",
                  dragId === inst.id ? "border-emerald-500 shadow-lg ring-2 ring-emerald-200" : "border-stone-200",
                  !instructorVisible(inst) && "opacity-60",
                )}
              >
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-semibold text-stone-400">#{i + 1}</span>
                  <button
                    type="button"
                    title="Drag to move"
                    aria-label={`Drag ${inst.name || "teacher"} to a new position`}
                    onPointerDown={(e) => startDrag(e, inst.id)}
                    onPointerMove={dragOver}
                    onPointerUp={endDrag}
                    onPointerCancel={endDrag}
                    className="cursor-grab touch-none rounded p-1 text-stone-400 hover:bg-stone-100 active:cursor-grabbing"
                  >
                    <GripVertical size={16} />
                  </button>
                </div>
                {inst.photo
                  ? <img src={inst.photo} alt="" className="mb-2 h-24 w-full rounded-lg object-cover" draggable={false} />
                  : <div className="mb-2 flex h-24 w-full items-center justify-center rounded-lg bg-stone-100 text-xs text-stone-400">No photo</div>}
                <p className="truncate text-sm font-medium text-stone-900">{inst.name || "Untitled"}</p>
                <p className="truncate text-xs text-stone-500">{inst.role || (inst.specialties || []).join(", ") || "—"}</p>
                <div className="mt-2 flex items-center justify-between gap-1">
                  <VisibilityToggle inst={inst} busy={busy} onToggle={() => toggleVisible(inst)} compact />
                  <div className="flex">
                    <Button variant="ghost" className="h-8 w-8 p-0" title="Move up" aria-label="Move up" disabled={busy || i === 0} onClick={() => move(inst.id, -1)}><ChevronUp size={15} /></Button>
                    <Button variant="ghost" className="h-8 w-8 p-0" title="Move down" aria-label="Move down" disabled={busy || i === list.length - 1} onClick={() => move(inst.id, 1)}><ChevronDown size={15} /></Button>
                    <Button variant="ghost" className="h-8 w-8 p-0" title="Edit" aria-label="Edit teacher" onClick={() => setEditing(inst)}><Edit3 size={15} /></Button>
                    <Button variant="ghost" className="h-8 w-8 p-0 text-red-600 hover:bg-red-50" title="Delete permanently" aria-label="Delete teacher" disabled={busy} onClick={() => removeInstructor(inst)}><Trash2 size={15} /></Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {list.length === 0 && <p className="rounded-xl border border-dashed border-stone-300 p-6 text-center text-sm text-stone-500">No teachers yet — use “Add Instructor”.</p>}
      {editing && <InstructorEditor instructor={editing} instructors={instructors} setInstructors={setInstructors} onClose={() => setEditing(null)} toast={toast} />}
    </div>
  );
}

// Show/hide on the website. Deliberately reads as a switch rather than a status
// dropdown — hiding is the safe alternative to deleting a teacher.
function VisibilityToggle({ inst, busy, onToggle, compact = false }) {
  const on = instructorVisible(inst);
  return (
    <button
      type="button"
      onClick={onToggle}
      disabled={busy}
      title={on ? "Shown on the website — click to hide" : "Hidden from the website — click to show"}
      className={classNames(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition disabled:opacity-50",
        on ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100" : "border-stone-200 bg-stone-100 text-stone-500 hover:bg-stone-200",
      )}
    >
      {on ? <Eye size={13} /> : <EyeOff size={13} />}
      {compact ? (on ? "Shown" : "Hidden") : (on ? "Shown on web" : "Hidden")}
    </button>
  );
}

function InstructorEditor({ instructor, instructors, setInstructors, onClose, toast }) {
  const [draft, setDraft] = useState(instructor);
  const [urlInput, setUrlInput] = useState("");
  const exists = instructors.some((item) => item.id === instructor.id);
  const update = (key, value) => setDraft({ ...draft, [key]: value });
  // Photos: an array that crossfades on the About page. `photo` stays in sync
  // with the cover (photos[0]) for backward compatibility.
  const photos = Array.isArray(draft.photos) ? draft.photos : (draft.photo ? [draft.photo] : []);
  const setPhotos = (next) => setDraft({ ...draft, photos: next, photo: next[0] || "" });
  const movePhoto = (i, dir) => { const n = [...photos]; const j = i + dir; if (j < 0 || j >= n.length) return; [n[i], n[j]] = [n[j], n[i]]; setPhotos(n); };
  const [busy, setBusy] = useState(false);
  // Persist ONE instructor via the single-row endpoint, then update local state.
  const apiSave = async (payload, okMsg, mutate) => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/instructors", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Save failed");
      mutate();
      toast(okMsg);
      onClose();
    } catch (e) { toast(e.message || "Save failed"); } finally { setBusy(false); }
  };
  const apiDelete = async () => {
    if (!confirm("Permanently delete this teacher? This cannot be undone.")) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/admin/instructors?id=${encodeURIComponent(draft.id)}`, { method: "DELETE" });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Delete failed");
      setInstructors(instructors.filter((item) => item.id !== draft.id));
      toast("Instructor deleted");
      onClose();
    } catch (e) { toast(e.message || "Delete failed"); } finally { setBusy(false); }
  };
  return <Modal title="Instructor" onClose={onClose}><div className="grid gap-4"><Field label="Full name"><TextInput value={draft.name} onChange={(e) => update("name", e.target.value)} /></Field><Field label="Role / Title" hint="shown under the name on the About page"><TextInput value={draft.role || ""} placeholder="e.g. Senior Yoga Teacher & Trainer" onChange={(e) => update("role", e.target.value)} /></Field><Field label="Photos" hint="Add one or more photos of this teacher. The first is the cover; multiple photos crossfade on the About page."><div className="flex flex-wrap gap-2">{photos.map((url, i) => <div key={url + i} className="relative h-28 w-20 overflow-hidden rounded-lg border border-stone-200"><img src={url} alt="" className="h-full w-full object-cover" />{i === 0 && <span className="absolute left-1 top-1 rounded bg-emerald-600 px-1 text-[9px] font-semibold uppercase text-white">Cover</span>}<button type="button" onClick={() => setPhotos(photos.filter((_, j) => j !== i))} className="absolute right-1 top-1 rounded-full bg-stone-900/75 px-1.5 text-xs text-white">✕</button><div className="absolute bottom-1 left-1 flex gap-1"><button type="button" disabled={i === 0} onClick={() => movePhoto(i, -1)} className="rounded bg-stone-900/75 px-1 text-xs text-white disabled:opacity-30">↑</button><button type="button" disabled={i === photos.length - 1} onClick={() => movePhoto(i, 1)} className="rounded bg-stone-900/75 px-1 text-xs text-white disabled:opacity-30">↓</button></div></div>)}{photos.length === 0 && <p className="text-sm text-stone-400">No photos yet — upload below.</p>}</div></Field><div className="flex flex-wrap items-center gap-3"><label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"><Upload size={15} /> Upload photo<input type="file" accept="image/*" className="hidden" onChange={(e) => uploadFile(e, (url) => setPhotos([...photos, url]))} /></label><div className="flex flex-1 gap-2"><TextInput value={urlInput} placeholder="…or paste an image URL" onChange={(e) => setUrlInput(e.target.value)} /><Button variant="secondary" onClick={() => { const u = urlInput.trim(); if (u) { setPhotos([...photos, u]); setUrlInput(""); } }}>Add</Button></div></div><Field label="Short bio"><TextArea value={draft.bio} onChange={(e) => update("bio", e.target.value)} /></Field><TagChooser label="Specialties" options={STYLES} value={draft.specialties} onChange={(value) => update("specialties", value)} /><Field label="Certifications"><TextArea value={draft.certifications} onChange={(e) => update("certifications", e.target.value)} /></Field><Field label="Years of experience"><TextInput type="number" value={draft.years} onChange={(e) => update("years", Number(e.target.value))} /></Field><div className="grid gap-3 md:grid-cols-3"><Field label="Instagram"><TextInput value={draft.social.instagram} onChange={(e) => update("social", { ...draft.social, instagram: e.target.value })} /></Field><Field label="Facebook"><TextInput value={draft.social.facebook} onChange={(e) => update("social", { ...draft.social, facebook: e.target.value })} /></Field><Field label="Website"><TextInput value={draft.social.website} onChange={(e) => update("social", { ...draft.social, website: e.target.value })} /></Field></div><Field label="Status" hint="only “Active” shows on the website"><Select value={draft.status} onChange={(e) => update("status", e.target.value)}>{["Active", "Hidden", "On Leave", "Archived"].map((item) => <option key={item}>{item}</option>)}</Select></Field><div className="flex justify-end gap-2">{exists && <Button variant="danger" onClick={apiDelete} disabled={busy}><Trash2 size={16} /> Delete</Button>}{exists && <Button variant="secondary" onClick={() => apiSave({ ...draft, status: "Archived" }, "Instructor archived", () => setInstructors(instructors.map((item) => item.id === draft.id ? { ...draft, status: "Archived" } : item)))} disabled={busy}>Archive</Button>}<Button onClick={() => apiSave(draft, "Instructor saved", () => setInstructors(exists ? instructors.map((item) => item.id === draft.id ? draft : item) : [draft, ...instructors]))} disabled={busy}><Save size={16} /> {busy ? "Saving…" : "Save"}</Button></div></div></Modal>;
}

function MediaLibrary({ media, setMedia, blogs, sessions, toast }) {
  const [filter, setFilter] = useState("All");
  const usedIds = new Set([...blogs.map((post) => post.featuredImage), ...sessions.map((session) => session.image)]);
  const filtered = media.filter((item) => filter === "All" || (filter === "Used" ? usedIds.has(item.url) || item.usedBy : !usedIds.has(item.url) && !item.usedBy));
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">{["All", "Used", "Unused"].map((item) => <Button key={item} variant={filter === item ? "primary" : "secondary"} onClick={() => setFilter(item)}>{item}</Button>)}</div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700"><Upload size={16} /> Upload Image<input type="file" accept="image/*" className="hidden" onChange={(e) => uploadFile(e, (url, item) => { setMedia([item || { id: uid("media"), url, caption: "Uploaded image", usedBy: "" }, ...media]); toast("Image uploaded"); }, { caption: "Uploaded image" })} /></label>
      </div>
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">{filtered.map((item) => <article key={item.id} className="overflow-hidden rounded-xl border border-stone-200 bg-white"><img src={item.url} alt="" className="h-44 w-full object-cover" /><div className="p-3"><TextInput value={item.caption} onChange={(e) => setMedia(media.map((img) => img.id === item.id ? { ...img, caption: e.target.value } : img))} /><div className="mt-3 flex gap-2"><Button variant="secondary" onClick={() => { navigator.clipboard.writeText(item.url); toast("Image URL copied"); }}><Copy size={16} /></Button><Button variant="danger" onClick={() => setMedia(media.filter((img) => img.id !== item.id))}><Trash2 size={16} /></Button></div></div></article>)}</div>
    </div>
  );
}

const GALLERY_CATEGORIES = ["Yoga", "Sound Healing", "Certificates", "Graduation"];

function GalleryManager({ items, setItems, toast }) {
  const [filter, setFilter]   = useState("All");
  const [uploadCat, setUploadCat] = useState("Yoga");
  const [busy, setBusy]       = useState(false);

  const filtered = items.filter((it) => filter === "All" || it.category === filter);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("title", file.name.replace(/\.[^.]+$/, ""));
      formData.append("category", uploadCat);
      const response = await fetch("/api/admin/gallery/upload", { method: "POST", body: formData });
      const payload  = await response.json().catch(() => ({}));
      if (response.ok && payload.data?.url) {
        setItems([...items, payload.data]);
        toast("Photo uploaded");
      } else {
        toast(payload.error || "Upload failed");
      }
    } catch (err) {
      toast(err.message || "Upload failed");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  };

  const updateItem = (id, patch) => {
    setItems(items.map((it) => it.id === id ? { ...it, ...patch } : it));
  };

  const removeItem = (id) => {
    if (!confirm("Remove this photo from the gallery? This cannot be undone.")) return;
    setItems(items.filter((it) => it.id !== id));
    toast("Photo removed");
  };

  const move = (id, direction) => {
    const index = items.findIndex((it) => it.id === id);
    if (index < 0) return;
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next.map((it, i) => ({ ...it, displayOrder: i })));
  };

  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-stone-200 bg-white p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-semibold text-stone-900">Gallery Photos</h3>
            <p className="text-sm text-stone-500">Photos shown on the public /gallery page. Categories: Yoga, Sound Healing, Certificates, Graduation.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Select value={uploadCat} onChange={(e) => setUploadCat(e.target.value)} className="w-44">
              {GALLERY_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </Select>
            <label className={classNames("inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700", busy && "pointer-events-none opacity-50")}>
              <Upload size={16} /> {busy ? "Uploading…" : "Upload Photo"}
              <input type="file" accept="image/*" className="hidden" onChange={handleUpload} disabled={busy} />
            </label>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {["All", ...GALLERY_CATEGORIES].map((cat) => (
            <Button key={cat} variant={filter === cat ? "primary" : "secondary"} onClick={() => setFilter(cat)}>
              {cat} {cat !== "All" && `(${items.filter((it) => it.category === cat).length})`}
            </Button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Image}
          title="No gallery photos yet"
          text="Upload your first photo. Pick a category, then upload — it will appear on the public Gallery page within ~1 minute."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => {
            const realIndex = items.findIndex((it) => it.id === item.id);
            return (
              <article key={item.id} className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
                <div className="relative">
                  <img src={item.url} alt={item.title || ""} className="h-44 w-full object-cover" />
                  <span className="absolute left-2 top-2 rounded-full bg-stone-950/70 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
                    {item.category}
                  </span>
                </div>
                <div className="space-y-2 p-3">
                  <TextInput
                    value={item.title || ""}
                    onChange={(e) => updateItem(item.id, { title: e.target.value })}
                    placeholder="Photo title"
                  />
                  <Select
                    value={item.category}
                    onChange={(e) => updateItem(item.id, { category: e.target.value })}
                  >
                    {GALLERY_CATEGORIES.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                  </Select>
                  <div className="flex items-center justify-between gap-1">
                    <div className="flex gap-1">
                      <Button variant="secondary" className="px-2" onClick={() => move(item.id, -1)} disabled={realIndex <= 0} aria-label="Move up">↑</Button>
                      <Button variant="secondary" className="px-2" onClick={() => move(item.id, 1)} disabled={realIndex >= items.length - 1} aria-label="Move down">↓</Button>
                    </div>
                    <Button variant="danger" className="px-2" onClick={() => removeItem(item.id)} aria-label="Delete"><Trash2 size={16} /></Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SettingsPage({ settings, setSettings, instructors, setInstructors, sessions, sessionTypes = SESSION_TYPES, toast }) {
  const [xml, setXml] = useState("");
  const update = (key, value) => setSettings({ ...settings, [key]: value });
  return (
    <div className="grid gap-5 xl:grid-cols-2">
      <SettingsCard title="Site Settings"><Field label="Site name"><TextInput value={settings.siteName} onChange={(e) => update("siteName", e.target.value)} /></Field><Field label="Tagline"><TextInput value={settings.tagline} onChange={(e) => update("tagline", e.target.value)} /></Field><Field label="Site URL"><TextInput value={settings.siteUrl} onChange={(e) => update("siteUrl", e.target.value)} /></Field><Field label="Logo URL"><TextInput value={settings.logoUrl} onChange={(e) => update("logoUrl", e.target.value)} /></Field><Field label="Studio address"><TextInput value={settings.address} onChange={(e) => update("address", e.target.value)} /></Field><div className="grid gap-3 md:grid-cols-2"><Field label="Phone"><TextInput value={settings.phone} onChange={(e) => update("phone", e.target.value)} /></Field><Field label="Email"><TextInput value={settings.email} onChange={(e) => update("email", e.target.value)} /></Field></div></SettingsCard>
      <SettingsCard title="SEO Defaults"><Field label="Default OG image"><TextInput value={settings.defaultOgImage} onChange={(e) => update("defaultOgImage", e.target.value)} /></Field><Field label="Twitter handle"><TextInput value={settings.twitterHandle} onChange={(e) => update("twitterHandle", e.target.value)} /></Field><Field label="Google Analytics ID"><TextInput value={settings.analyticsId} onChange={(e) => update("analyticsId", e.target.value)} /></Field><Field label="Search Console verification tag"><TextInput value={settings.searchConsoleTag} onChange={(e) => update("searchConsoleTag", e.target.value)} /></Field><Field label="Facebook Pixel ID"><TextInput value={settings.pixelId} onChange={(e) => update("pixelId", e.target.value)} /></Field></SettingsCard>
      <SettingsCard title="Pricing & Packages"><TextArea rows={6} value={settings.packages.join("\n")} onChange={(e) => update("packages", e.target.value.split("\n"))} /></SettingsCard>
      <SettingsCard title="Booking / Enquiry Settings"><Field label="Contact form fields"><TextArea value={settings.bookingFields} onChange={(e) => update("bookingFields", e.target.value)} /></Field><Field label="Auto-reply email template"><TextArea value={settings.autoReply} onChange={(e) => update("autoReply", e.target.value)} /></Field></SettingsCard>
      <SettingsCard title="Session Categories"><TagChooser label="Session styles" options={STYLES} value={STYLES} onChange={() => {}} /><div className="grid grid-cols-3 gap-2">{sessionTypes.map((type, index) => <label key={type} className="text-sm text-stone-600">{type}<input type="color" defaultValue={COLORS[index]} className="mt-1 h-9 w-full rounded" /></label>)}</div></SettingsCard>
      <SettingsCard title="Sitemap Settings"><Button onClick={() => { const output = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["/", "/about", "/sessions", "/blog", ...sessions.map((s) => `/sessions/${slugify(s.name)}`)].map((path) => `  <url><loc>${settings.siteUrl}${path}</loc></url>`).join("\n")}\n</urlset>`; setXml(output); toast("Sitemap regenerated"); }}><RefreshCw size={16} /> Regenerate Sitemap</Button>{xml && <TextArea rows={10} value={xml} readOnly className="mt-3 font-mono" />}</SettingsCard>
      <SettingsCard title="Instructor Management"><InstructorsManager instructors={instructors} setInstructors={setInstructors} sessions={sessions} toast={toast} /></SettingsCard>
    </div>
  );
}

function SettingsCard({ title, children }) {
  return <section className="space-y-4 rounded-xl border border-stone-200 bg-white p-4"><h3 className="font-semibold text-stone-900">{title}</h3>{children}</section>;
}

function AdminLogin({ onAuthenticated, passwordConfigured }) {
  const [password, setPassword] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      await fetchJson("/api/admin/auth", {
        method: "POST",
        body: JSON.stringify({ password, turnstileToken }),
      });
      onAuthenticated();
    } catch (nextError) {
      setError(nextError.message || "Could not sign in.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-950 p-4 text-stone-100">
      <form onSubmit={submit} className="w-full max-w-sm rounded-xl border border-stone-800 bg-stone-900 p-6 shadow-2xl">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-300">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white">Yogmandu Admin</h1>
            <p className="text-sm text-stone-400">Sign in to manage remote CMS data.</p>
          </div>
        </div>
        {!passwordConfigured && (
          <div className="mb-4 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-100">
            Set ADMIN_PASSWORD to enable protected Supabase editing.
          </div>
        )}
        <Field label="Admin password">
          <TextInput
            autoFocus
            disabled={!passwordConfigured || busy}
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </Field>
        {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
        {/* Renders nothing until NEXT_PUBLIC_TURNSTILE_SITE_KEY is set; the
            server skips verification in the same unconfigured state. */}
        <div className="mt-4">
          <Turnstile onVerify={setTurnstileToken} action="admin-login" />
        </div>
        <Button disabled={!passwordConfigured || busy} className="mt-5 w-full">
          <ShieldCheck size={16} /> {busy ? "Signing in" : "Sign In"}
        </Button>
      </form>
    </div>
  );
}

// ── Bookings Manager ──────────────────────────────────────────────────────────
const STATUS_COLORS = {
  pending:   { bg: "rgba(247,148,29,0.1)",  text: "#B86010", border: "rgba(247,148,29,0.35)" },
  confirmed: { bg: "rgba(141,198,63,0.1)",  text: "#5A7A20", border: "rgba(141,198,63,0.35)" },
  cancelled: { bg: "rgba(204,51,51,0.08)",  text: "#CC3333", border: "rgba(204,51,51,0.25)" },
};

function BookingsManager({ toast }) {
  const [bookings, setBookings] = React.useState([]);
  const [loading,  setLoading]  = React.useState(true);
  const [filter,   setFilter]   = React.useState("all"); // all | pending | confirmed | cancelled
  const [search,   setSearch]   = React.useState("");

  const load = React.useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/bookings");
      const json = await res.json();
      if (json.data) setBookings(json.data);
    } catch { /* silently degrade */ }
    finally { setLoading(false); }
  }, []);

  React.useEffect(() => { load(); }, [load]);

  async function updateStatus(id, status) {
    await fetch("/api/admin/bookings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    toast(`Booking ${status}`);
  }

  async function deleteBooking(id) {
    if (!confirm("Delete this booking permanently?")) return;
    await fetch(`/api/admin/bookings?id=${id}`, { method: "DELETE" });
    setBookings(prev => prev.filter(b => b.id !== id));
    toast("Booking deleted");
  }

  const filtered = bookings.filter(b => {
    if (filter !== "all" && b.status !== filter) return false;
    if (search) {
      const q = search.toLowerCase();
      return b.name?.toLowerCase().includes(q) ||
             b.email?.toLowerCase().includes(q) ||
             b.service_title?.toLowerCase().includes(q);
    }
    return true;
  });

  const counts = {
    all:       bookings.length,
    pending:   bookings.filter(b => b.status === "pending").length,
    confirmed: bookings.filter(b => b.status === "confirmed").length,
    cancelled: bookings.filter(b => b.status === "cancelled").length,
  };

  return (
    <div className="space-y-6">
      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Total",     count: counts.all,       color: "#6B2D8B" },
          { label: "Pending",   count: counts.pending,   color: "#F7941D" },
          { label: "Confirmed", count: counts.confirmed, color: "#8DC63F" },
          { label: "Cancelled", count: counts.cancelled, color: "#CC3333" },
        ].map(s => (
          <div key={s.label} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
            <p className="text-xs font-medium uppercase tracking-wide text-stone-400">{s.label}</p>
            <p className="mt-1 text-3xl font-semibold" style={{ color: s.color }}>{s.count}</p>
          </div>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" size={15} />
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search name, email, service…"
            className="w-full rounded-lg border border-stone-200 bg-white py-2 pl-9 pr-4 text-sm outline-none focus:border-violet-400"
          />
        </div>
        <div className="flex gap-2">
          {["all","pending","confirmed","cancelled"].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${filter === f ? "bg-violet-700 text-white" : "border border-stone-200 bg-white text-stone-500 hover:bg-stone-50"}`}>
              {f} {f === "all" ? `(${counts.all})` : ""}
            </button>
          ))}
        </div>
        <Button variant="secondary" onClick={load}><RefreshCw size={15} /> Refresh</Button>
      </div>

      {/* Table */}
      <div className="rounded-xl border border-stone-200 bg-white shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-16 text-center text-stone-400 text-sm">Loading bookings…</div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-stone-400 text-sm">No bookings found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-stone-100 bg-stone-50 text-xs font-semibold uppercase tracking-wide text-stone-400">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Received</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-50">
                {filtered.map(b => {
                  const sc = STATUS_COLORS[b.status] || STATUS_COLORS.pending;
                  return (
                    <React.Fragment key={b.id}>
                    <tr className="hover:bg-stone-50 transition">
                      <td className="px-4 py-3">
                        <p className="font-medium text-stone-900">{b.name}</p>
                        <a href={`mailto:${b.email}`} className="text-xs text-violet-600 hover:underline">{b.email}</a>
                        {b.phone && <p className="text-xs text-stone-400">{b.phone}</p>}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-stone-700 max-w-[200px]">{b.service_title}</p>
                      </td>
                      <td className="px-4 py-3 text-stone-500 text-xs whitespace-nowrap">
                        {b.preferred_date
                          ? new Date(b.preferred_date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
                          : "—"}
                      </td>
                      <td className="px-4 py-3 text-stone-400 text-xs whitespace-nowrap">
                        {new Date(b.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize"
                          style={{ background: sc.bg, color: sc.text, border: `1px solid ${sc.border}` }}>
                          {b.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {b.status !== "confirmed" && (
                            <button onClick={() => updateStatus(b.id, "confirmed")}
                              className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition">
                              Confirm
                            </button>
                          )}
                          {b.status !== "cancelled" && (
                            <button onClick={() => updateStatus(b.id, "cancelled")}
                              className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-600 hover:bg-red-100 transition">
                              Cancel
                            </button>
                          )}
                          {b.status === "pending" && (
                            <a href={`mailto:${b.email}`}
                              className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-semibold text-violet-700 hover:bg-violet-100 transition">
                              Reply
                            </a>
                          )}
                          <button onClick={() => deleteBooking(b.id)}
                            className="rounded-lg p-1 text-stone-300 hover:bg-red-50 hover:text-red-500 transition">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                    {b.message && (
                      <tr className="bg-stone-50/60">
                        <td colSpan={6} className="px-4 pb-3 pt-0">
                          <p className="mb-1 text-[11px] font-semibold uppercase tracking-wide text-stone-400">
                            Message from {b.name.split(" ")[0] || "them"}
                          </p>
                          <p className="whitespace-pre-wrap rounded-lg border border-stone-200 bg-white px-3 py-2 text-sm text-stone-700">
                            {b.message}
                          </p>
                        </td>
                      </tr>
                    )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}

/* ─────────────────────────────────────────────
   Sitemap Manager  (custom URLs + GSC deep-link)
───────────────────────────────────────────── */
const SITEMAP_URL = "https://yogmandu.com/sitemap.xml";
const GSC_SITEMAPS_URL = "https://search.google.com/search-console/sitemaps?resource_id=sc-domain:yogmandu.com";
const CHANGE_FREQ_OPTIONS = ["always", "hourly", "daily", "weekly", "monthly", "yearly", "never"];

function SitemapManager({ toast }) {
  const [urls, setUrls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [configured, setConfigured] = useState(true);
  const [path, setPath] = useState("");
  const [priority, setPriority] = useState("0.5");
  const [changeFrequency, setChangeFrequency] = useState("monthly");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/sitemap-urls")
      .then((r) => r.json())
      .then((json) => {
        if (Array.isArray(json.data)) setUrls(json.data);
        if (json.configured === false) setConfigured(false);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const addUrl = async () => {
    if (!path.trim()) { toast("Enter a path first"); return; }
    setSaving(true);
    try {
      const response = await fetch("/api/admin/sitemap-urls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path: path.trim(), priority, changeFrequency }),
      });
      const json = await response.json();
      if (!response.ok) { toast(json.error || "Could not add URL"); return; }
      setUrls((items) => [...items, json.data]);
      setPath("");
      setPriority("0.5");
      setChangeFrequency("monthly");
      toast("Added to sitemap");
    } catch {
      toast("Network error");
    } finally {
      setSaving(false);
    }
  };

  const removeUrl = async (id) => {
    if (!confirm("Remove this URL from the sitemap?")) return;
    const prev = urls;
    setUrls((items) => items.filter((item) => item.id !== id));
    try {
      const response = await fetch(`/api/admin/sitemap-urls?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      if (!response.ok) { setUrls(prev); toast("Could not remove URL"); return; }
      toast("Removed");
    } catch {
      setUrls(prev);
      toast("Network error");
    }
  };

  const copySitemap = async () => {
    try {
      await navigator.clipboard.writeText(SITEMAP_URL);
      toast("Sitemap URL copied");
    } catch {
      toast("Copy failed — select the URL manually");
    }
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h2 className="text-lg font-semibold text-stone-900">Your sitemap</h2>
        <p className="mt-1 text-sm text-stone-500">
          The sitemap is built automatically from your main pages and published blog posts.
          Add standalone landing pages below so Google can find them too.
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <code className="rounded-lg bg-stone-100 px-3 py-2 text-sm text-stone-700">{SITEMAP_URL}</code>
          <Button variant="secondary" onClick={copySitemap}><Copy size={16} /> Copy URL</Button>
          <Button variant="secondary" onClick={() => window.open(SITEMAP_URL, "_blank", "noopener")}><Eye size={16} /> View sitemap.xml</Button>
          <Button onClick={() => window.open(GSC_SITEMAPS_URL, "_blank", "noopener")}><Search size={16} /> Open in Search Console</Button>
        </div>
        <p className="mt-2 text-xs text-stone-400">
          Google crawls the sitemap on its own. The Search Console button is for a one-click manual re-submit
          (automatic API submission isn’t available for this property).
        </p>
      </section>

      {!configured && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Supabase isn’t configured, so custom URLs can’t be saved. The sitemap still includes all main pages and blog posts.
        </div>
      )}

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h3 className="font-semibold text-stone-800">Add a custom URL</h3>
        <div className="mt-3 grid gap-4 md:grid-cols-[1fr_auto_auto_auto] md:items-end">
          <Field label="Path" hint="same-site, starts with /">
            <TextInput placeholder="/yoga-for-beginners" value={path} onChange={(e) => setPath(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") addUrl(); }} />
          </Field>
          <Field label="Priority">
            <TextInput type="number" min="0" max="1" step="0.1" className="w-24" value={priority} onChange={(e) => setPriority(e.target.value)} />
          </Field>
          <Field label="Frequency">
            <Select className="w-36" value={changeFrequency} onChange={(e) => setChangeFrequency(e.target.value)}>
              {CHANGE_FREQ_OPTIONS.map((item) => <option key={item} value={item}>{item}</option>)}
            </Select>
          </Field>
          <Button onClick={addUrl} disabled={saving || !configured}><Plus size={16} /> Add</Button>
        </div>
      </section>

      <section className="rounded-xl border border-stone-200 bg-white p-4">
        <h3 className="font-semibold text-stone-800">Custom URLs</h3>
        {loading ? (
          <div className="mt-3 space-y-2">{Array.from({ length: 3 }, (_, i) => <div key={i} className="h-10 animate-pulse rounded-lg bg-stone-100" />)}</div>
        ) : urls.length === 0 ? (
          <div className="mt-3"><EmptyState icon={Link} title="No custom URLs yet" text="Add a standalone landing page above and it will appear in your sitemap.xml." /></div>
        ) : (
          <div className="mt-3 divide-y divide-stone-100">
            {urls.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-3 py-2">
                <div className="min-w-0">
                  <p className="truncate font-medium text-stone-900">{item.path}</p>
                  <p className="text-xs text-stone-500">priority {item.priority} · {item.change_frequency}</p>
                </div>
                <Button variant="ghost" onClick={() => removeUrl(item.id)} aria-label="Remove URL"><Trash2 size={16} /></Button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function AdminWorkspace({ onLogout }) {
  const [state, setState, ready] = usePersistentAdminState();
  const [active, setActive] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [toast, setToast] = useState("");
  const [syncStatus, setSyncStatus] = useState("Checking Supabase");
  const notify = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  };
  const logout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" }).catch(() => {});
    onLogout();
  };
  const saveRemote = async (key, value) => {
    const endpoint = {
      blogs:       "/api/admin/blogs",
      sessions:    "/api/admin/sessions",
      media:       "/api/admin/media",
      gallery:     "/api/admin/gallery",
    }[key];
    if (!endpoint) return;
    try {
      setSyncStatus("Saving to Supabase");
      await fetchJson(endpoint, { method: "PUT", body: JSON.stringify(value) });
      setSyncStatus("Saved to Supabase");
    } catch (error) {
      setSyncStatus("Local changes only");
      notify(error.message || "Supabase save failed");
    }
  };
  const setPart = (key) => (valueOrUpdater) => {
    setState((current) => {
      const nextValue = typeof valueOrUpdater === "function" ? valueOrUpdater(current[key]) : valueOrUpdater;
      // NOTE: "instructors" is intentionally excluded — teachers persist via the
      // single-row POST/DELETE endpoints (see InstructorEditor), never the
      // full-replace PUT, which would delete any row not in local state.
      if (["blogs", "sessions", "media", "gallery"].includes(key)) {
        window.setTimeout(() => saveRemote(key, nextValue), 0);
      }
      return { ...current, [key]: nextValue };
    });
  };

  useEffect(() => {
    if (!ready) return;
    let cancelled = false;
    loadRemoteCms((patch) => {
      if (!cancelled) setState((current) => ({ ...current, ...patch }));
    })
      .then((status) => {
        if (!cancelled) setSyncStatus(status);
      })
      .catch((error) => {
        if (!cancelled) {
          setSyncStatus("Local fallback active");
          notify(error.message || "Could not load Supabase data");
        }
      });
    return () => {
      cancelled = true;
    };
  }, [ready]);

  const nav = [
    ["dashboard",   "Dashboard",    LayoutDashboard],
    ["bookings",    "Bookings",     FileText],
    ["siteLayout",  "Site Layout",  Globe2],
    ["pageContent", "Page Content", Edit3],
    ["seo",         "SEO Manager",  ShieldCheck],
    ["sitemap",     "Sitemap",      Link],
    ["blog",        "Blog Manager", BookOpen],
    ["events",      "Events",       CalendarDays],
    ["sessions",    "Sessions",     CalendarDays],
    ["instructors", "Instructors",  Users],
    ["media",       "Media",        Camera],
    ["gallery",     "Gallery",      Image],
    ["popup",       "Popup",        Megaphone],
    ["pricing",     "Pricing",      Tag],
    ["testimonials","Reviews",      Star],
    ["services",    "Services",     Sparkles],
    ["settings",    "Settings",     Settings],
  ];
  const title = nav.find(([id]) => id === active)?.[1] || "Dashboard";

  if (!ready) {
    return <div className="min-h-screen bg-stone-50 p-8"><div className="mx-auto max-w-5xl space-y-4">{Array.from({ length: 5 }, (_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-stone-200" />)}</div></div>;
  }

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <aside className={classNames("fixed inset-y-0 left-0 z-30 hidden bg-stone-950 p-3 text-stone-200 transition-all md:block", collapsed ? "w-20" : "w-60")}>
        <div className="mb-6 flex items-center justify-between">
          <div className={classNames("flex items-center gap-2", collapsed && "justify-center")}><Sparkles className="text-emerald-400" /><span className={classNames("font-semibold text-white", collapsed && "hidden")}>Yogmandu</span></div>
          <Button variant="ghost" className="text-stone-300 hover:bg-stone-800" onClick={() => setCollapsed(!collapsed)}>{collapsed ? <ChevronRight size={17} /> : <ChevronLeft size={17} />}</Button>
        </div>
        <nav className="space-y-1">{nav.map(([id, label, Icon]) => <button key={id} onClick={() => setActive(id)} className={classNames("flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition", active === id ? "bg-emerald-600 text-white" : "text-stone-300 hover:bg-stone-800 hover:text-white", collapsed && "justify-center")}><Icon size={18} /> <span className={collapsed ? "hidden" : ""}>{label}</span></button>)}</nav>
      </aside>
      <div className={classNames("transition-all", collapsed ? "md:pl-20" : "md:pl-60")}>
        <header className="sticky top-0 z-20 border-b border-stone-200 bg-white/90 px-4 py-3 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3">
            <div className="flex items-center gap-3"><Button variant="ghost" className="md:hidden" onClick={() => setCollapsed(false)}><Menu size={18} /></Button><div><h1 className="text-xl font-semibold text-stone-900">{title}</h1><p className="text-sm text-stone-500">Calm studio operations, clear content, healthy search presence.</p></div></div>
            <div className="flex items-center gap-3"><Badge className={syncStatus.includes("Supabase") || syncStatus.includes("Connected") || syncStatus.includes("Saved") ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}>{syncStatus}</Badge><button className="relative rounded-full p-2 hover:bg-stone-100"><Bell size={18} /><span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-emerald-500" /></button><Button variant="secondary" onClick={logout}><ShieldCheck size={16} /> Logout</Button><div className="h-9 w-9 rounded-full bg-emerald-700 text-center text-sm font-semibold leading-9 text-white">YM</div></div>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 md:p-6">
          {active === "dashboard"  && <Dashboard data={state} setActive={setActive} toast={notify} />}
          {active === "bookings"   && <BookingsManager toast={notify} />}
          {active === "siteLayout" && <SiteLayoutManager toast={notify} />}
          {active === "pageContent" && <PageContentManager toast={notify} />}
          {active === "seo"        && <SeoManager toast={notify} />}
          {active === "sitemap"    && <SitemapManager toast={notify} />}
          {active === "blog" && <BlogManager blogs={state.blogs} setBlogs={setPart("blogs")} media={state.media} setMedia={setPart("media")} toast={notify} />}
          {active === "events" && <EventsManager toast={notify} />}
          {active === "sessions" && <SessionsManager sessions={state.sessions} setSessions={setPart("sessions")} instructors={state.instructors} setInstructors={setPart("instructors")} media={state.media} setMedia={setPart("media")} sessionTypes={state.sessionTypes} setSessionTypes={setPart("sessionTypes")} toast={notify} />}
          {active === "instructors" && <InstructorsManager instructors={state.instructors} setInstructors={setPart("instructors")} sessions={state.sessions} toast={notify} />}
          {active === "media" && <MediaLibrary media={state.media} setMedia={setPart("media")} blogs={state.blogs} sessions={state.sessions} toast={notify} />}
          {active === "gallery" && <GalleryManager items={state.gallery} setItems={setPart("gallery")} toast={notify} />}
          {active === "popup" && <PopupManager media={state.media} setMedia={setPart("media")} toast={notify} />}
          {active === "pricing" && <PricingManager toast={notify} />}
          {active === "testimonials" && <TestimonialsManager toast={notify} />}
          {active === "services" && <ServicesManager toast={notify} />}
          {active === "settings" && <SettingsPage settings={state.settings} setSettings={setPart("settings")} instructors={state.instructors} setInstructors={setPart("instructors")} sessions={state.sessions} sessionTypes={state.sessionTypes} toast={notify} />}
        </main>
      </div>
      {toast && <div className="fixed bottom-5 right-5 z-50 rounded-xl bg-stone-950 px-4 py-3 text-sm font-medium text-white shadow-xl">{toast} <Check className="ml-2 inline text-emerald-400" size={16} /></div>}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Site Layout Manager  (Nav + Footer editor)
───────────────────────────────────────────── */
const DEFAULT_NAV = {
  serviceGroups: [
    { label: "Yoga Classes", icon: "🧘", href: "/class-schedule", items: [
      { href: "/class-schedule",       label: "Class Schedule" },
      { href: "/yoga-for-beginners",   label: "Yoga for Beginners" },
      { href: "/book?service=drop-in", label: "Drop-In Sessions" },
      { href: "/book?service=virtual", label: "Virtual Live Yoga" },
      { href: "/book?service=private", label: "Private Classes" },
      { href: "/book?service=home",    label: "Yoga at Home" },
    ]},
    { label: "Teacher Training", icon: "📜", href: "/yoga-teacher-training", items: [
      { href: "/yoga-teacher-training/commuter",    label: "Commuter (200hr)" },
      { href: "/yoga-teacher-training/residential", label: "Residential (200hr)" },
      { href: "/yoga-teacher-training/online",      label: "Online (200hr)" },
      { href: "/yoga-teacher-training/300-hour",    label: "300hr Advanced Training" },
      { href: "/yoga-teacher-training/500-hour",    label: "500hr Master Training" },
    ]},
    { label: "Sound Healing", icon: "🎵", href: "/sound-healing-therapy", items: [
      { href: "/sound-healing-therapy",               label: "Singing Bowls (Nepal)" },
      { href: "/sound-healing-therapy#sessions",      label: "Sound Healing Sessions" },
      { href: "/sound-healing-therapy#certification", label: "Sound Healing Certification" },
    ]},
    { label: "Retreats & Special", icon: "⛰", href: "/yoga-retreat-nepal", items: [
      { href: "/yoga-retreat-nepal",     label: "Yoga Retreat" },
      { href: "/book?service=bootcamp",  label: "Weight Loss Bootcamp" },
      { href: "/book?service=corporate", label: "Corporate Yoga" },
      { href: "/book?service=trekking",  label: "Yoga Trekking" },
    ]},
    { label: "Therapy & Wellness", icon: "🌿", href: "/services", items: [
      { href: "/book?service=therapy", label: "Yoga Therapy" },
      { href: "/book?service=reiki",   label: "Reiki Healing" },
      { href: "/book?service=diet",    label: "Diet Consultation" },
    ]},
    { label: "For Specific Groups", icon: "🌱", href: "/services", items: [
      { href: "/book?service=prenatal", label: "Prenatal & Postnatal" },
      { href: "/book?service=children", label: "Children's Yoga" },
      { href: "/book?service=seniors",  label: "Senior Citizens" },
      { href: "/book?service=school",   label: "School Programs" },
    ]},
  ],
  leftLinks:    [{ href: "/about", label: "About" }, { href: "/gallery", label: "Gallery" }],
  rightLinks:   [{ href: "/blog",  label: "Blog"  }, { href: "/locations", label: "Branches" }, { href: "/contact", label: "Contact" }],
  youtubeUrl:   "https://www.youtube.com/@yogmandu",
  tagline:      "Yoga & Sound Healing · Nepal",
  bookNowLabel: "Book Now",
  bookNowHref:  "/contact",
};

const DEFAULT_FOOTER = {
  tagline:     "Nepal is calling.",
  taglineEm:   "Are you ready?",
  ctaTagline:  "Begin your journey",
  description: "Yoga Alliance certified teacher training & authentic Tibetan Sound Healing in Kathmandu, Nepal. Transforming practitioners since 2018.",
  programs: [
    { href: "/class-schedule",        label: "Class Schedule" },
    { href: "/yoga-teacher-training", label: "200hr Teacher Training" },
    { href: "/yoga-teacher-training", label: "300hr Advanced Training" },
    { href: "/sound-healing-therapy", label: "Sound Healing Sessions" },
    { href: "/sound-healing-therapy", label: "Sound Healing Cert." },
  ],
  company: [
    { href: "/about",   label: "About Us" },
    { href: "/gallery", label: "Gallery"  },
    { href: "/blog",    label: "Blog"     },
    { href: "/contact", label: "Contact"  },
  ],
  contact: [
    { icon: "📍", text: "Miteri Marg, Mid-Baneshwor-31, Kathmandu, Nepal" },
    { icon: "📞", text: "+977-9862909469 / +977-9810263277" },
    { icon: "✉️", text: "yogmandu@gmail.com" },
    { icon: "🕐", text: "Sun–Fri · 5:30–18:30" },
  ],
  mapQuery:     "Yogmandu, Miteri Marg, Mid-Baneshwor, Kathmandu",
  youtubeUrl:   "https://www.youtube.com/@yogmandu",
  instagramUrl: "https://instagram.com/yogmandu",
  facebookUrl:  "https://facebook.com/yogmandu",
  whatsappUrl:  "https://wa.me/9779810263277",
  badge:        "Yoga Alliance RYS 200 & 300 · Kathmandu, Nepal",
};

function LinkListEditor({ label, value, onChange, withIcon = false, withDesc = false }) {
  const update = (i, key, val) => {
    const next = value.map((item, idx) => idx === i ? { ...item, [key]: val } : item);
    onChange(next);
  };
  const remove = (i) => onChange(value.filter((_, idx) => idx !== i));
  const add    = () => onChange([...value, { href: "/", label: "New Link", icon: "🔗", desc: "" }]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</span>
        <Button variant="secondary" className="h-7 px-2 text-xs" onClick={add}><Plus size={12} /> Add</Button>
      </div>
      {value.map((item, i) => (
        <div key={i} className="flex gap-2 items-start rounded-lg border border-stone-200 bg-white p-3">
          {withIcon && (
            <TextInput className="w-12 text-center text-lg p-1" value={item.icon || ""} onChange={e => update(i, "icon", e.target.value)} placeholder="🔗" />
          )}
          <div className="flex-1 grid gap-2">
            <div className="grid grid-cols-2 gap-2">
              <TextInput value={item.label} onChange={e => update(i, "label", e.target.value)} placeholder="Label" />
              <TextInput value={item.href}  onChange={e => update(i, "href",  e.target.value)} placeholder="/path" />
            </div>
            {withDesc && (
              <TextInput value={item.desc || ""} onChange={e => update(i, "desc", e.target.value)} placeholder="Short description" />
            )}
          </div>
          <Button variant="ghost" className="h-8 w-8 p-0 text-red-400 hover:text-red-600" onClick={() => remove(i)}><Trash2 size={14} /></Button>
        </div>
      ))}
    </div>
  );
}

// Two-level editor for the nested Services dropdown: categories (label + icon),
// each holding a list of service links. Keeps the whole menu admin-editable.
function ServiceGroupsEditor({ value, onChange }) {
  const groups = Array.isArray(value) ? value : [];
  const updateGroup = (gi, key, val) =>
    onChange(groups.map((g, idx) => (idx === gi ? { ...g, [key]: val } : g)));
  const updateItems = (gi, items) =>
    onChange(groups.map((g, idx) => (idx === gi ? { ...g, items } : g)));
  const removeGroup = (gi) => {
    if (confirm("Remove this whole category and its links?"))
      onChange(groups.filter((_, idx) => idx !== gi));
  };
  const moveGroup = (gi, dir) => {
    const j = gi + dir;
    if (j < 0 || j >= groups.length) return;
    const next = [...groups];
    [next[gi], next[j]] = [next[j], next[gi]];
    onChange(next);
  };
  const addGroup = () =>
    onChange([...groups, { label: "New Category", icon: "✨", items: [{ href: "/services", label: "New Service" }] }]);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">Services Dropdown (categories → links)</span>
        <Button variant="secondary" className="h-7 px-2 text-xs" onClick={addGroup}><Plus size={12} /> Add Category</Button>
      </div>
      {groups.length === 0 && (
        <div className="rounded-lg border border-dashed border-stone-300 p-4 text-center text-xs text-stone-500">No categories yet. Click &ldquo;Add Category&rdquo;.</div>
      )}
      {groups.map((g, gi) => (
        <div key={gi} className="rounded-lg border border-stone-300 bg-white p-3 space-y-3">
          <div className="flex gap-2 items-center">
            <TextInput className="w-12 text-center text-lg p-1" value={g.icon || ""} onChange={e => updateGroup(gi, "icon", e.target.value)} placeholder="✨" />
            <TextInput className="flex-1 font-medium" value={g.label || ""} onChange={e => updateGroup(gi, "label", e.target.value)} placeholder="Category name" />
            <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => moveGroup(gi, -1)} disabled={gi === 0} title="Move up">↑</Button>
            <Button variant="ghost" className="h-8 w-8 p-0" onClick={() => moveGroup(gi, 1)} disabled={gi === groups.length - 1} title="Move down">↓</Button>
            <Button variant="ghost" className="h-8 w-8 p-0 text-red-400 hover:text-red-600" onClick={() => removeGroup(gi)}><Trash2 size={14} /></Button>
          </div>
          <div className="flex items-center gap-2 pl-2">
            <span className="text-xs text-stone-500 whitespace-nowrap">Category page (click target):</span>
            <TextInput className="flex-1 text-xs" value={g.href || ""} onChange={e => updateGroup(gi, "href", e.target.value)} placeholder="/services  — leave blank to just open the flyout" />
          </div>
          <div className="pl-2 border-l-2 border-stone-100">
            <LinkListEditor label="Links in this category (shown on hover)" value={Array.isArray(g.items) ? g.items : []} onChange={items => updateItems(gi, items)} />
          </div>
        </div>
      ))}
    </div>
  );
}

function ContactListEditor({ value, onChange }) {
  const update = (i, key, val) => onChange(value.map((item, idx) => idx === i ? { ...item, [key]: val } : item));
  const remove = (i) => onChange(value.filter((_, idx) => idx !== i));
  const add    = () => onChange([...value, { icon: "📌", text: "" }]);

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between mb-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">Contact Info</span>
        <Button variant="secondary" className="h-7 px-2 text-xs" onClick={add}><Plus size={12} /> Add</Button>
      </div>
      {value.map((item, i) => (
        <div key={i} className="flex gap-2 items-center rounded-lg border border-stone-200 bg-white p-2">
          <TextInput className="w-12 text-center text-lg p-1" value={item.icon} onChange={e => update(i, "icon", e.target.value)} />
          <TextInput className="flex-1" value={item.text} onChange={e => update(i, "text", e.target.value)} placeholder="Contact detail" />
          <Button variant="ghost" className="h-8 w-8 p-0 text-red-400" onClick={() => remove(i)}><Trash2 size={14} /></Button>
        </div>
      ))}
    </div>
  );
}

/* ─────────────────────────────────────────────
   Popup Manager  (site-wide entry popup)
───────────────────────────────────────────── */
const POPUP_PRESETS = [
  { label: "3 days",  days: 3 },
  { label: "1 week",  days: 7 },
  { label: "2 weeks", days: 14 },
  { label: "1 month", days: 30 },
];

function popupIsoToDateInput(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const tz = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - tz).toISOString().slice(0, 10);
}

function PopupManager({ media = [], setMedia, toast }) {
  const [loaded,     setLoaded]     = useState(false);
  const [saving,     setSaving]     = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [enabled,    setEnabled]    = useState(false);
  const [imageUrl,   setImageUrl]   = useState("");
  const [imageAlt,   setImageAlt]   = useState("");
  const [linkUrl,    setLinkUrl]    = useState("");
  const [startDate,  setStartDate]  = useState(popupIsoToDateInput(new Date().toISOString()));
  const [durationDays, setDurationDays] = useState(7);
  const [customMode, setCustomMode] = useState(false);
  const [version,    setVersion]    = useState(1);

  useEffect(() => {
    fetch("/api/admin/popup")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        const d = res?.data;
        if (d) {
          setEnabled(Boolean(d.enabled));
          setImageUrl(d.imageUrl || "");
          setImageAlt(d.imageAlt || "");
          setLinkUrl(d.linkUrl || "");
          if (d.startAt) setStartDate(popupIsoToDateInput(d.startAt));
          if (d.startAt && d.endAt) {
            const days = Math.round((Date.parse(d.endAt) - Date.parse(d.startAt)) / 86400000);
            if (days > 0) {
              setDurationDays(days);
              setCustomMode(!POPUP_PRESETS.some((p) => p.days === days));
            }
          }
          setVersion(d.version || 1);
        }
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  function computeWindow() {
    const startAt = startDate ? new Date(`${startDate}T00:00:00`).toISOString() : null;
    const endAt   = startAt ? new Date(Date.parse(startAt) + durationDays * 86400000).toISOString() : null;
    return { startAt, endAt };
  }

  const { startAt, endAt } = computeWindow();

  function statusBadge() {
    if (!enabled)   return { text: "Disabled", cls: "bg-stone-200 text-stone-600" };
    if (!imageUrl)  return { text: "No image", cls: "bg-amber-100 text-amber-700" };
    const now = Date.now();
    if (startAt && now < Date.parse(startAt)) return { text: "Scheduled", cls: "bg-blue-100 text-blue-700" };
    if (endAt && now > Date.parse(endAt))     return { text: "Expired",   cls: "bg-red-100 text-red-700" };
    return { text: "Active · shows once per visitor", cls: "bg-emerald-100 text-emerald-700" };
  }

  async function persist(overrides = {}) {
    setSaving(true);
    const payload = { enabled, imageUrl, imageAlt, linkUrl, ...computeWindow(), ...overrides };
    try {
      const res = await fetch("/api/admin/popup", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        if (data?.data?.version) setVersion(data.data.version);
        toast(overrides.enabled === false
          ? "Popup removed — hidden on next page load"
          : `Popup saved — live on next page load (v${data?.data?.version || version})`);
        return true;
      }
      toast(data?.error || "Save failed");
    } catch {
      toast("Save failed — server error");
    } finally {
      setSaving(false);
    }
    return false;
  }

  async function emergencyRemove() {
    if (!confirm("Disable the popup now for all visitors?")) return;
    setEnabled(false);
    await persist({ enabled: false });
  }

  const badge = statusBadge();
  const activeUntil = startAt && endAt
    ? new Date(endAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
    : null;

  if (!loaded) {
    return <div className="space-y-4">{Array.from({ length: 3 }, (_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-stone-200" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Entry Popup</h2>
          <p className="text-sm text-stone-500">An image shown once per visitor when they arrive. It won&apos;t show again on refresh.</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={badge.cls}>{badge.text}</Badge>
          <Button onClick={() => persist()} disabled={saving}><Save size={16} /> {saving ? "Saving…" : "Save & Publish"}</Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.3fr_0.7fr]">
        <div className="space-y-5">
          <Toggle label="Show popup on the website" checked={enabled} onChange={setEnabled} />

          <div className="space-y-4 rounded-xl border border-stone-200 bg-stone-50 p-5">
            <Field label="Popup image">
              <TextInput value={imageUrl} placeholder="https://…  (or upload / choose below)" onChange={(e) => setImageUrl(e.target.value)} />
            </Field>
            <div className="flex flex-wrap gap-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700">
                <Upload size={16} /> Upload image
                <input type="file" accept="image/*" className="hidden"
                  onChange={(e) => uploadFile(e, (url, item) => { setImageUrl(url); if (item) setMedia([item, ...media]); toast("Image uploaded"); }, { caption: "Popup image", onError: toast })} />
              </label>
              <Button variant="secondary" onClick={() => setPickerOpen(true)}><Image size={16} /> Choose from library</Button>
            </div>
            <Field label="Image description (alt text)">
              <TextInput value={imageAlt} placeholder="e.g. Free blood donation event – 14 June" onChange={(e) => setImageAlt(e.target.value)} />
            </Field>
            <Field label="Click-through link (optional)" hint="blank = not clickable">
              <TextInput value={linkUrl} placeholder="https://…" onChange={(e) => setLinkUrl(e.target.value)} />
            </Field>
          </div>

          <div className="grid gap-4 rounded-xl border border-stone-200 bg-stone-50 p-5 md:grid-cols-2">
            <Field label="Start date">
              <TextInput type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </Field>
            <Field label="Run for">
              <Select value={customMode ? "custom" : String(durationDays)}
                onChange={(e) => { const v = e.target.value; if (v === "custom") { setCustomMode(true); } else { setCustomMode(false); setDurationDays(Number(v)); } }}>
                {POPUP_PRESETS.map((p) => <option key={p.label} value={String(p.days)}>{p.label}</option>)}
                <option value="custom">Custom…</option>
              </Select>
            </Field>
            {customMode && (
              <Field label="Custom duration (days)" className="md:col-span-2">
                <TextInput type="number" min="1" value={durationDays}
                  onChange={(e) => setDurationDays(Math.max(1, Number(e.target.value) || 1))} />
              </Field>
            )}
            <div className="text-sm text-stone-600 md:col-span-2">
              {activeUntil ? <>Campaign runs until <strong>{activeUntil}</strong>, then auto-hides.</> : "Set a start date to schedule the campaign window."}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
            <div className="flex items-center gap-2 text-sm text-red-700"><AlertTriangle size={18} /> Need it gone right now?</div>
            <Button variant="danger" onClick={emergencyRemove} disabled={saving}><Trash2 size={16} /> Emergency remove</Button>
          </div>

          <p className="text-xs text-stone-500">Saving shows the popup again to everyone who already closed it (it counts as a new campaign).</p>
        </div>

        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-stone-500">Preview</p>
          {imageUrl
            ? <div className="rounded-lg bg-stone-900/90 p-4"><img src={imageUrl} alt="" className="mx-auto max-h-80 w-auto rounded-lg object-contain" /></div>
            : <EmptyState icon={Image} title="No image yet" text="Upload or choose an image to preview the popup." />}
        </div>
      </div>

      {pickerOpen && (
        <Modal title="Choose from Media Library" onClose={() => setPickerOpen(false)} wide>
          {media.length === 0
            ? <EmptyState icon={Image} title="No media yet" text="Upload images in the Media section first." />
            : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {media.map((m) => (
                  <button key={m.id} onClick={() => { setImageUrl(m.url); setPickerOpen(false); toast("Image selected"); }}
                    className="group overflow-hidden rounded-lg border border-stone-200 hover:border-emerald-500">
                    <img src={m.url} alt={m.caption || ""} className="h-28 w-full object-cover" />
                  </button>
                ))}
              </div>}
        </Modal>
      )}
    </div>
  );
}

// ── Pricing ───────────────────────────────────────────────────────────────────
// Every price on the website in one screen. The numbers themselves still belong
// to the documents that render them (program cards, hub cards, service pages,
// sessions, the sound-healing card), so editing here writes straight back to
// the same records the pages read — this screen is a view over them, not a copy.
function PricingManager({ toast }) {
  const [loaded, setLoaded]   = useState(false);
  const [saving, setSaving]   = useState(false);
  const [error, setError]     = useState("");
  const [query, setQuery]     = useState("");
  const [docs, setDocs]       = useState([]);      // page-content docs (tiers | hub | service)
  const [sessions, setSessions] = useState([]);    // class prices (NPR, per session)
  const [sound, setSound]     = useState({ l1Price: "", l1Note: "", l2Price: "", l2Note: "" });
  const [dirty, setDirty]     = useState({ docs: new Set(), sessions: false, sound: false });
  const [showClasses, setShowClasses] = useState(false);

  const load = () => {
    setError("");
    Promise.all([
      fetchJson("/api/admin/page-content").catch(() => ({ items: [] })),
      fetchJson("/api/admin/sessions").catch(() => ({ data: [] })),
      fetchJson("/api/admin/pricing").catch(() => ({ data: {} })),
    ])
      .then(([content, sess, pricing]) => {
        setDocs((content.items || []).filter((d) => ["tiers", "hub", "service"].includes(d.kind)));
        setSessions(asArray(sess.data));
        const sc = pricing?.data?.soundCert || {};
        setSound({
          l1Price: sc.level1?.price || "", l1Note: sc.level1?.note || "",
          l2Price: sc.level2?.price || "", l2Note: sc.level2?.note || "",
        });
        setDirty({ docs: new Set(), sessions: false, sound: false });
      })
      .catch((e) => setError(e.message || "Could not load pricing"))
      .finally(() => setLoaded(true));
  };
  useEffect(load, []);

  const markDoc = (key) => setDirty((d) => ({ ...d, docs: new Set(d.docs).add(key) }));

  // One card inside a tiers/hub document.
  const setTier = (docKey, i, patch) => {
    setDocs((items) => items.map((d) => (d.key === docKey
      ? { ...d, data: { ...d.data, tiers: (d.data.tiers || []).map((t, j) => (j === i ? { ...t, ...patch } : t)) } }
      : d)));
    markDoc(docKey);
  };
  // The headline price on a service page document.
  const setService = (docKey, patch) => {
    setDocs((items) => items.map((d) => (d.key === docKey ? { ...d, data: { ...d.data, ...patch } } : d)));
    markDoc(docKey);
  };
  const setSessionPrice = (id, price) => {
    setSessions((items) => items.map((s) => (s.id === id ? { ...s, price } : s)));
    setDirty((d) => ({ ...d, sessions: true }));
  };

  const hasChanges = dirty.docs.size > 0 || dirty.sessions || dirty.sound;

  async function saveAll() {
    setSaving(true);
    let saved = 0;
    try {
      for (const key of dirty.docs) {
        const doc = docs.find((d) => d.key === key);
        if (!doc) continue;
        await fetchJson("/api/admin/page-content", { method: "PUT", body: JSON.stringify({ key, data: doc.data }) });
        saved += 1;
      }
      if (dirty.sessions) {
        await fetchJson("/api/admin/sessions", { method: "PUT", body: JSON.stringify(sessions) });
        saved += 1;
      }
      if (dirty.sound) {
        await fetchJson("/api/admin/pricing", {
          method: "PUT",
          body: JSON.stringify({ soundCert: {
            level1: { price: sound.l1Price, note: sound.l1Note },
            level2: { price: sound.l2Price, note: sound.l2Note },
          } }),
        });
        saved += 1;
      }
      setDirty({ docs: new Set(), sessions: false, sound: false });
      toast(saved ? "Pricing saved — live on the site within a few minutes" : "Nothing to save");
    } catch (e) {
      toast(e.message || "Save failed");
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) {
    return <div className="space-y-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-stone-200" />)}</div>;
  }
  if (error) {
    return <EmptyState icon={AlertTriangle} title="Couldn't load pricing" text={error} action={<Button onClick={load}><RefreshCw size={16} /> Retry</Button>} />;
  }

  const q = query.trim().toLowerCase();
  const matches = (...text) => !q || text.filter(Boolean).join(" ").toLowerCase().includes(q);

  const tierDocs    = docs.filter((d) => d.kind === "tiers");
  const hubDocs     = docs.filter((d) => d.kind === "hub");
  const serviceDocs = docs.filter((d) => d.kind === "service" && (d.data.price || d.data.priceNote));
  const otherSvc    = docs.filter((d) => d.kind === "service" && !d.data.price && !d.data.priceNote);
  const visibleSessions = sessions.filter((s) => matches(s.name));

  const priceCount =
    tierDocs.reduce((n, d) => n + (d.data.tiers || []).length, 0) +
    hubDocs.reduce((n, d) => n + (d.data.tiers || []).length, 0) +
    docs.filter((d) => d.kind === "service").length + sessions.length + 2;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Pricing</h2>
          <p className="text-sm text-stone-500">Every price on the website — {priceCount} in total. Change one here and the page that shows it updates; nothing is duplicated.</p>
        </div>
        <div className="flex items-center gap-2">
          {hasChanges && <Badge className="bg-amber-100 text-amber-700">Unsaved changes</Badge>}
          <Button onClick={saveAll} disabled={saving || !hasChanges}><Save size={16} /> {saving ? "Saving…" : "Save & Publish"}</Button>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-2.5 text-stone-400" size={16} />
        <TextInput className="pl-9" placeholder="Search by program, service or class name" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      {/* Teacher-training and hub cards share the same card shape. */}
      {[...tierDocs, ...hubDocs].map((doc) => {
        const rows = (doc.data.tiers || []).map((t, i) => ({ t, i })).filter(({ t }) => matches(t.title, t.category, t.price));
        if (rows.length === 0) return null;
        return (
          <PricingGroup key={doc.key} title={doc.label} page={doc.page}>
            {rows.map(({ t, i }) => (
              <div key={t.id || i} className="grid gap-3 border-t border-stone-100 p-4 md:grid-cols-[minmax(0,1.2fr)_repeat(3,minmax(0,1fr))] md:items-center">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-stone-900">{t.title || `Card ${i + 1}`}</p>
                  {t.category && <p className="truncate text-xs text-stone-400">{t.category}</p>}
                </div>
                <Field label="Price"><TextInput value={t.price || ""} placeholder="USD 600" onChange={(e) => setTier(doc.key, i, { price: e.target.value })} /></Field>
                <Field label="Sub-line"><TextInput value={t.priceSub || ""} placeholder="NPR rates for Nepali citizens" onChange={(e) => setTier(doc.key, i, { priceSub: e.target.value })} /></Field>
                <Field label="Note"><TextInput value={t.priceNote || ""} placeholder="28-day program" onChange={(e) => setTier(doc.key, i, { priceNote: e.target.value })} /></Field>
              </div>
            ))}
          </PricingGroup>
        );
      })}

      {/* Individual service pages. */}
      <PricingGroup title="Service pages" page="one headline price per service page">
        {[...serviceDocs, ...otherSvc]
          .filter((d) => matches(d.label, d.page, d.data.price))
          .map((doc) => (
            <div key={doc.key} className="grid gap-3 border-t border-stone-100 p-4 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,1.4fr)] md:items-center">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-stone-900">{doc.label}</p>
                <p className="truncate text-xs text-stone-400">{doc.page}</p>
              </div>
              <Field label="Price" hint={doc.data.price ? "" : "blank = hidden"}>
                <TextInput value={doc.data.price || ""} placeholder="From NPR 600" onChange={(e) => setService(doc.key, { price: e.target.value })} />
              </Field>
              <Field label="Note under the price">
                <TextInput value={doc.data.priceNote || ""} placeholder="Per class · packages available" onChange={(e) => setService(doc.key, { priceNote: e.target.value })} />
              </Field>
            </div>
          ))}
      </PricingGroup>

      {/* Sound healing certification — the two cards this tab used to hold. */}
      <PricingGroup title="Sound Healing certification" page="/sound-healing-therapy">
        <div className="grid gap-4 border-t border-stone-100 p-4 md:grid-cols-2">
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Level I · Foundational</p>
            <Field label="Price" hint="blank shows “Price on request”"><TextInput value={sound.l1Price} placeholder="USD 150 / NPR 18,000" onChange={(e) => { setSound({ ...sound, l1Price: e.target.value }); setDirty((d) => ({ ...d, sound: true })); }} /></Field>
            <Field label="Note under price"><TextInput value={sound.l1Note} placeholder="20 hours · certificate included" onChange={(e) => { setSound({ ...sound, l1Note: e.target.value }); setDirty((d) => ({ ...d, sound: true })); }} /></Field>
          </div>
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-purple-700">Level II · Advanced</p>
            <Field label="Price"><TextInput value={sound.l2Price} placeholder="USD 300 / NPR 36,000" onChange={(e) => { setSound({ ...sound, l2Price: e.target.value }); setDirty((d) => ({ ...d, sound: true })); }} /></Field>
            <Field label="Note under price"><TextInput value={sound.l2Note} placeholder="Extended program · certificate included" onChange={(e) => { setSound({ ...sound, l2Note: e.target.value }); setDirty((d) => ({ ...d, sound: true })); }} /></Field>
          </div>
        </div>
      </PricingGroup>

      {/* Per-class prices. Collapsed by default — there are a lot of them. */}
      <PricingGroup
        title={`Class prices (${sessions.length})`}
        page="Sessions · the NPR amount on each class"
        action={<Button variant="secondary" onClick={() => setShowClasses((v) => !v)}>{showClasses ? "Hide" : "Show"}</Button>}
      >
        {(showClasses || q) && (
          <div className="grid gap-3 border-t border-stone-100 p-4 md:grid-cols-2 xl:grid-cols-3">
            {visibleSessions.map((s) => (
              <label key={s.id} className="flex items-center gap-3">
                <span className="min-w-0 flex-1 truncate text-sm text-stone-700" title={s.name}>{s.name}</span>
                <span className="text-xs text-stone-400">NPR</span>
                <TextInput type="number" className="w-28" value={s.price ?? 0} onChange={(e) => setSessionPrice(s.id, Number(e.target.value))} />
              </label>
            ))}
            {visibleSessions.length === 0 && <p className="text-sm text-stone-400">No classes match that search.</p>}
          </div>
        )}
      </PricingGroup>
    </div>
  );
}

function PricingGroup({ title, page, action, children }) {
  return (
    <section className="overflow-hidden rounded-xl border border-stone-200 bg-white">
      <div className="flex items-center justify-between gap-3 bg-stone-50 px-4 py-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-stone-800">{title}</p>
          <p className="truncate text-xs text-stone-500">{page}</p>
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}


const REVIEW_COLORS = [
  { value: "#F7941D", label: "Orange" },
  { value: "#6B2D8B", label: "Purple" },
  { value: "#8DC63F", label: "Green" },
];

// Built-in real Google reviews — used to pre-fill the editor the first time
// (before anything is saved to Supabase). Mirrors components/Testimonials.tsx.
const DEFAULT_REVIEWS = [
  { id: "rev-shraddha-timalsena", name: "Shraddha Timalsena", when: "a year ago", stars: 5, color: "#F7941D", status: "Active", quote: "Yogmandu Yoga is a beautiful, calming space with incredible instructors who truly care. Every class feels grounding and uplifting. It's the perfect place to reconnect with yourself and your practice." },
  { id: "rev-george-h", name: "George H.", when: "2 years ago", stars: 5, color: "#6B2D8B", status: "Active", quote: "Absolutely fantastic experience! The yoga teachers create a welcoming environment. Their expertise and guidance in each session helped me improve my flexibility and overall well-being. If you're in Kathmandu and seeking a yoga experience, Yogmandu is the place to be." },
  { id: "rev-love-thakur", name: "Love Thakur", when: "a year ago", stars: 5, color: "#8DC63F", status: "Active", quote: "I've been practicing yoga for years, but my sessions at Yogmandu Yoga have taken my practice to a whole new level. The instructors are incredibly knowledgeable and attentive, ensuring that each pose is performed correctly and safely." },
  { id: "rev-rinku-thakur", name: "Rinku Thakur", when: "a year ago", stars: 5, color: "#F7941D", status: "Active", quote: "The space is beautifully designed with soft lighting, peaceful music, and a warm, inviting vibe that made me feel comfortable immediately. The staff was friendly and knowledgeable, and the instructors were truly outstanding." },
  { id: "rev-babita-kc", name: "Babita Kc", when: "a year ago", stars: 5, color: "#6B2D8B", status: "Active", quote: "Yogmandu is a truly peaceful and energizing space where I always feel a sense of positivity and calm. Practicing yoga here has helped me both physically and mentally. I leave every session feeling refreshed and balanced." },
  { id: "rev-sunita-rai", name: "Sunita Rai", when: "a year ago", stars: 5, color: "#8DC63F", status: "Active", quote: "As a beginner, I was nervous to join yoga class due to my health condition at that time, but with the help, efforts and fully positive supportive instructors I was able to complete the course. The place is wonderful and located in a peaceful environment." },
  { id: "rev-sunaina-deoju", name: "Sunaina Deoju", when: "a year ago", stars: 5, color: "#F7941D", status: "Active", quote: "The best part of my yoga journey with Yogmandu is the peaceful and friendly environment. The teachers are very kind, cooperative and humble. I am so blessed to be part of this organization." },
  { id: "rev-dipika-shrestha", name: "Dipika Shrestha", when: "a year ago", stars: 5, color: "#6B2D8B", status: "Active", quote: "Yogmandu is filled with positivity and offers wonderful guidance. I will always be thankful to each and every teacher, as well as the receptionist for being so kind." },
  { id: "rev-smriti-kafle", name: "Smriti Kafle", when: "9 months ago", stars: 5, color: "#8DC63F", status: "Active", quote: "Best experience at Yogmandu's yoga. Specially the tratak meditation makes you a completely different person, so I suggest you go through it." },
];

function TestimonialsManager({ toast }) {
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetch("/api/admin/testimonials")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : [];
        setReviews(list.length ? list : DEFAULT_REVIEWS.map((r) => ({ ...r })));
      })
      .catch(() => setReviews(DEFAULT_REVIEWS.map((r) => ({ ...r }))))
      .finally(() => setLoaded(true));
  }, []);

  function update(id, patch) {
    setReviews((items) => items.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }
  function remove(id) {
    if (confirm("Remove this review?")) setReviews((items) => items.filter((r) => r.id !== id));
  }
  function move(index, dir) {
    setReviews((items) => {
      const next = [...items];
      const target = index + dir;
      if (target < 0 || target >= next.length) return items;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }
  function add() {
    setReviews((items) => [
      ...items,
      { id: `rev-${Date.now()}`, name: "", when: "", stars: 5, color: REVIEW_COLORS[items.length % 3].value, status: "Active", quote: "" },
    ]);
  }

  async function persist() {
    setSaving(true);
    const payload = reviews.map((r, i) => ({ ...r, displayOrder: i }));
    try {
      const res = await fetch("/api/admin/testimonials", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { toast("Reviews saved — live on next page load"); return; }
      toast(data?.error || "Save failed");
    } catch {
      toast("Save failed — server error");
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) {
    return <div className="space-y-4">{Array.from({ length: 3 }, (_, i) => <div key={i} className="h-28 animate-pulse rounded-xl bg-stone-200" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Homepage Reviews</h2>
          <p className="text-sm text-stone-500">The &ldquo;Voices from the practice&rdquo; carousel on the homepage. Paste real Google reviews here — order top-to-bottom is the order shown.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={add}><Plus size={16} /> Add Review</Button>
          <Button onClick={persist} disabled={saving}><Save size={16} /> {saving ? "Saving…" : "Save & Publish"}</Button>
        </div>
      </div>

      {reviews.length === 0 && (
        <div className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">No reviews yet. Click &ldquo;Add Review&rdquo; to create one.</div>
      )}

      <div className="space-y-4">
        {reviews.map((r, i) => (
          <div key={r.id} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-stone-400">Review {i + 1}</span>
              <div className="flex items-center gap-1">
                <Button variant="ghost" onClick={() => move(i, -1)} disabled={i === 0} title="Move up">↑</Button>
                <Button variant="ghost" onClick={() => move(i, 1)} disabled={i === reviews.length - 1} title="Move down">↓</Button>
                <Button variant="ghost" onClick={() => remove(r.id)} title="Remove"><Trash2 size={16} /></Button>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Reviewer name">
                <TextInput value={r.name} placeholder="e.g. Shraddha Timalsena" onChange={(e) => update(r.id, { name: e.target.value })} />
              </Field>
              <Field label="When" hint="e.g. a year ago">
                <TextInput value={r.when} placeholder="a year ago" onChange={(e) => update(r.id, { when: e.target.value })} />
              </Field>
              <Field label="Review text" className="md:col-span-2">
                <TextArea rows={3} value={r.quote} placeholder="Paste the Google review text…" onChange={(e) => update(r.id, { quote: e.target.value })} />
              </Field>
              <Field label="Rating">
                <Select value={r.stars} onChange={(e) => update(r.id, { stars: Number(e.target.value) })}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star{n > 1 ? "s" : ""}</option>)}
                </Select>
              </Field>
              <Field label="Accent colour">
                <Select value={r.color} onChange={(e) => update(r.id, { color: e.target.value })}>
                  {REVIEW_COLORS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </Select>
              </Field>
              <Field label="Visibility">
                <Select value={r.status || "Active"} onChange={(e) => update(r.id, { status: e.target.value })}>
                  {["Active", "Hidden"].map((s) => <option key={s} value={s}>{s}</option>)}
                </Select>
              </Field>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// Built-in default "Our services" list — used to pre-fill the editor the first
// time (before anything is saved to Supabase). Mirrors AboutContent.tsx.
const DEFAULT_SERVICES_ADMIN = [
  { id: "svc-hatha-yoga",             label: "Hatha Yoga Classes",                         href: "/class-schedule" },
  { id: "svc-vinyasa-yoga",           label: "Vinyasa Yoga",                               href: "/class-schedule" },
  { id: "svc-power-yoga",             label: "Power Yoga",                                 href: "/class-schedule" },
  { id: "svc-ashtanga-yoga",          label: "Ashtanga Yoga",                              href: "/class-schedule" },
  { id: "svc-sanatan-yoga",           label: "Sanatan Yoga",                               href: "/class-schedule" },
  { id: "svc-meditation",             label: "Meditation Classes",                         href: "/class-schedule" },
  { id: "svc-200hr-ytt",              label: "200hr Yoga Teacher Training",                href: "/yoga-teacher-training" },
  { id: "svc-300hr-advanced",         label: "300hr Advanced Training",                    href: "/yoga-teacher-training" },
  { id: "svc-500hr-master",           label: "500hr Master Training",                      href: "/yoga-teacher-training" },
  { id: "svc-sound-healing-therapy",  label: "Sound Healing Therapy",                      href: "/sound-healing-therapy" },
  { id: "svc-sound-healing-cert",     label: "Sound Healing Certification (Level I & II)", href: "/sound-healing-therapy" },
  { id: "svc-pranayama",              label: "Pranayama & Breathwork",                     href: "/class-schedule" },
  { id: "svc-yoga-therapy",           label: "Yoga Therapy",                               href: "/services" },
  { id: "svc-virtual-live",           label: "Virtual Live Yoga Classes",                  href: "/services" },
  { id: "svc-private-corporate",      label: "Private & Corporate Yoga",                   href: "/services" },
  { id: "svc-childrens-yoga",         label: "Children's Yoga",                            href: "/services" },
  { id: "svc-senior-yoga",            label: "Senior Citizen Yoga",                        href: "/services" },
  { id: "svc-bootcamp",               label: "49-Day Weight Loss Bootcamp",                href: "/services" },
  { id: "svc-diet",                   label: "Diet & Nutrition Consultation",              href: "/services" },
  { id: "svc-retreats-trekking",      label: "Yoga Retreats & Trekking",                   href: "/services" },
  { id: "svc-reiki",                  label: "Reiki Healing",                              href: "/services" },
];

// Suggested internal links the client can pick from (free text also allowed).
const SERVICE_LINK_OPTIONS = [
  "/class-schedule",
  "/yoga-teacher-training",
  "/sound-healing-therapy",
  "/services",
  "/yoga-for-beginners",
  "/gallery",
  "/contact",
  "/book",
];

function ServicesManager({ toast }) {
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [services, setServices] = useState([]);

  useEffect(() => {
    fetch("/api/admin/services")
      .then((r) => (r.ok ? r.json() : null))
      .then((res) => {
        const list = Array.isArray(res?.data) ? res.data : [];
        setServices(list.length ? list : DEFAULT_SERVICES_ADMIN.map((s) => ({ ...s })));
      })
      .catch(() => setServices(DEFAULT_SERVICES_ADMIN.map((s) => ({ ...s }))))
      .finally(() => setLoaded(true));
  }, []);

  function update(id, patch) {
    setServices((items) => items.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  }
  function remove(id) {
    if (confirm("Remove this service?")) setServices((items) => items.filter((s) => s.id !== id));
  }
  function move(index, dir) {
    setServices((items) => {
      const next = [...items];
      const target = index + dir;
      if (target < 0 || target >= next.length) return items;
      [next[index], next[target]] = [next[target], next[index]];
      return next;
    });
  }
  function add() {
    setServices((items) => [
      ...items,
      { id: `svc-${Date.now()}`, label: "", href: "/services", status: "Active" },
    ]);
  }

  async function persist() {
    setSaving(true);
    const payload = services.map((s, i) => ({ ...s, displayOrder: i }));
    try {
      const res = await fetch("/api/admin/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) { toast("Services saved — live on next page load"); return; }
      toast(data?.error || "Save failed");
    } catch {
      toast("Save failed — server error");
    } finally {
      setSaving(false);
    }
  }

  if (!loaded) {
    return <div className="space-y-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-16 animate-pulse rounded-xl bg-stone-200" />)}</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Our Services</h2>
          <p className="text-sm text-stone-500">The &ldquo;What we offer&rdquo; grid on the About page. Edit each item&rsquo;s text and where it links. Order top-to-bottom is the order shown.</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={add}><Plus size={16} /> Add Service</Button>
          <Button onClick={persist} disabled={saving}><Save size={16} /> {saving ? "Saving…" : "Save & Publish"}</Button>
        </div>
      </div>

      {services.length === 0 && (
        <div className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">No services yet. Click &ldquo;Add Service&rdquo; to create one.</div>
      )}

      <datalist id="service-link-options">
        {SERVICE_LINK_OPTIONS.map((o) => <option key={o} value={o} />)}
      </datalist>

      <div className="space-y-3">
        {services.map((s, i) => (
          <div key={s.id} className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
            <div className="mb-3 flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-stone-400">Service {i + 1}</span>
              <div className="flex items-center gap-1">
                <Button variant="ghost" onClick={() => move(i, -1)} disabled={i === 0} title="Move up">↑</Button>
                <Button variant="ghost" onClick={() => move(i, 1)} disabled={i === services.length - 1} title="Move down">↓</Button>
                <Button variant="ghost" onClick={() => remove(s.id)} title="Remove"><Trash2 size={16} /></Button>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-[1.4fr_1.4fr_0.7fr]">
              <Field label="Service name">
                <TextInput value={s.label} placeholder="e.g. Hatha Yoga Classes" onChange={(e) => update(s.id, { label: e.target.value })} />
              </Field>
              <Field label="Links to" hint="a page on the site, e.g. /class-schedule">
                <TextInput list="service-link-options" value={s.href} placeholder="/services" onChange={(e) => update(s.id, { href: e.target.value })} />
              </Field>
              <Field label="Visibility">
                <Select value={s.status || "Active"} onChange={(e) => update(s.id, { status: e.target.value })}>
                  {["Active", "Hidden"].map((v) => <option key={v} value={v}>{v}</option>)}
                </Select>
              </Field>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SiteLayoutManager({ toast }) {
  const [tab,    setTab]    = useState("nav");
  const [nav,    setNav]    = useState(DEFAULT_NAV);
  const [footer, setFooter] = useState(DEFAULT_FOOTER);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/admin/site-config")
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (data?.nav)    setNav(prev    => ({ ...prev, ...data.nav }));
        if (data?.footer) setFooter(prev => ({ ...prev, ...data.footer }));
      })
      .catch(() => {});
  }, []);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch("/api/admin/site-config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nav, footer }),
      });
      if (res.ok) toast("Site layout saved — visible on next page load");
      else toast("Save failed — check admin password is set");
    } catch {
      toast("Save failed — server error");
    }
    setSaving(false);
  }

  const updateNav    = (key, val) => setNav(prev    => ({ ...prev, [key]: val }));
  const updateFooter = (key, val) => setFooter(prev => ({ ...prev, [key]: val }));

  const saveButton = (
    <Button onClick={save} disabled={saving}>
      <Save size={16} /> {saving ? "Saving…" : "Save & Publish"}
    </Button>
  );

  return (
    <div className="space-y-6">
      <div className="sticky top-0 z-20 -mx-1 flex items-center justify-between gap-3 border-b border-stone-200 bg-white/95 px-1 py-3 backdrop-blur">
        <div>
          <h2 className="text-lg font-semibold text-stone-900">Site Layout</h2>
          <p className="text-sm text-stone-500">Edit the navigation bar and footer. Changes are live after saving.</p>
        </div>
        {saveButton}
      </div>

      <div className="flex gap-2 border-b border-stone-200 pb-0">
        {["nav", "footer"].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={classNames("px-4 py-2 text-sm font-medium border-b-2 -mb-px transition",
              tab === t ? "border-emerald-600 text-emerald-700" : "border-transparent text-stone-500 hover:text-stone-700")}>
            {t === "nav" ? "Navigation Bar" : "Footer"}
          </button>
        ))}
      </div>

      {tab === "nav" && (
        <div className="space-y-6">
          <div className="grid gap-4 rounded-xl border border-stone-200 bg-stone-50 p-5 md:grid-cols-2">
            <Field label="Tagline (under logo)">
              <TextInput value={nav.tagline} onChange={e => updateNav("tagline", e.target.value)} />
            </Field>
            <Field label="YouTube URL">
              <TextInput value={nav.youtubeUrl} onChange={e => updateNav("youtubeUrl", e.target.value)} />
            </Field>
            <Field label="Book Now button label">
              <TextInput value={nav.bookNowLabel} onChange={e => updateNav("bookNowLabel", e.target.value)} />
            </Field>
            <Field label="Book Now button link">
              <TextInput value={nav.bookNowHref} onChange={e => updateNav("bookNowHref", e.target.value)} />
            </Field>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-5 space-y-6">
            <ServiceGroupsEditor value={nav.serviceGroups} onChange={v => updateNav("serviceGroups", v)} />
            <LinkListEditor label="Left Nav Links" value={nav.leftLinks}   onChange={v => updateNav("leftLinks",  v)} />
            <LinkListEditor label="Right Nav Links" value={nav.rightLinks}  onChange={v => updateNav("rightLinks", v)} />
          </div>
        </div>
      )}

      {tab === "footer" && (
        <div className="space-y-6">
          <div className="grid gap-4 rounded-xl border border-stone-200 bg-stone-50 p-5 md:grid-cols-2">
            <Field label="CTA tag (small text above heading)">
              <TextInput value={footer.ctaTagline} onChange={e => updateFooter("ctaTagline", e.target.value)} />
            </Field>
            <Field label="Tagline">
              <TextInput value={footer.tagline} onChange={e => updateFooter("tagline", e.target.value)} />
            </Field>
            <Field label="Tagline emphasis (orange italic)">
              <TextInput value={footer.taglineEm} onChange={e => updateFooter("taglineEm", e.target.value)} />
            </Field>
            <Field label="Badge text (bottom right)">
              <TextInput value={footer.badge} onChange={e => updateFooter("badge", e.target.value)} />
            </Field>
            <Field label="Description" className="md:col-span-2">
              <TextArea value={footer.description} onChange={e => updateFooter("description", e.target.value)} />
            </Field>
          </div>

          <div className="rounded-xl border border-stone-200 bg-stone-50 p-5 space-y-6">
            <LinkListEditor label="Programs Links" value={footer.programs} onChange={v => updateFooter("programs", v)} />
            <LinkListEditor label="Company Links"  value={footer.company}  onChange={v => updateFooter("company",  v)} />
            <ContactListEditor value={footer.contact} onChange={v => updateFooter("contact", v)} />
            <Field label="Google Maps location" hint="Business name + address (e.g. “Yogmandu, Miteri Marg, Mid-Baneshwor, Kathmandu”) — used for the Get Directions link, footer location link, and the contact-page map. You can also paste a full Google Maps link.">
              <TextInput value={footer.mapQuery || ""} onChange={e => updateFooter("mapQuery", e.target.value)} placeholder="Yogmandu, Miteri Marg, Mid-Baneshwor, Kathmandu" />
            </Field>
          </div>

          <div className="grid gap-4 rounded-xl border border-stone-200 bg-stone-50 p-5 md:grid-cols-2">
            <Field label="YouTube URL">
              <TextInput value={footer.youtubeUrl}   onChange={e => updateFooter("youtubeUrl",   e.target.value)} />
            </Field>
            <Field label="Instagram URL">
              <TextInput value={footer.instagramUrl} onChange={e => updateFooter("instagramUrl", e.target.value)} />
            </Field>
            <Field label="Facebook URL">
              <TextInput value={footer.facebookUrl}  onChange={e => updateFooter("facebookUrl",  e.target.value)} />
            </Field>
            <Field label="WhatsApp URL">
              <TextInput value={footer.whatsappUrl}  onChange={e => updateFooter("whatsappUrl",  e.target.value)} />
            </Field>
          </div>
        </div>
      )}
      <div className="flex justify-end border-t border-stone-200 pt-4">
        {saveButton}
      </div>
    </div>
  );
}

export default function AdminPanel() {
  const [auth, setAuth] = useState({ loading: true, passwordConfigured: false, authenticated: false });

  useEffect(() => {
    let cancelled = false;
    fetchJson("/api/admin/auth")
      .then((payload) => {
        if (!cancelled) setAuth({ loading: false, passwordConfigured: payload.passwordConfigured, authenticated: payload.authenticated });
      })
      .catch(() => {
        if (!cancelled) setAuth({ loading: false, passwordConfigured: false, authenticated: false });
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (auth.loading) {
    return <div className="min-h-screen bg-stone-50 p-8"><div className="mx-auto max-w-5xl space-y-4">{Array.from({ length: 5 }, (_, i) => <div key={i} className="h-24 animate-pulse rounded-xl bg-stone-200" />)}</div></div>;
  }

  if (auth.passwordConfigured && !auth.authenticated) {
    return <AdminLogin passwordConfigured={auth.passwordConfigured} onAuthenticated={() => setAuth((current) => ({ ...current, authenticated: true }))} />;
  }

  if (!auth.passwordConfigured) {
    return <AdminWorkspace onLogout={() => setAuth((current) => ({ ...current, authenticated: false }))} />;
  }

  return <AdminWorkspace onLogout={() => setAuth((current) => ({ ...current, authenticated: false }))} />;
}

/* ─────────────────────────────────────────────
   Page Content Manager — edits the copy, photos and pricing cards that used
   to be hardcoded in the page files. Every document here is stored as a
   Supabase override merged over the code default, so pages always render and
   "Reset to original" simply deletes the override.
───────────────────────────────────────────── */

function LinesArea({ value, onChange, rows = 4, placeholder }) {
  const [text, setText] = useState((value || []).join("\n"));
  return (
    <TextArea rows={rows} value={text} placeholder={placeholder}
      onChange={(e) => { setText(e.target.value); onChange(e.target.value.split("\n").map((s) => s.trim()).filter(Boolean)); }} />
  );
}

function ParagraphsArea({ value, onChange, rows = 8 }) {
  const [text, setText] = useState((value || []).join("\n\n"));
  return (
    <TextArea rows={rows} value={text}
      onChange={(e) => { setText(e.target.value); onChange(e.target.value.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean)); }} />
  );
}

function ImageField({ value, onChange, toast }) {
  return (
    <div className="space-y-2">
      {value && <img src={value} alt="" className="h-44 w-auto max-w-full rounded-lg border border-stone-200 object-cover" />}
      <TextInput value={value || ""} placeholder="/images/… or https://…" onChange={(e) => onChange(e.target.value)} />
      <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white hover:bg-emerald-700">
        <Upload size={15} /> Upload new photo
        <input type="file" accept="image/*" className="hidden" onChange={(e) => uploadFile(e, (url) => onChange(url), { onError: toast })} />
      </label>
    </div>
  );
}

// Form for the bespoke sections — the field list comes from the server registry.
// Icon set shared with the website, so the admin preview always matches what
// the page renders and neither list can drift.
const CARD_ICON_PATHS = CARD_ICONS;
const CARD_ICON_CHOICES = CARD_ICON_NAMES;

// One image slot per "eyebrow + heading" section. Leaving a slot empty keeps
// that section exactly as it is today, so nothing appears until a picture is
// actually chosen. Any image size is fine — the site scales it down to fit.
function SectionImageSlotFields({ slots, onChange, toast }) {
  const setSlot = (i, patch) => onChange(slots.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  return (
    <div className="space-y-4">
      <p className="text-sm text-stone-500">Add a picture under any section heading. Leave one blank to show nothing there.</p>
      {slots.map((s, i) => (
        <div key={s.id || i} className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{s.label || s.id}</p>
            {s.image
              ? <Badge className="bg-emerald-100 text-emerald-700">Image set</Badge>
              : <Badge className="bg-stone-100 text-stone-500">Empty</Badge>}
          </div>
          <div className="grid gap-3">
            <Field label="Image"><ImageField value={s.image} onChange={(v) => setSlot(i, { image: v })} toast={toast} /></Field>
            <Field label="Description for search engines & screen readers"><TextInput value={s.alt || ""} placeholder="e.g. Students practising in the Yogmandu studio" onChange={(e) => setSlot(i, { alt: e.target.value })} /></Field>
            {s.image && <div><Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => setSlot(i, { image: "", alt: "" })}><Trash2 size={15} /> Remove image</Button></div>}
          </div>
        </div>
      ))}
    </div>
  );
}

// A card's icon is either one of the built-in line icons or a picture the
// client uploads. The stored value is the icon name in the first case and the
// image URL in the second — isCardIconImage decides which editor to show.
const isCardIconImage = (v) => Boolean(v) && (v.startsWith("/") || v.startsWith("http") || v.startsWith("data:"));

function CardIconField({ value, onChange, toast }) {
  const [mode, setMode] = useState(isCardIconImage(value) ? "image" : "icon");

  const choose = (next) => {
    setMode(next);
    // Swap the stored value so the card never keeps an image URL while the
    // icon picker is showing (or vice versa).
    if (next === "icon" && isCardIconImage(value)) onChange(CARD_ICON_CHOICES[0]);
    if (next === "image" && !isCardIconImage(value)) onChange("");
  };

  return (
    <Field label="Icon" hint="shown at the top of the card">
      <div className="space-y-2">
        <div className="flex gap-2">
          <Button variant={mode === "icon" ? "primary" : "secondary"} onClick={() => choose("icon")}>Built-in icon</Button>
          <Button variant={mode === "image" ? "primary" : "secondary"} onClick={() => choose("image")}><Upload size={15} /> Own image</Button>
        </div>
        {mode === "icon" ? (
          <div className="flex items-center gap-3">
            <Select value={value || ""} onChange={(e) => onChange(e.target.value)}>
              {!CARD_ICON_CHOICES.includes(value) && <option value={value || ""}>{value || "(none)"}</option>}
              {CARD_ICON_CHOICES.map((n) => <option key={n} value={n}>{n}</option>)}
            </Select>
            <AdminCardIconPreview name={value} />
          </div>
        ) : (
          <>
            <ImageField value={value} onChange={onChange} toast={toast} />
            <p className="text-xs text-stone-400">A square picture works best — it is shown at about 32&nbsp;pixels, so a simple logo or symbol reads better than a photo.</p>
          </>
        )}
      </div>
    </Field>
  );
}

// Small live preview of the chosen built-in icon, drawn from the same paths the
// website uses so the admin and the page can't drift apart.
function AdminCardIconPreview({ name }) {
  const path = CARD_ICON_PATHS[name];
  if (!path) return <span className="text-xs text-stone-400">no preview</span>;
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6B2D8B" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="flex-shrink-0">
      <path d={path} />
    </svg>
  );
}

// Editor for the homepage quick-link cards: icon, wording, link and colours.
function QuickLinkCardFields({ cards, onChange, toast }) {
  const setCard = (i, patch) => onChange(cards.map((c, j) => (j === i ? { ...c, ...patch } : c)));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= cards.length) return;
    const next = [...cards];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-4">
      {cards.map((c, i) => (
        <div key={i} className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{c.title || `Card ${i + 1}`}</p>
            <div className="flex gap-1">
              <Button variant="ghost" onClick={() => move(i, -1)} disabled={i === 0}><ChevronUp size={15} /></Button>
              <Button variant="ghost" onClick={() => move(i, 1)} disabled={i === cards.length - 1}><ChevronDown size={15} /></Button>
              <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => { if (window.confirm(`Remove the "${c.title || "untitled"}" card?`)) onChange(cards.filter((_, j) => j !== i)); }}><Trash2 size={15} /></Button>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <CardIconField value={c.icon} onChange={(icon) => setCard(i, { icon })} toast={toast} />
            <Field label="Title"><TextInput value={c.title || ""} onChange={(e) => setCard(i, { title: e.target.value })} /></Field>
            <Field label="Button text"><TextInput value={c.cta || ""} onChange={(e) => setCard(i, { cta: e.target.value })} /></Field>
            <Field label="Link" hint="e.g. /class-schedule"><TextInput value={c.href || ""} onChange={(e) => setCard(i, { href: e.target.value })} /></Field>
            <Field label="Accent colour" hint="hex, e.g. #6B2D8B">
              <div className="flex items-center gap-2">
                <span className="inline-block h-6 w-6 flex-shrink-0 rounded-full border border-stone-300" style={{ background: c.accent || "#6B2D8B" }} />
                <TextInput value={c.accent || ""} onChange={(e) => setCard(i, { accent: e.target.value })} />
              </div>
            </Field>
            <Field label="Link-text colour" hint="darker shade, for readability">
              <div className="flex items-center gap-2">
                <span className="inline-block h-6 w-6 flex-shrink-0 rounded-full border border-stone-300" style={{ background: c.textAccent || "#6B2D8B" }} />
                <TextInput value={c.textAccent || ""} onChange={(e) => setCard(i, { textAccent: e.target.value })} />
              </div>
            </Field>
          </div>
          <div className="mt-3"><Field label="Description"><TextArea rows={3} value={c.desc || ""} onChange={(e) => setCard(i, { desc: e.target.value })} /></Field></div>
        </div>
      ))}
      <Button variant="secondary" onClick={() => onChange([...cards, { href: "/", accent: "#6B2D8B", textAccent: "#6B2D8B", icon: "sparkle", title: "", desc: "", cta: "Learn more" }])}><Plus size={15} /> Add card</Button>
    </div>
  );
}

const EMPTY_LOCATION = {
  id: "", name: "", area: "", status: "Opening soon", kind: "Franchise branch", address: "", city: "Kathmandu",
  phone: "", opening: "", classTimes: [], description: "", mapQuery: "", website: "", websiteLabel: "", image: "", imageAlt: "",
};

function LocationFields({ locations, onChange, toast }) {
  const setLoc = (i, patch) => onChange(locations.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= locations.length) return;
    const next = [...locations];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const text = (i, l, key, label, hint) => (
    <Field label={label} hint={hint}><TextInput value={l[key] || ""} onChange={(e) => setLoc(i, { [key]: e.target.value })} /></Field>
  );
  return (
    <div className="space-y-4">
      {locations.map((l, i) => (
        <div key={i} className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{l.name || `Location ${i + 1}`}</p>
            <div className="flex gap-1">
              <Button variant="ghost" onClick={() => move(i, -1)} disabled={i === 0}><ChevronUp size={15} /></Button>
              <Button variant="ghost" onClick={() => move(i, 1)} disabled={i === locations.length - 1}><ChevronDown size={15} /></Button>
              <Button variant="ghost" className="text-red-600 hover:bg-red-50" onClick={() => { if (window.confirm(`Remove "${l.name || "this location"}"?`)) onChange(locations.filter((_, j) => j !== i)); }}><Trash2 size={15} /></Button>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {text(i, l, "name", "Name", "e.g. Yogmandu Yoga, Bansbari")}
            {text(i, l, "area", "Area", "e.g. Bansbari")}
            {text(i, l, "status", "Badge", "e.g. Opening soon, Booking open, Now open")}
            {text(i, l, "kind", "Type", "e.g. Franchise branch")}
            {text(i, l, "address", "Address")}
            {text(i, l, "city", "City")}
            {text(i, l, "phone", "Phone / WhatsApp", "with country code, e.g. +977-9714663693")}
            {text(i, l, "opening", "Opening / hours line", "e.g. Classes from 15 December")}
            {text(i, l, "mapQuery", "Google Maps search", "a landmark or the exact place name")}
            {text(i, l, "id", "Short id", "lowercase, used in the page link, e.g. bansbari")}
            {text(i, l, "website", "Branch website", "full link, e.g. https://tapoyard.com/")}
            {text(i, l, "websiteLabel", "Website name", "e.g. Tapoyard")}
          </div>
          <div className="mt-3 grid gap-3">
            <Field label="Class times (one per line)"><LinesArea key={`${i}:${l.id}`} value={l.classTimes} onChange={(v) => setLoc(i, { classTimes: v })} rows={3} /></Field>
            <Field label="Description (optional)"><TextArea rows={3} value={l.description || ""} onChange={(e) => setLoc(i, { description: e.target.value })} /></Field>
            <Field label="Photo (optional)"><ImageField value={l.image} onChange={(v) => setLoc(i, { image: v })} toast={toast} /></Field>
            {text(i, l, "imageAlt", "Photo description (SEO)")}
          </div>
        </div>
      ))}
      <Button variant="secondary" onClick={() => onChange([...locations, { ...EMPTY_LOCATION }])}><Plus size={15} /> Add location</Button>
    </div>
  );
}

function SectionFields({ fields, draft, setDraft, toast }) {
  const set = (name, value) => setDraft({ ...draft, [name]: value });
  return (
    <div className="grid gap-4">
      {fields.map((f) => {
        if (f.type === "locations") return <LocationFields key={f.name} locations={draft[f.name] || []} onChange={(v) => set(f.name, v)} toast={toast} />;
        if (f.type === "cards") return <QuickLinkCardFields key={f.name} cards={draft[f.name] || []} onChange={(v) => set(f.name, v)} toast={toast} />;
        if (f.type === "slots") return <SectionImageSlotFields key={f.name} slots={draft[f.name] || []} onChange={(v) => set(f.name, v)} toast={toast} />;
        if (f.type === "textarea") return <Field key={f.name} label={f.label}><TextArea rows={4} value={draft[f.name] || ""} onChange={(e) => set(f.name, e.target.value)} /></Field>;
        if (f.type === "image") return <Field key={f.name} label={f.label}><ImageField value={draft[f.name]} onChange={(v) => set(f.name, v)} toast={toast} /></Field>;
        if (f.type === "lines") return <Field key={f.name} label={f.label}><LinesArea value={draft[f.name]} onChange={(v) => set(f.name, v)} /></Field>;
        if (f.type === "pairs") {
          const rows = draft[f.name] || [];
          const setRow = (i, patch) => set(f.name, rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
          return (
            <Field key={f.name} label={f.label}>
              <div className="space-y-2">
                {rows.map((r, i) => (
                  <div key={i} className="flex gap-2">
                    <TextInput value={r.when} placeholder="Week 1 cancellation" onChange={(e) => setRow(i, { when: e.target.value })} />
                    <TextInput value={r.refund} placeholder="50% refund" onChange={(e) => setRow(i, { refund: e.target.value })} />
                    <Button variant="ghost" onClick={() => set(f.name, rows.filter((_, j) => j !== i))}><Trash2 size={15} /></Button>
                  </div>
                ))}
                <Button variant="secondary" onClick={() => set(f.name, [...rows, { when: "", refund: "" }])}><Plus size={15} /> Add row</Button>
              </div>
            </Field>
          );
        }
        if (f.type === "photos") {
          const photos = draft[f.name] || [];
          const setPhoto = (i, patch) => set(f.name, photos.map((p, j) => (j === i ? { ...p, ...patch } : p)));
          return (
            <Field key={f.name} label={f.label}>
              <div className="space-y-4">
                {photos.map((p, i) => (
                  <div key={i} className="rounded-xl border border-stone-200 bg-white p-3">
                    <ImageField value={p.src} onChange={(v) => setPhoto(i, { src: v })} toast={toast} />
                    <div className="mt-2"><TextInput value={p.alt || ""} placeholder="Describe the photo (alt text for SEO)" onChange={(e) => setPhoto(i, { alt: e.target.value })} /></div>
                    <Button variant="ghost" className="mt-2" onClick={() => set(f.name, photos.filter((_, j) => j !== i))}><Trash2 size={15} /> Remove photo</Button>
                  </div>
                ))}
                <Button variant="secondary" onClick={() => set(f.name, [...photos, { src: "", alt: "" }])}><Plus size={15} /> Add photo</Button>
              </div>
            </Field>
          );
        }
        return <Field key={f.name} label={f.label}><TextInput value={draft[f.name] || ""} onChange={(e) => set(f.name, e.target.value)} /></Field>;
      })}
    </div>
  );
}

// Form for one service page (hero → overview → lists → steps → price → FAQs).
function ServiceFields({ draft, setDraft }) {
  const set = (name, value) => setDraft({ ...draft, [name]: value });
  const steps = draft.steps || [];
  const faqs = draft.faqs || [];
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Eyebrow (small caps over the title)"><TextInput value={draft.eyebrow || ""} onChange={(e) => set("eyebrow", e.target.value)} /></Field>
        <Field label="Meta line (under the lead)"><TextInput value={draft.heroMeta || ""} onChange={(e) => set("heroMeta", e.target.value)} /></Field>
        <Field label="Page title"><TextInput value={draft.heroTitleA || ""} onChange={(e) => set("heroTitleA", e.target.value)} /></Field>
        <Field label="Page title — accented tail"><TextInput value={draft.heroTitleEm || ""} onChange={(e) => set("heroTitleEm", e.target.value)} /></Field>
      </div>
      <Field label="Lead paragraph"><TextArea rows={3} value={draft.heroLead || ""} onChange={(e) => set("heroLead", e.target.value)} /></Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Book button label"><TextInput value={draft.bookLabel || ""} onChange={(e) => set("bookLabel", e.target.value)} /></Field>
        <Field label="Overview heading"><TextInput value={draft.overviewHeading || ""} onChange={(e) => set("overviewHeading", e.target.value)} /></Field>
      </div>
      <Field label="Overview paragraphs" hint="separate paragraphs with a blank line">
        <ParagraphsArea value={draft.overviewBody} onChange={(v) => set("overviewBody", v)} />
      </Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Who it's for (one per line)"><LinesArea value={draft.forYou} onChange={(v) => set("forYou", v)} /></Field>
        <Field label="What's included (one per line)"><LinesArea value={draft.included} onChange={(v) => set("included", v)} /></Field>
      </div>
      <Field label="How it works — 3 steps">
        <div className="space-y-3">
          {steps.map((s, i) => (
            <div key={i} className="rounded-xl border border-stone-200 bg-white p-3">
              <TextInput value={s.t} placeholder={`Step ${i + 1} title`} onChange={(e) => set("steps", steps.map((x, j) => (j === i ? { ...x, t: e.target.value } : x)))} />
              <div className="mt-2"><TextArea rows={2} value={s.b} placeholder="Step text" onChange={(e) => set("steps", steps.map((x, j) => (j === i ? { ...x, b: e.target.value } : x)))} /></div>
            </div>
          ))}
        </div>
      </Field>
      <div className="grid gap-4 md:grid-cols-2">
        <Field label="Price" hint="e.g. NPR 35,000 / USD 350 — leave blank to hide"><TextInput value={draft.price || ""} onChange={(e) => set("price", e.target.value)} /></Field>
        <Field label="Price note"><TextInput value={draft.priceNote || ""} onChange={(e) => set("priceNote", e.target.value)} /></Field>
      </div>
      <Field label="FAQs">
        <div className="space-y-3">
          {faqs.map((f, i) => (
            <div key={i} className="rounded-xl border border-stone-200 bg-white p-3">
              <TextInput value={f.q} placeholder="Question" onChange={(e) => set("faqs", faqs.map((x, j) => (j === i ? { ...x, q: e.target.value } : x)))} />
              <div className="mt-2"><TextArea rows={3} value={f.a} placeholder="Answer" onChange={(e) => set("faqs", faqs.map((x, j) => (j === i ? { ...x, a: e.target.value } : x)))} /></div>
              <Button variant="ghost" className="mt-2" onClick={() => set("faqs", faqs.filter((_, j) => j !== i))}><Trash2 size={15} /> Remove</Button>
            </div>
          ))}
          <Button variant="secondary" onClick={() => set("faqs", [...faqs, { q: "", a: "" }])}><Plus size={15} /> Add FAQ</Button>
        </div>
      </Field>
    </div>
  );
}

// Form for a list of pricing/hub cards (Tier objects).
/**
 * The 3D cards used on every hub and pricing page. Cards can be added, removed
 * and reordered here — a new card starts blank with "On request" as its price,
 * because an invented figure on a live page is worse than no figure at all.
 */
function TierListFields({ tiers, onChange }) {
  const setTier = (i, patch) => onChange(tiers.map((t, j) => (j === i ? { ...t, ...patch } : t)));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= tiers.length) return;
    const next = [...tiers];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const remove = (i) => {
    const t = tiers[i];
    if (!window.confirm(`Remove the "${t.title || "untitled"}" card from this page?`)) return;
    onChange(tiers.filter((_, j) => j !== i));
  };
  const add = () => {
    // Copy the accent of the last card so a new one doesn't arrive colourless.
    const color = tiers[tiers.length - 1]?.color || "#6B2D8B";
    onChange([...tiers, {
      id: uid("card"), badge: "", badgeColor: color, category: "", title: "", icon: "🌿",
      price: "On request", priceSub: "Price confirmed on enquiry", priceNote: "Studio in Kathmandu",
      color, features: [], ctaLabel: "Enquire & book", ctaHref: "/book?service=sound",
      cardHref: "/book?service=sound", featured: false,
    }]);
  };

  return (
    <div className="space-y-4">
      {tiers.map((t, i) => (
        <div key={t.id || i} className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{t.title || `Card ${i + 1}`}</p>
            <div className="flex gap-1">
              <Button variant="ghost" onClick={() => move(i, -1)} disabled={i === 0}>↑</Button>
              <Button variant="ghost" onClick={() => move(i, 1)} disabled={i === tiers.length - 1}>↓</Button>
              <Button variant="ghost" onClick={() => remove(i)}><Trash2 size={15} /></Button>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Title"><TextInput value={t.title} onChange={(e) => setTier(i, { title: e.target.value })} /></Field>
            <Field label="Category line"><TextInput value={t.category} onChange={(e) => setTier(i, { category: e.target.value })} /></Field>
            <Field label="Badge" hint="leave blank for no badge"><TextInput value={t.badge || ""} onChange={(e) => setTier(i, { badge: e.target.value })} /></Field>
            <Field label="Icon (emoji)"><TextInput value={t.icon || ""} onChange={(e) => setTier(i, { icon: e.target.value })} /></Field>
            <Field label="Price" hint="write On request if unconfirmed"><TextInput value={t.price} onChange={(e) => setTier(i, { price: e.target.value })} /></Field>
            <Field label="Price subtitle"><TextInput value={t.priceSub || ""} onChange={(e) => setTier(i, { priceSub: e.target.value })} /></Field>
            <Field label="Price note"><TextInput value={t.priceNote || ""} onChange={(e) => setTier(i, { priceNote: e.target.value })} /></Field>
            <Field label="Accent colour" hint="hex, e.g. #6B2D8B">
              <div className="flex items-center gap-2">
                <span className="inline-block h-6 w-6 flex-shrink-0 rounded-full border border-stone-300" style={{ background: t.color || "#6B2D8B" }} />
                <TextInput value={t.color || ""} onChange={(e) => setTier(i, { color: e.target.value, badgeColor: e.target.value })} />
              </div>
            </Field>
            <Field label="Button label"><TextInput value={t.ctaLabel || ""} onChange={(e) => setTier(i, { ctaLabel: e.target.value })} /></Field>
            <Field label="Button link"><TextInput value={t.ctaHref || ""} onChange={(e) => setTier(i, { ctaHref: e.target.value, cardHref: e.target.value })} /></Field>
          </div>
          <div className="mt-3"><Field label="Feature list (one per line)"><LinesArea value={t.features} onChange={(v) => setTier(i, { features: v })} /></Field></div>
          <div className="mt-3"><Toggle label="Highlight this card (lifted, with a glowing ring)" checked={Boolean(t.featured)} onChange={(v) => setTier(i, { featured: v })} /></div>
        </div>
      ))}
      <Button variant="secondary" onClick={add}><Plus size={15} /> Add card</Button>
    </div>
  );
}

// Form for a page's curriculum module cards (title + optional icon + topic list).
function CurriculumFields({ modules, onChange }) {
  const setModule = (i, patch) => onChange(modules.map((m, j) => (j === i ? { ...m, ...patch } : m)));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= modules.length) return;
    const next = [...modules];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-4">
      {modules.map((m, i) => (
        <div key={i} className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">{m.title || `Module ${i + 1}`}</p>
            <div className="flex gap-1">
              <Button variant="ghost" onClick={() => move(i, -1)} disabled={i === 0}>↑</Button>
              <Button variant="ghost" onClick={() => move(i, 1)} disabled={i === modules.length - 1}>↓</Button>
              <Button variant="ghost" onClick={() => { if (window.confirm(`Remove the "${m.title || "untitled"}" module?`)) onChange(modules.filter((_, j) => j !== i)); }}><Trash2 size={15} /></Button>
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            <Field label="Module title"><TextInput value={m.title || ""} onChange={(e) => setModule(i, { title: e.target.value })} /></Field>
            <Field label="Icon (emoji)" hint="only shown on 300/500-hour pages"><TextInput value={m.icon || ""} onChange={(e) => setModule(i, { icon: e.target.value })} /></Field>
            <Field label="Accent colour" hint="hex, e.g. #6B2D8B">
              <div className="flex items-center gap-2">
                <span className="inline-block h-6 w-6 flex-shrink-0 rounded-full border border-stone-300" style={{ background: m.color || "#6B2D8B" }} />
                <TextInput value={m.color || ""} onChange={(e) => setModule(i, { color: e.target.value })} />
              </div>
            </Field>
          </div>
          <div className="mt-3"><Field label="Topics (one per line)"><LinesArea value={m.items} onChange={(v) => setModule(i, { items: v })} /></Field></div>
        </div>
      ))}
      <Button variant="secondary" onClick={() => onChange([...modules, { title: "", color: "#6B2D8B", items: [] }])}><Plus size={15} /> Add module</Button>
    </div>
  );
}

function ContentDocEditor({ doc, toast, onSaved, onReset, onClose }) {
  const [draft, setDraft] = useState(doc.data);
  const [busy, setBusy] = useState(false);

  const save = async () => {
    setBusy(true);
    try {
      await fetchJson("/api/admin/page-content", { method: "PUT", body: JSON.stringify({ key: doc.key, data: draft }) });
      toast("Saved — live on the site within a minute");
      onSaved(doc.key, draft);
      onClose();
    } catch (error) {
      toast(error.message || "Save failed");
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    if (!window.confirm("Reset this content to the original version? Your saved edits will be removed.")) return;
    setBusy(true);
    try {
      await fetchJson("/api/admin/page-content", { method: "DELETE", body: JSON.stringify({ key: doc.key }) });
      toast("Reset to original");
      onReset();
      onClose();
    } catch (error) {
      toast(error.message || "Reset failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={doc.label} onClose={onClose} wide>
      <div className="max-h-[70vh] space-y-4 overflow-y-auto p-5">
        <p className="text-sm text-stone-500">Shown on <span className="font-medium text-stone-700">{doc.page}</span></p>
        {doc.kind === "section" && <SectionFields fields={doc.fields || []} draft={draft} setDraft={setDraft} toast={toast} />}
        {doc.kind === "service" && <ServiceFields draft={draft} setDraft={setDraft} />}
        {doc.kind === "tiers" && <TierListFields tiers={draft.tiers || []} onChange={(tiers) => setDraft({ ...draft, tiers })} />}
        {doc.kind === "curriculum" && <CurriculumFields modules={draft.modules || []} onChange={(modules) => setDraft({ ...draft, modules })} />}
        {doc.kind === "hub" && (
          <div className="grid gap-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Field label="Eyebrow"><TextInput value={draft.eyebrow || ""} onChange={(e) => setDraft({ ...draft, eyebrow: e.target.value })} /></Field>
              <Field label="Subtitle"><TextInput value={draft.subtitle || ""} onChange={(e) => setDraft({ ...draft, subtitle: e.target.value })} /></Field>
              <Field label="Heading"><TextInput value={draft.title || ""} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></Field>
              <Field label="Heading — accented tail"><TextInput value={draft.titleEm || ""} onChange={(e) => setDraft({ ...draft, titleEm: e.target.value })} /></Field>
            </div>
            <Field label="Cards"><TierListFields tiers={draft.tiers || []} onChange={(tiers) => setDraft({ ...draft, tiers })} /></Field>
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-2 border-t border-stone-200 bg-white p-4">
        <div>{doc.overridden && <Button variant="danger" onClick={reset} disabled={busy}><RefreshCw size={15} /> Reset to original</Button>}</div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
          <Button onClick={save} disabled={busy}><Save size={16} /> {busy ? "Saving…" : "Save & Publish"}</Button>
        </div>
      </div>
    </Modal>
  );
}

// ── Events ────────────────────────────────────────────────────────────────────
// Dated occurrences (workshops, hikes, multi-week bootcamps), distinct from the
// permanent service pages. Uses per-row POST/DELETE rather than a full-replace
// PUT, so one stale tab cannot wipe rows it never loaded.

const EVENT_STATUSES = ["Draft", "Published", "Cancelled"];
const BOOKING_MODES = [
  ["website",  "Book on the website"],
  ["whatsapp", "Book via WhatsApp"],
  ["none",     "No booking button"],
];

function blankEvent() {
  const today = new Date().toISOString().slice(0, 10);
  return {
    id: uid("event"), slug: "", title: "", summary: "", body: "",
    status: "Draft", startDate: today, endDate: "", startTime: "", endTime: "",
    locationName: "", locationAddress: "", priceNpr: "", priceUsd: "", spots: "",
    featuredImage: "", gallery: [], bookingMode: "website", statusNote: "", relatedService: "",
  };
}

/** Today in Kathmandu — "past" must mean past *there*, not in the browser's zone. */
function todayInNepal() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kathmandu", year: "numeric", month: "2-digit", day: "2-digit",
  }).format(new Date());
}

function EventEditor({ draft: initial, onSave, onClose, onDelete, toast }) {
  const [draft, setDraft] = useState(initial);
  const [saving, setSaving] = useState(false);
  const set = (key, value) => setDraft((d) => ({ ...d, [key]: value }));

  const bodyRef = useRef(null);
  const selRef  = useRef(null);
  const rememberSel = () => {
    const el = bodyRef.current;
    if (el) selRef.current = { start: el.selectionStart, end: el.selectionEnd };
  };

  const wrap = (before, after = before) => {
    const el = bodyRef.current;
    const next = applyMarkdown(el, draft.body, before, after, selRef.current);
    if (!next) {
      if (el) el.focus();
      toast("Click in the description first, then choose a format");
      return;
    }
    selRef.current = { start: next.from, end: next.to };
    setDraft((d) => ({ ...d, body: next.body }));
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      el.setSelectionRange(next.from, next.to);
    });
  };
  const insertAtEnd = (snippet) => {
    setDraft((d) => ({ ...d, body: `${d.body}${d.body ? "\n\n" : ""}${snippet}` }));
  };

  const save = async () => {
    if (!draft.title.trim()) return toast("Give the event a title");
    if (!draft.slug.trim()) return toast("Give the event a URL slug");
    if (!draft.startDate) return toast("Give the event a start date");
    if (draft.endDate && draft.endDate < draft.startDate) return toast("End date cannot be before the start date");
    setSaving(true);
    try {
      await onSave(draft);
      onClose();
    } catch (err) {
      toast(err.message || "Could not save the event");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={draft.title || "Event"} onClose={onClose} wide>
      <div className="mb-4 flex flex-wrap items-center justify-end gap-2">
        {onDelete && (
          <Button variant="danger" onClick={() => { if (confirm("Delete this event?")) { onDelete(draft); onClose(); } }}>
            <Trash2 size={16} /> Delete
          </Button>
        )}
        <Button onClick={save} disabled={saving}><Save size={16} /> {saving ? "Saving…" : "Save"}</Button>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Field label="Title" hint={`${draft.title.length} chars`}>
            <TextInput value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value, slug: draft.slug || slugify(e.target.value) })} />
          </Field>
          <Field label="URL slug" hint={`/events/${draft.slug || "…"}`}>
            <TextInput value={draft.slug} onChange={(e) => set("slug", slugify(e.target.value))} />
          </Field>
          <Field label="Short summary" hint={`${(draft.summary || "").length} chars — used on cards and in Google results`}>
            <TextArea rows={2} value={draft.summary} onChange={(e) => set("summary", e.target.value)} />
          </Field>

          <div className="rounded-xl border border-stone-200 bg-white p-3">
            <div className="mb-3 flex flex-wrap gap-2">
              {[["B", "**", "**"], ["I", "_", "_"], ["U", "<u>", "</u>"], ["S", "~~", "~~"],
                ["H1", "# ", ""], ["H2", "## ", ""], ["H3", "### ", ""], ["H4", "#### ", ""],
                ["•", "- ", ""], ["1.", "1. ", ""], ["Quote", "> ", ""], ["Code", "`", "`"],
                ["Block", "```\n", "\n```"], ["HR", "\n---\n", ""]]
                .map(([label, before, after]) => (
                  <Button key={label} variant="secondary" onClick={() => wrap(before, after)}>{label}</Button>
                ))}
              <Button variant="secondary" onClick={() => wrap("[link text](", ")")}>Link</Button>
              <Button variant="secondary" onClick={() => {
                const url = window.prompt("Image URL");
                if (url) insertAtEnd(`![](${url})`);
              }}>Image URL</Button>
            </div>
            <p className="mb-2 text-xs text-stone-500">
              Same formatting as blog posts. Use Preview on the live page to check sizing — this box shows the raw text.
            </p>
            <TextArea ref={bodyRef} rows={14} value={draft.body} onChange={(e) => set("body", e.target.value)} onSelect={rememberSel} onKeyUp={rememberSel} onClick={rememberSel} onFocus={rememberSel} />
          </div>
        </div>

        <aside className="space-y-4">
          <Field label="Status">
            <Select value={draft.status} onChange={(e) => set("status", e.target.value)}>
              {EVENT_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </Select>
          </Field>
          {(draft.status === "Cancelled" || draft.statusNote) && (
            <Field label="Note shown on the page" hint="e.g. why it was cancelled, or the new date">
              <TextArea rows={2} value={draft.statusNote} onChange={(e) => set("statusNote", e.target.value)} />
            </Field>
          )}

          <div className="grid grid-cols-2 gap-3">
            <Field label="Start date"><TextInput type="date" value={draft.startDate} onChange={(e) => set("startDate", e.target.value)} /></Field>
            <Field label="End date" hint="optional"><TextInput type="date" value={draft.endDate} onChange={(e) => set("endDate", e.target.value)} /></Field>
            <Field label="Start time" hint="Nepal time"><TextInput type="time" value={draft.startTime} onChange={(e) => set("startTime", e.target.value)} /></Field>
            <Field label="End time" hint="optional"><TextInput type="time" value={draft.endTime} onChange={(e) => set("endTime", e.target.value)} /></Field>
          </div>

          <Field label="Location name" hint="Leave blank for the studio">
            <TextInput value={draft.locationName} placeholder="Yogmandu" onChange={(e) => set("locationName", e.target.value)} />
          </Field>
          <Field label="Location address" hint="Leave blank for the studio">
            <TextInput value={draft.locationAddress} placeholder="Miteri Marg, Mid-Baneshwor-31" onChange={(e) => set("locationAddress", e.target.value)} />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Price NPR" hint="blank = free"><TextInput value={draft.priceNpr} placeholder="2,500" onChange={(e) => set("priceNpr", e.target.value)} /></Field>
            <Field label="Price USD" hint="blank = free"><TextInput value={draft.priceUsd} placeholder="25" onChange={(e) => set("priceUsd", e.target.value)} /></Field>
          </div>
          <Field label="Places" hint="free text, e.g. Limited to 20">
            <TextInput value={draft.spots} onChange={(e) => set("spots", e.target.value)} />
          </Field>

          <Field label="Booking">
            <Select value={draft.bookingMode} onChange={(e) => set("bookingMode", e.target.value)}>
              {BOOKING_MODES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </Select>
          </Field>
          <Field label="Related service page" hint="optional, e.g. /yoga-retreat-nepal/weight-loss-bootcamp">
            <TextInput value={draft.relatedService} onChange={(e) => set("relatedService", e.target.value)} />
          </Field>

          <Field label="Featured image" hint="landscape ~1200×630 for share previews">
            <TextInput value={draft.featuredImage} onChange={(e) => set("featuredImage", e.target.value)} />
          </Field>
          {draft.featuredImage && <img src={draft.featuredImage} alt="" className="h-40 w-full rounded-xl object-cover" />}

          <Field label="Photo gallery" hint="shown under the description — good for photos after the event">
            <GalleryEditor items={draft.gallery || []} onChange={(gallery) => set("gallery", gallery)} />
          </Field>
        </aside>
      </div>
    </Modal>
  );
}

function EventsManager({ toast }) {
  const [events, setEvents] = useState(null);
  const [error, setError] = useState("");
  const [needsMigration, setNeedsMigration] = useState(false);
  const [tab, setTab] = useState("Upcoming");
  const [editing, setEditing] = useState(null);

  const load = () => {
    setError("");
    fetchJson("/api/admin/events")
      .then((res) => { setEvents(res.data || []); setNeedsMigration(Boolean(res.needsMigration)); })
      .catch((err) => { setEvents([]); setError(err.message || "Could not load events"); });
  };
  useEffect(load, []);

  const save = async (event) => {
    const res = await fetchJson("/api/admin/events", { method: "POST", body: JSON.stringify(event) });
    setEvents((list) => {
      const rest = (list || []).filter((e) => e.id !== event.id);
      return [event, ...rest];
    });
    toast("Event saved — live within a few minutes");
    return res;
  };

  const remove = (event) => {
    fetchJson(`/api/admin/events?id=${encodeURIComponent(event.id)}`, { method: "DELETE" })
      .then(() => { setEvents((list) => (list || []).filter((e) => e.id !== event.id)); toast("Event deleted"); })
      .catch((err) => toast(err.message || "Could not delete"));
  };

  if (events === null) return <p className="text-sm text-stone-500">Loading events…</p>;

  const today = todayInNepal();
  const isPast = (e) => (e.endDate || e.startDate) < today;
  const upcoming = events.filter((e) => !isPast(e)).sort((a, b) => a.startDate.localeCompare(b.startDate));
  const past = events.filter(isPast).sort((a, b) => (b.endDate || b.startDate).localeCompare(a.endDate || a.startDate));
  const shown = tab === "Upcoming" ? upcoming : past;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {["Upcoming", "Past"].map((t) => (
            <Button key={t} variant={tab === t ? "primary" : "secondary"} onClick={() => setTab(t)}>
              {t} ({t === "Upcoming" ? upcoming.length : past.length})
            </Button>
          ))}
        </div>
        <Button onClick={() => setEditing(blankEvent())}><Plus size={16} /> New event</Button>
      </div>

      {needsMigration && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          The <code>yogmandu_events</code> table does not exist yet. Run
          <code className="mx-1 rounded bg-amber-100 px-1">supabase/migrations/014_events.sql</code>
          in the Supabase SQL editor, then reload this page. Events cannot be saved until then.
        </div>
      )}
      {error && <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">{error}</div>}

      {shown.length === 0 ? (
        <EmptyState icon={CalendarDays} title={`No ${tab.toLowerCase()} events`}
          text={tab === "Upcoming" ? "Add an event and it appears on /events once published." : "Past events are archived here automatically."} />
      ) : (
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white">
          {shown.map((event) => (
            <button key={event.id} onClick={() => setEditing(event)}
              className="flex w-full items-center gap-4 border-b border-stone-100 p-4 text-left last:border-0 hover:bg-stone-50">
              {event.featuredImage
                ? <img src={event.featuredImage} alt="" className="h-12 w-16 rounded object-cover" />
                : <div className="h-12 w-16 rounded bg-stone-100" />}
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-stone-900">{event.title || "(untitled)"}</p>
                <p className="truncate text-xs text-stone-500">
                  {event.startDate}{event.endDate ? ` → ${event.endDate}` : ""} · /events/{event.slug}
                </p>
              </div>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                event.status === "Published" ? "bg-green-100 text-green-800"
                : event.status === "Cancelled" ? "bg-red-100 text-red-800"
                : "bg-stone-100 text-stone-600"}`}>
                {event.status}
              </span>
            </button>
          ))}
        </div>
      )}

      {editing && (
        <EventEditor draft={editing} onSave={save} onClose={() => setEditing(null)} toast={toast}
          onDelete={events.some((e) => e.id === editing.id) ? remove : null} />
      )}
    </div>
  );
}

const PAGE_CONTENT_TABS = [
  { id: "Sections", match: (d) => d.kind === "section", blurb: "Photo sections, disclaimers and notices that appear on specific pages." },
  { id: "Service Pages", match: (d) => d.kind === "service", blurb: "The full copy of every individual service page — titles, overview, lists, price and FAQs." },
  { id: "Cards & Pricing", match: (d) => d.kind === "tiers" || d.kind === "hub", blurb: "The 3D program/pricing cards on the Teacher Training pages and every hub page." },
  { id: "Curriculum", match: (d) => d.kind === "curriculum", blurb: "The curriculum module cards on every Teacher Training page — add, reorder or edit modules and their topics." },
];

function PageContentManager({ toast }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("Sections");
  const [editingKey, setEditingKey] = useState(null);

  const load = () => {
    setError("");
    fetchJson("/api/admin/page-content")
      .then((res) => setItems(res.items || []))
      .catch((err) => { setItems([]); setError(err.message || "Could not load page content"); });
  };
  useEffect(load, []);

  if (items === null) {
    return <div className="space-y-4">{Array.from({ length: 4 }, (_, i) => <div key={i} className="h-20 animate-pulse rounded-xl bg-stone-200" />)}</div>;
  }
  if (error) {
    return <EmptyState icon={AlertTriangle} title="Couldn't load page content" text={error} action={<Button onClick={load}><RefreshCw size={16} /> Retry</Button>} />;
  }

  const activeTab = PAGE_CONTENT_TABS.find((t) => t.id === tab) || PAGE_CONTENT_TABS[0];
  const visible = items.filter(activeTab.match);
  const editing = editingKey ? items.find((d) => d.key === editingKey) : null;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-stone-900">Page Content</h2>
        <p className="text-sm text-stone-500">Everything here is live site copy. Edit, save, and the page updates within a minute — &ldquo;Reset to original&rdquo; brings back the built-in version.</p>
      </div>
      <div className="flex gap-2">
        {PAGE_CONTENT_TABS.map((t) => <Button key={t.id} variant={tab === t.id ? "primary" : "secondary"} onClick={() => setTab(t.id)}>{t.id}</Button>)}
      </div>
      <p className="text-sm text-stone-500">{activeTab.blurb}</p>
      <div className="grid gap-3">
        {visible.map((doc) => (
          <div key={doc.key} className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white p-4">
            <div className="min-w-0">
              <p className="truncate font-medium text-stone-900">{doc.label}</p>
              <p className="truncate text-sm text-stone-500">{doc.page}</p>
            </div>
            <div className="flex flex-shrink-0 items-center gap-2">
              {doc.overridden && <Badge className="bg-emerald-100 text-emerald-700">Edited</Badge>}
              <Button variant="secondary" onClick={() => setEditingKey(doc.key)}><Edit3 size={15} /> Edit</Button>
            </div>
          </div>
        ))}
      </div>
      {editing && (
        <ContentDocEditor
          key={editing.key}
          doc={editing}
          toast={toast}
          onSaved={(key, data) => setItems(items.map((d) => (d.key === key ? { ...d, data, overridden: true } : d)))}
          onReset={load}
          onClose={() => setEditingKey(null)}
        />
      )}
    </div>
  );
}
