import {
  identity,
  identitySentence,
  cityPath,
  lockedH1,
  servicePath,
  site,
  type City,
  type Service,
} from "@/config/site";
import type { Faq } from "@/lib/content";
import type { Listing } from "@/types/listing";

function siteOrigin() {
  return site.url.replace(/\/$/, "");
}

export function organizationId() {
  return `${siteOrigin()}/#organization`;
}

/**
 * City/service publisher. Organization, not LocalBusiness: TreeList is a
 * directory, not a tree company in this city (audit D5, 2026-10-16).
 * No invented address, phone, or ratings.
 */
export function publisherOrganization(city: City) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId(),
    name: site.legalName,
    alternateName: site.name,
    description: `${site.name} is a directory that publishes city pages for tree service and routes quote requests to listed companies. ${site.name} is not a tree contractor and does not perform field work.`,
    url: `${siteOrigin()}/`,
    email: site.email,
    areaServed: {
      "@type": "City",
      name: city.name,
      containedInPlace: {
        "@type": "State",
        name: city.state,
      },
    },
    knowsAbout: "Tree service directory",
  };
}

/**
 * Homepage Organization (12/9 visibility audit: homepage had no JSON-LD).
 * Same @id as the city/service publisher so Google merges them. Directory,
 * not a contractor: no address, phone, ratings, or areaServed.
 */
export function homeOrganization() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": organizationId(),
    name: site.legalName,
    alternateName: site.name,
    description: `${identitySentence()} ${site.name} is not a tree contractor and does not perform field work.`,
    url: `${siteOrigin()}/`,
    email: site.email,
    areaServed: identity.areaServed.map((name) => ({ "@type": "Place", name })),
    ...(identity.sameAs.length ? { sameAs: identity.sameAs } : {}),
    knowsAbout: "Tree service directory",
  };
}

/** Homepage WebSite. No SearchAction: the site has no search page. */
export function homeWebSite() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteOrigin()}/#website`,
    name: site.name,
    url: `${siteOrigin()}/`,
    description: site.description,
    inLanguage: "en-US",
    publisher: { "@id": organizationId() },
  };
}

/**
 * Homepage only (12/21 ranking pull). ItemList of the live city tree-service
 * pages, which are pages, not companies. No ratings.
 */
export function homeCitiesItemListSchema(liveCities: City[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${site.name} tree service directory: live city pages`,
    numberOfItems: liveCities.length,
    itemListElement: liveCities.map((city, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: `Tree service in ${city.name}, ${city.stateAbbr}`,
      url: `${siteOrigin()}${servicePath(city, "tree-service")}`,
    })),
  };
}

/** ItemList of real listed tree companies only. Empty list → no schema. Never AggregateRating. */
export function listingsItemListSchema(
  city: City,
  service: Service,
  listings: Listing[]
) {
  if (!listings.length) return null;
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${service.name} companies in ${city.name}, ${city.stateAbbr}`,
    numberOfItems: listings.length,
    itemListElement: listings.map((listing, index) => ({
      "@type": "ListItem",
      position: index + 1,
      item: {
        "@type": "LocalBusiness",
        name: listing.name,
        telephone: listing.phone,
        description: listing.blurb,
        ...(listingProfileUrl(listing)
          ? {
              url: listingProfileUrl(listing),
              sameAs: [listingProfileUrl(listing)],
            }
          : {}),
        ...(listing.license_id ? { identifier: listing.license_id } : {}),
        areaServed: listing.areas_served.map((area) => ({
          "@type": "City",
          name: area,
        })),
      },
    })),
  };
}

/**
 * Listing cards and listing schema link only to a BBB or Google profile.
 * Company websites are kept in the data for verification but never linked.
 */
export function listingProfileUrl(listing: Listing): string | undefined {
  const candidates = [
    listing.bbb_url,
    listing.bbb_profile,
    listing.google_profile_url,
    listing.profile_url,
  ];
  return candidates.find(
    (url) =>
      typeof url === "string" &&
      /^https:\/\/(www\.)?(bbb\.org\/|google\.com\/maps|maps\.google\.com\/|g\.page\/|maps\.app\.goo\.gl\/)/.test(
        url
      )
  );
}

export function faqPageSchema(faqs: Faq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };
}

function breadcrumbItemUrl(path: string): string {
  const base = site.url.replace(/\/$/, "");
  if (!path || path === "/") return `${base}/`;
  const withLead = path.startsWith("/") ? path : `/${path}`;
  return `${base}${withLead.endsWith("/") ? withLead : `${withLead}/`}`;
}

export function breadcrumbSchema(
  items: { name: string; path: string }[]
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: breadcrumbItemUrl(item.path),
    })),
  };
}

export function servicePageBreadcrumbs(city: City, service: Service) {
  return breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: `${city.name}, ${city.stateAbbr}`, path: cityPath(city) },
    { name: service.name, path: servicePath(city, service) },
  ]);
}

export function hubBreadcrumbs(city: City) {
  return breadcrumbSchema([
    { name: "Home", path: "/" },
    { name: `${city.name}, ${city.stateAbbr}`, path: cityPath(city) },
  ]);
}

export function servicePageHeadline(city: City, service: Service) {
  return lockedH1(service, city);
}
