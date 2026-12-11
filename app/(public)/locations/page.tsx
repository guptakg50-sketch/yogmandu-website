import type { Metadata } from "next";
import Link from "next/link";
import { withShareText } from "@/lib/seo";
import { mapLinkFor } from "@/lib/site";
import { getSectionContent, type StudioLocation } from "@/lib/pageContent";

// Locations are admin-editable (Page Content → Our locations). 60s so the
// admin's "live within a minute" save message is true for this page.
export const revalidate = 60;

const URL_BASE = "https://yogmandu.com/locations";

const pageMetadata: Metadata = {
  title: { absolute: "Yogmandu Locations in Kathmandu | Main Studio & New Branches" },
  description:
    "Find a Yogmandu studio near you: our main studio in Mid-Baneshwor and new branches across Kathmandu, including Bansbari. Class times, maps and WhatsApp.",
  alternates: { canonical: URL_BASE },
  openGraph: {
    title: "Yogmandu Locations | Kathmandu",
    description: "Our main studio in Mid-Baneshwor and new Yogmandu branches across Kathmandu.",
    url: URL_BASE,
    images: ["/opengraph-image.png"],
  },
};

export async function generateMetadata(): Promise<Metadata> {
  return withShareText("/locations", pageMetadata);
}

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const digits = (s: string) => s.replace(/\D/g, "");

/** Only a full http(s) link is shown or published; anything else is ignored. */
function safeWebsite(url: string | undefined): string {
  const u = (url || "").trim();
  if (!/^https?:\/\//i.test(u)) return "";
  try { return new URL(u).href; } catch { return ""; }
}

/** wa.me needs the full international number; local Nepali mobiles get 977. */
function whatsappHref(phone: string): string {
  const d = digits(phone);
  if (!d) return "";
  return `https://wa.me/${d.length === 10 ? `977${d}` : d}`;
}

function locationSchema(l: StudioLocation, id: string) {
  return {
    "@context": "https://schema.org",
    "@type": "LocalBusiness",
    "@id": `${URL_BASE}#${id}`,
    name: l.name,
    url: `${URL_BASE}#${id}`,
    ...(l.phone ? { telephone: l.phone } : {}),
    ...(l.image ? { image: new URL(l.image, "https://yogmandu.com").href } : {}),
    address: {
      "@type": "PostalAddress",
      streetAddress: l.address,
      addressLocality: l.city || "Kathmandu",
      addressCountry: "NP",
    },
    ...(l.mapQuery ? { hasMap: mapLinkFor(l.mapQuery) } : {}),
    ...(safeWebsite(l.website) ? { sameAs: [safeWebsite(l.website)] } : {}),
    parentOrganization: { "@type": "Organization", name: "Yogmandu", url: "https://yogmandu.com" },
  };
}

export default async function LocationsPage() {
  const content = await getSectionContent("LOCATIONS");
  const locations = (Array.isArray(content.locations) ? content.locations : [])
    .filter((l) => l && l.name)
    .map((l) => ({ ...l, anchor: slugify(l.id || l.area || l.name) }));

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://yogmandu.com" },
      { "@type": "ListItem", position: 2, name: "Locations", item: URL_BASE },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }} />
      {locations.map((l) => (
        <script key={l.anchor} type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(locationSchema(l, l.anchor)) }} />
      ))}

      <section className="pt-36 pb-14 px-6" style={{ background: "#FFFFFF" }}>
        <div className="max-w-3xl mx-auto text-center">
          <p className="text-xs tracking-[0.3em] uppercase mb-6 font-medium" style={{ color: "#8DC63F" }}>{content.eyebrow}</p>
          <h1 className="text-5xl md:text-6xl font-light leading-[1.05] mb-6"
            style={{ fontFamily: "Cormorant Garamond, serif", color: "#2A1208" }}>
            {content.title} <em style={{ color: "#A65808" }}>{content.titleEm}</em>
          </h1>
          <p className="text-lg leading-relaxed" style={{ color: "#4A2E1A" }}>{content.intro}</p>
          {locations.length > 1 && (
            <div className="flex flex-wrap justify-center gap-2 mt-8">
              {locations.map((l) => (
                <a key={l.anchor} href={`#${l.anchor}`} className="text-sm px-4 py-2 rounded-full hover:underline"
                  style={{ background: "#F9F5FF", border: "1px solid rgba(107,45,139,0.18)", color: "#6B2D8B" }}>{l.area || l.name}</a>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="pb-24 px-6" style={{ background: "#FFFFFF" }}>
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
          {locations.map((l) => {
            const wa = whatsappHref(l.phone);
            const site = safeWebsite(l.website);
            const times = Array.isArray(l.classTimes) ? l.classTimes.filter(Boolean) : [];
            return (
              <article key={l.anchor} id={l.anchor} className="scroll-mt-28 rounded-2xl overflow-hidden flex flex-col"
                style={{ background: "linear-gradient(135deg, #F9F5FF 0%, #FFF7E8 100%)", border: "1.5px solid rgba(107,45,139,0.14)" }}>
                {l.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.image} alt={l.imageAlt || l.name} loading="lazy" decoding="async"
                    className="w-full object-cover" style={{ height: 220 }} />
                )}
                <div className="p-7 md:p-8 flex flex-col flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-4">
                    {l.status && (
                      <span className="text-xs font-semibold tracking-wide uppercase px-3 py-1 rounded-full"
                        style={{ background: "#F7941D", color: "#FFFFFF" }}>{l.status}</span>
                    )}
                    {l.kind && l.kind !== l.status && (
                      <span className="text-xs tracking-wide uppercase px-3 py-1 rounded-full"
                        style={{ background: "#FFFFFF", border: "1px solid rgba(107,45,139,0.2)", color: "#6B2D8B" }}>{l.kind}</span>
                    )}
                  </div>
                  <h2 className="text-3xl font-light mb-2" style={{ fontFamily: "Cormorant Garamond, serif", color: "#2A1208" }}>{l.name}</h2>
                  <p className="text-sm" style={{ color: "#4A2E1A" }}>{[l.address, l.city].filter(Boolean).join(", ")}</p>
                  {l.opening && <p className="text-sm font-medium mt-3" style={{ color: "#6B2D8B" }}>{l.opening}</p>}
                  {times.length > 0 && (
                    <ul className="flex flex-wrap gap-2 mt-4">
                      {times.map((t) => (
                        <li key={t} className="text-sm px-3 py-1.5 rounded-full"
                          style={{ background: "#FFFFFF", border: "1px solid rgba(107,45,139,0.16)", color: "#2A1208" }}>{t}</li>
                      ))}
                    </ul>
                  )}
                  {l.description && <p className="text-sm leading-relaxed mt-4" style={{ color: "#4A2E1A" }}>{l.description}</p>}
                  <div className="flex flex-wrap gap-3 mt-auto pt-6">
                    {wa && (
                      <a href={wa} target="_blank" rel="noopener noreferrer"
                        className="cta-lift px-6 py-3 rounded-full font-medium text-sm text-white" style={{ background: "#1E8E3E" }}>
                        WhatsApp {l.phone}
                      </a>
                    )}
                    {site && (
                      <a href={site} target="_blank" rel="noopener"
                        className="cta-lift px-6 py-3 rounded-full font-medium text-sm text-white" style={{ background: "#6B2D8B" }}>
                        Visit {l.websiteLabel || "website"} ↗
                      </a>
                    )}
                    {l.mapQuery && (
                      <a href={mapLinkFor(l.mapQuery)} target="_blank" rel="noopener noreferrer"
                        className="cta-lift px-6 py-3 rounded-full font-medium text-sm" style={{ border: "1.5px solid #6B2D8B", color: "#6B2D8B" }}>
                        Directions
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
        <p className="text-center text-sm mt-12" style={{ color: "#7A5840" }}>
          Questions about a location? <Link href="/contact" className="underline" style={{ color: "#6B2D8B" }}>Contact us</Link>.
        </p>
      </section>
    </>
  );
}
