"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

type NavUser = { full_name: string; avatar_url: string } | null;
type ServiceLeaf = { href: string; label: string };
type ServiceGroup = { label: string; icon: string; href?: string; items: ServiceLeaf[] };

const DEFAULT_CONFIG = {
  // Two-level Services menu: each category opens a flyout of its services.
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
  ] as ServiceGroup[],
  leftLinks:    [{ href: "/about", label: "About" }, { href: "/gallery", label: "Gallery" }],
  rightLinks:   [{ href: "/events", label: "Events" }, { href: "/blog", label: "Blog" }, { href: "/locations", label: "Branches" }, { href: "/contact", label: "Contact" }],
  youtubeUrl:   "https://www.youtube.com/@yogmandu",
  tagline:      "Yoga & Sound Healing · Nepal",
  bookNowLabel: "Book Now",
  bookNowHref:  "/book",
};

export default function Nav() {
  const [cfg, setCfg]               = useState(DEFAULT_CONFIG);
  const [scrolled, setScrolled]     = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [openGroup, setOpenGroup]   = useState<string | null>(null);   // desktop flyout
  const [mobileGroup, setMobileGroup] = useState<string | null>(null); // mobile accordion
  const [navUser, setNavUser]       = useState<NavUser>(undefined as unknown as NavUser);
  const pathname  = usePathname();
  const dropdownRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    fetch("/api/admin/site-config")
      .then(r => r.ok ? r.json() : null)
      .then(data => {
        if (!data?.nav) return;
        setCfg(prev => {
          const next = { ...prev, ...data.nav };
          // Tolerate a stale remote config that lacks the new grouped shape.
          if (!Array.isArray(next.serviceGroups) || next.serviceGroups.length === 0)
            next.serviceGroups = prev.serviceGroups;
          return next;
        });
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(r => r.ok ? r.json() : { user: null })
      .then(data => setNavUser(data.user ? { full_name: data.user.full_name, avatar_url: data.user.avatar_url } : null))
      .catch(() => setNavUser(null));
  }, [pathname]);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10);
    h();
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  useEffect(() => {
    const h = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
        setOpenGroup(null);
      }
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);

  const closeAll = () => { setServicesOpen(false); setOpenGroup(null); };

  const navBg = {
    background: "#FFFFFF",
    borderBottom: scrolled ? "1px solid rgba(247,148,29,0.25)" : "1px solid rgba(107,45,139,0.1)",
    boxShadow: scrolled ? "0 4px 24px rgba(42,18,8,0.08)" : "none",
  };

  const activeColor = (href: string) => (pathname === href ? "#F7941D" : "#2A1208");

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300" style={navBg}>
      <nav className="max-w-7xl mx-auto px-6 py-3">

        {/* ── Desktop: 3-column ── */}
        <div className="hidden md:grid" style={{ gridTemplateColumns: "1fr auto 1fr", alignItems: "center" }}>

          {/* Left */}
          <ul className="flex items-center gap-3 lg:gap-6 text-sm font-light">
            <li ref={dropdownRef} style={{ position: "relative" }}>
              <button
                onClick={() => setServicesOpen(o => !o)}
                style={{
                  display: "flex", alignItems: "center", gap: 4,
                  color: servicesOpen ? "#F7941D" : "#2A1208",
                  fontSize: "0.875rem", fontWeight: 400,
                  background: "none", border: "none", cursor: "pointer",
                  padding: "2px 0", transition: "color 0.2s",
                }}
              >
                Services
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none"
                  style={{ transform: servicesOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.25s" }}>
                  <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </button>

              {servicesOpen && (
                <div style={{
                  position: "absolute", top: "calc(100% + 14px)", left: "-8px",
                  width: 260, background: "#FFFFFF",
                  border: "1px solid rgba(107,45,139,0.14)", borderRadius: "1rem",
                  boxShadow: "0 20px 60px rgba(42,18,8,0.14), 0 4px 16px rgba(107,45,139,0.08)",
                  padding: "0.5rem", zIndex: 200,
                }}>
                  <div style={{
                    position: "absolute", top: -6, left: 24, width: 12, height: 12,
                    background: "#FFFFFF", border: "1px solid rgba(107,45,139,0.14)",
                    transform: "rotate(45deg)", borderBottom: "none", borderRight: "none",
                  }} />

                  {cfg.serviceGroups.map((g) => {
                    const isOpen = openGroup === g.label;
                    const headerStyle = {
                      width: "100%", display: "flex", alignItems: "center", gap: 12,
                      padding: "0.55rem 0.7rem", borderRadius: "0.6rem",
                      background: isOpen ? "rgba(247,148,29,0.08)" : "transparent",
                      border: "none", cursor: "pointer", textAlign: "left" as const,
                      textDecoration: "none", transition: "background 0.18s",
                    };
                    const headerInner = (
                      <>
                        <span style={{ fontSize: "1.05rem", lineHeight: 1, flexShrink: 0 }}>{g.icon}</span>
                        <span style={{ fontSize: "0.95rem", fontWeight: 500, color: "#2A1208", flex: 1 }}>{g.label}</span>
                        <svg width="10" height="10" viewBox="0 0 12 12" fill="none"
                          style={{ color: "#9A7860", flexShrink: 0 }}>
                          <path d="M4 2l4 4-4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </>
                    );
                    return (
                      <div key={g.label} style={{ position: "relative" }}
                        onMouseEnter={() => setOpenGroup(g.label)}>
                        {/* Click the category → its overview page; hover → the items flyout. */}
                        {g.href ? (
                          <Link href={g.href} onClick={closeAll} style={headerStyle}>{headerInner}</Link>
                        ) : (
                          <button onClick={() => setOpenGroup(o => (o === g.label ? null : g.label))} style={headerStyle}>{headerInner}</button>
                        )}

                        {/* second-level flyout */}
                        {isOpen && (
                          <div style={{
                            position: "absolute", top: -8, left: "100%", marginLeft: 8,
                            width: 250, background: "#FFFFFF",
                            border: "1px solid rgba(107,45,139,0.14)", borderRadius: "0.9rem",
                            boxShadow: "0 20px 60px rgba(42,18,8,0.16), 0 4px 16px rgba(107,45,139,0.08)",
                            padding: "0.5rem", zIndex: 210,
                          }}>
                            {g.items.map((s) => (
                              <Link key={s.label} href={s.href} onClick={closeAll}
                                style={{
                                  display: "block", padding: "0.5rem 0.75rem", borderRadius: "0.55rem",
                                  fontSize: "0.9rem", fontWeight: 400, color: "#3D2515",
                                  textDecoration: "none", transition: "background 0.18s",
                                }}
                                onMouseEnter={e => (e.currentTarget.style.background = "rgba(247,148,29,0.09)")}
                                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                              >
                                {s.label}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* All services */}
                  <Link href="/services" onClick={closeAll}
                    style={{
                      display: "flex", alignItems: "center", gap: 12, marginTop: 4,
                      padding: "0.6rem 0.7rem", borderRadius: "0.6rem",
                      borderTop: "1px solid rgba(42,18,8,0.07)",
                      textDecoration: "none", transition: "background 0.18s",
                    }}
                    onMouseEnter={e => { e.currentTarget.style.background = "rgba(247,148,29,0.07)"; setOpenGroup(null); }}
                    onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
                  >
                    <span style={{ fontSize: "1.05rem", lineHeight: 1, flexShrink: 0 }}>✨</span>
                    <span style={{ fontSize: "0.95rem", fontWeight: 600, color: "#6B2D8B" }}>All Services →</span>
                  </Link>
                </div>
              )}
            </li>

            {cfg.leftLinks.map((l) => (
              <li key={l.href + l.label}>
                <Link href={l.href} style={{
                  color: activeColor(l.href), fontWeight: 400,
                  borderBottom: pathname === l.href ? "1.5px solid rgba(247,148,29,0.6)" : "1.5px solid transparent",
                  paddingBottom: "2px", transition: "color 0.2s", whiteSpace: "nowrap",
                }}
                  onMouseEnter={e => ((e.target as HTMLElement).style.color = "#6B2D8B")}
                  onMouseLeave={e => ((e.target as HTMLElement).style.color = activeColor(l.href))}
                >{l.label}</Link>
              </li>
            ))}
          </ul>

          {/* Center logo */}
          <Link href="/" className="px-3 lg:px-8" style={{ display: "flex", alignItems: "center", gap: 10,
            textDecoration: "none", justifyContent: "center" }}>
            <picture>
              <source srcSet="/logo-nav-136-q70.webp" type="image/webp" />
              <img src="/logo-sm-136.png" alt="Yogmandu" width={120} height={48} fetchPriority="high" decoding="async" style={{ height: 48, width: "auto", objectFit: "contain" }} />
            </picture>
            <span className="hidden min-[1400px]:inline" style={{ fontSize: "0.95rem", letterSpacing: "0.22em", textTransform: "uppercase", color: "#7A5840", whiteSpace: "nowrap" }}>
              {cfg.tagline}
            </span>
          </Link>

          {/* Right */}
          <ul className="flex items-center gap-3 lg:gap-4 xl:gap-6 text-sm font-light justify-end">
            {cfg.rightLinks.map((l) => (
              <li key={l.href + l.label}>
                <Link href={l.href} style={{
                  color: activeColor(l.href), fontWeight: 400,
                  borderBottom: pathname === l.href ? "1.5px solid rgba(247,148,29,0.6)" : "1.5px solid transparent",
                  paddingBottom: "2px", transition: "color 0.2s", whiteSpace: "nowrap",
                }}
                  onMouseEnter={e => ((e.target as HTMLElement).style.color = "#6B2D8B")}
                  onMouseLeave={e => ((e.target as HTMLElement).style.color = activeColor(l.href))}
                >{l.label}</Link>
              </li>
            ))}

            {/* Account / Login */}
            <li>
              {navUser === (undefined as unknown as NavUser) ? null : navUser ? (
                <Link href="/account" title={navUser.full_name} style={{ display: "flex", alignItems: "center", textDecoration: "none" }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: "50%", overflow: "hidden",
                    border: "2px solid rgba(107,45,139,0.35)",
                    background: "linear-gradient(135deg, #f0e8ff, #fff3e0)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 13, fontWeight: 600, color: "#6B2D8B",
                  }}>
                    {navUser.avatar_url
                      ? <img src={navUser.avatar_url} alt={navUser.full_name} loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                      : navUser.full_name.charAt(0).toUpperCase()
                    }
                  </div>
                </Link>
              ) : (
                <Link href="/account/login" style={{
                  fontSize: "0.875rem", color: "#6B2D8B", fontWeight: 500,
                  textDecoration: "none", display: "flex", alignItems: "center", gap: 5,
                  border: "1.5px solid rgba(107,45,139,0.3)", borderRadius: 20,
                  padding: "4px 14px", transition: "all 0.2s",
                }}
                  onMouseEnter={e => { (e.currentTarget as HTMLAnchorElement).style.background = "rgba(107,45,139,0.07)"; }}
                  onMouseLeave={e => { (e.currentTarget as HTMLAnchorElement).style.background = "transparent"; }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
                  </svg>
                  Login
                </Link>
              )}
            </li>

            <li className="hidden lg:block">
              <a href={cfg.youtubeUrl} target="_blank" rel="noopener noreferrer" aria-label="Yogmandu on YouTube"
                style={{ color: "#7A5840", display: "flex", alignItems: "center", transition: "color 0.2s" }}
                onMouseEnter={e => ((e.currentTarget as HTMLAnchorElement).style.color = "#FF0000")}
                onMouseLeave={e => ((e.currentTarget as HTMLAnchorElement).style.color = "#7A5840")}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
            </li>

            <li style={{ flexShrink: 0 }}>
              <Link href={cfg.bookNowHref} className="cta-lift px-5 py-2 rounded-full text-sm font-medium"
                style={{ background: "#A65808", color: "#fff", boxShadow: "0 4px 14px rgba(247,148,29,0.35)",
                  whiteSpace: "nowrap", display: "inline-block" }}>
                {cfg.bookNowLabel}
              </Link>
            </li>
          </ul>
        </div>

        {/* ── Mobile ── */}
        <div className="md:hidden flex items-center justify-between">
          <Link href="/" style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none" }}>
            <picture>
              <source srcSet="/logo-nav-136-q70.webp" type="image/webp" />
              <img src="/logo-sm-136.png" alt="Yogmandu" width={100} height={40} decoding="async" style={{ height: 40, width: "auto", objectFit: "contain" }} />
            </picture>
          </Link>
          <button className="flex flex-col gap-1.5 p-2" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
            <span className={`block w-6 h-px transition-all duration-300 ${mobileOpen ? "rotate-45 translate-y-2" : ""}`} style={{ background: "#2A1208" }} />
            <span className={`block w-6 h-px transition-all duration-300 ${mobileOpen ? "opacity-0" : ""}`}       style={{ background: "#2A1208" }} />
            <span className={`block w-6 h-px transition-all duration-300 ${mobileOpen ? "-rotate-45 -translate-y-2" : ""}`} style={{ background: "#2A1208" }} />
          </button>
        </div>
      </nav>

      {/* ── Mobile menu ── */}
      {mobileOpen && (
        <div className="md:hidden px-6 pb-6" style={{ background: "#FFFFFF", borderTop: "1px solid rgba(247,148,29,0.12)", maxHeight: "calc(100vh - 68px)", overflowY: "auto" }}>
          <div style={{ paddingTop: "0.75rem", paddingBottom: "0.5rem", borderBottom: "1px solid rgba(42,18,8,0.07)" }}>
            <p style={{ fontSize: "0.95rem", letterSpacing: "0.24em", textTransform: "uppercase",
              color: "#F7941D", marginBottom: 8, fontWeight: 500 }}>Services</p>

            {cfg.serviceGroups.map((g) => {
              const isOpen = mobileGroup === g.label;
              return (
                <div key={g.label} style={{ borderBottom: "1px solid rgba(42,18,8,0.05)" }}>
                  {/* Tap the category name → its overview page; tap the chevron → expand items. */}
                  <div style={{ display: "flex", alignItems: "center" }}>
                    {g.href ? (
                      <Link href={g.href} onClick={() => setMobileOpen(false)}
                        style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, padding: "0.7rem 0", textDecoration: "none" }}>
                        <span style={{ fontSize: "1rem" }}>{g.icon}</span>
                        <span style={{ fontSize: "0.92rem", fontWeight: 500, color: "#2A1208" }}>{g.label}</span>
                      </Link>
                    ) : (
                      <button onClick={() => setMobileGroup(o => (o === g.label ? null : g.label))}
                        style={{ flex: 1, display: "flex", alignItems: "center", gap: 10, padding: "0.7rem 0", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}>
                        <span style={{ fontSize: "1rem" }}>{g.icon}</span>
                        <span style={{ fontSize: "0.92rem", fontWeight: 500, color: "#2A1208" }}>{g.label}</span>
                      </button>
                    )}
                    <button onClick={() => setMobileGroup(o => (o === g.label ? null : g.label))}
                      aria-label={`Show ${g.label} services`}
                      style={{ padding: "0.7rem 0.4rem", background: "none", border: "none", cursor: "pointer" }}>
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none"
                        style={{ color: "#9A7860", transform: isOpen ? "rotate(180deg)" : "rotate(0deg)", transition: "transform 0.25s" }}>
                        <path d="M2 4l4 4 4-4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </button>
                  </div>
                  {isOpen && (
                    <div style={{ paddingBottom: "0.4rem" }}>
                      {g.items.map((s) => (
                        <Link key={s.label} href={s.href}
                          className="block py-2"
                          style={{ paddingLeft: 26, color: pathname === s.href ? "#F7941D" : "#4A2E1A",
                            fontSize: "0.88rem", textDecoration: "none", fontWeight: 400 }}
                          onClick={() => setMobileOpen(false)}>
                          {s.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}

            <Link href="/services" className="block py-2.5"
              style={{ color: "#6B2D8B", fontSize: "0.9rem", fontWeight: 600, textDecoration: "none" }}
              onClick={() => setMobileOpen(false)}>
              ✨ All Services →
            </Link>
          </div>

          {[...cfg.leftLinks, ...cfg.rightLinks].map((l) => (
            <Link key={l.href + l.label} href={l.href} className="block py-3"
              style={{ borderBottom: "1px solid rgba(42,18,8,0.06)",
                color: pathname === l.href ? "#F7941D" : "#2A1208", fontWeight: 400 }}
              onClick={() => setMobileOpen(false)}>{l.label}</Link>
          ))}

          {/* Mobile: account or login */}
          {navUser ? (
            <Link href="/account" onClick={() => setMobileOpen(false)}
              className="flex items-center gap-3 py-3"
              style={{ borderBottom: "1px solid rgba(42,18,8,0.06)", textDecoration: "none" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", overflow: "hidden", border: "2px solid rgba(107,45,139,0.3)", background: "linear-gradient(135deg,#f0e8ff,#fff3e0)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 600, color: "#6B2D8B", flexShrink: 0 }}>
                {navUser.avatar_url
                  ? <img src={navUser.avatar_url} alt={navUser.full_name} loading="lazy" decoding="async" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  : navUser.full_name.charAt(0).toUpperCase()
                }
              </div>
              <span style={{ color: "#2A1208", fontSize: "0.9rem" }}>My Account</span>
            </Link>
          ) : (
            <Link href="/account/login" onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 py-3"
              style={{ borderBottom: "1px solid rgba(42,18,8,0.06)", color: "#6B2D8B", textDecoration: "none", fontSize: "0.9rem", fontWeight: 500 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>
              </svg>
              Login / Register
            </Link>
          )}

          <div style={{ display: "flex", gap: 10, marginTop: 18, flexWrap: "wrap" }}>
            <a href={cfg.youtubeUrl} target="_blank" rel="noopener noreferrer"
              className="cta-lift flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium"
              style={{ background: "#FF0000", color: "#fff" }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
              </svg>
              YouTube
            </a>
            <Link href={cfg.bookNowHref} className="cta-lift flex-1 text-center py-2.5 rounded-full font-medium"
              style={{ background: "#A65808", color: "#fff" }} onClick={() => setMobileOpen(false)}>
              {cfg.bookNowLabel}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
