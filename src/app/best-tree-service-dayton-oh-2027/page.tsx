import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { MethodBox } from "@/components/method-box";
import { getCity, servicePath, services, site } from "@/config/site";
import { getListings } from "@/lib/listings";
import { breadcrumbSchema, listingProfileUrl } from "@/lib/schema";
import { shareMeta } from "@/lib/share-meta";
import type { Listing } from "@/types/listing";

/**
 * "Best tree service companies in Dayton, OH 2027" guide (AIO 2026-12-11).
 * Same structure as plumberlists.com/best-plumbers-dayton-oh-2027/ and
 * hvaclists.com/best-hvac-companies-dayton-oh-2027/.
 * Built only from the verified dayton-oh rows in data/listings.json.
 * No ratings, review counts, prices, or rankings are invented here.
 * Companies are listed A to Z. Paid tiers (if any) are labeled.
 */

const PATH = "/best-tree-service-dayton-oh-2027/";
const CITY_SLUG = "dayton-oh";

type Company = {
  name: string;
  phone: string;
  /** BBB or Google profile only. Company websites are never linked. */
  url?: string;
  bbbProfile?: string;
  areas: string[];
  tiers: Listing["tier"][];
  services: { slug: string; name: string }[];
  verified: string[];
};

function verifiedFrom(blurb: string): string[] {
  return Array.from(blurb.matchAll(/Last verified (\d{1,2}\/\d{1,2}\/\d{4})/g), (m) => m[1]);
}

function daytonCompanies(): Company[] {
  const byName = new Map<string, Company>();
  for (const service of services) {
    for (const listing of getListings(CITY_SLUG, service.slug)) {
      const existing = byName.get(listing.name);
      const company: Company = existing ?? {
        name: listing.name,
        phone: listing.phone,
        url: listingProfileUrl(listing),
        bbbProfile: listing.bbb_profile,
        areas: listing.areas_served,
        tiers: [],
        services: [],
        verified: [],
      };
      company.tiers.push(listing.tier);
      if (!company.services.some((s) => s.slug === service.slug)) {
        company.services.push({ slug: service.slug, name: service.name });
      }
      for (const d of verifiedFrom(listing.blurb)) {
        if (!company.verified.includes(d)) company.verified.push(d);
      }
      byName.set(listing.name, company);
    }
  }
  return Array.from(byName.values()).sort((a, b) =>
    a.name.localeCompare(b.name)
  );
}

const companies = daytonCompanies();
const paidCount = companies.filter((c) =>
  c.tiers.some((t) => t !== "standard")
).length;
const verifiedDates = Array.from(new Set(companies.flatMap((c) => c.verified)));

const title = `Best Tree Service Companies in Dayton, OH (2027) | ${site.name}`;
const description = `${companies.length} Dayton tree service companies we checked against their own websites and BBB profiles. Listed A to Z, not ranked, no copied ratings, paid spots labeled.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: PATH },
  ...shareMeta(title, description, PATH),
};

const faqs = [
  {
    question: "How did you pick these Dayton tree companies?",
    answer:
      "Each company here serves Dayton, and we matched its name, address and phone between its own website and its BBB listing. We list them A to Z. We do not rank them by quality, reviews, or price.",
  },
  {
    question: "Does Ohio license tree services?",
    answer:
      "No. Ohio does not issue a state tree-service license, and the City of Dayton's registered contractor lists cover electrical, heating, pipe laying and plumbing, not tree work. Ask for proof of liability insurance and workers' comp, and ask whether an ISA Certified Arborist will look at the tree.",
  },
  {
    question: "Did any company pay to be on this page?",
    answer:
      paidCount === 0
        ? `No. As of this update, none of the ${companies.length} companies paid for a spot. If a company buys a Featured or Exclusive spot later, it will be labeled.`
        : `${paidCount} of the companies below have a paid spot, and each one is labeled. Paying does not skip our checks.`,
  },
  {
    question: `Is ${site.name} a tree service?`,
    answer: `No. ${site.name} is a directory. We do not do tree work, and we do not set prices for the companies listed here.`,
  },
];

export default function BestTreeServiceDayton2027() {
  const city = getCity(CITY_SLUG);
  const itemList = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Tree service companies serving Dayton, OH (2027)",
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    numberOfItems: companies.length,
    itemListElement: companies.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      url: c.url,
    })),
  };
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };

  return (
    <article className="mx-auto w-full max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
      <JsonLd
        data={[
          itemList,
          faqSchema,
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Dayton, OH", path: "/dayton-oh/" },
            { name: "Best tree service 2027", path: PATH },
          ]),
        ]}
      />
      <Breadcrumbs
        items={[
          { href: "/", label: "Home" },
          { href: "/dayton-oh/", label: "Dayton, OH" },
          { href: PATH, label: "Best tree service 2027" },
        ]}
      />
      <h1 className="mt-4 font-heading text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
        Best tree service companies in Dayton, OH for 2027
      </h1>
      <MethodBox
        points={[
          "Ohio has no state tree-service license, and the City of Dayton's registered contractor lists cover electrical, heating, pipe laying and plumbing, not tree work. So each company is checked against its own website and its BBB listing instead.",
          "Name, address and phone must match between those two sources, and both sources are cited in our data.",
          "Listed A to Z. No star ratings, review counts or prices. Paid spots, if any, are labeled.",
        ]}
        checked={verifiedDates.length ? `Last verified ${verifiedDates.join(", ")}.` : null}
        registryUrl="https://www.daytonohio.gov/691/Registered-Contractors-Lists"
        registryLabel="City of Dayton Registered Contractors Lists"
      />
      <p className="mt-4 text-base leading-7">
        Here are {companies.length} tree service companies that serve Dayton,
        listed A to Z, not ranked.
      </p>
      <p className="mt-3 rounded-md border border-border bg-muted/60 px-3 py-2 text-sm">
        {paidCount === 0
          ? "No company paid to be on this page. Paid spots, if any are added later, are labeled Featured or Exclusive."
          : `${paidCount} paid spot(s) on this page are labeled. Paying does not skip our checks.`}
      </p>

      <h2 className="mt-10 font-heading text-2xl font-semibold">
        What &quot;best&quot; means on this page
      </h2>
      <ul className="mt-3 list-disc space-y-2 pl-5 leading-7">
        <li>Serves Dayton, per its own site or BBB listing.</li>
        <li>Name, address and phone match between its website and its BBB listing.</li>
        <li>A working public phone number and website.</li>
        <li>
          We do not use star ratings, review counts, or prices, because we
          cannot verify them for every company the same way. Read reviews on
          each company&apos;s BBB profile.
        </li>
      </ul>

      <h2 className="mt-10 font-heading text-2xl font-semibold">
        The {companies.length} companies (A to Z)
      </h2>
      <ol className="mt-4 space-y-4">
        {companies.map((c) => (
          <li key={c.name} className="rounded-lg border border-border bg-card p-4">
            {c.tiers.some((t) => t !== "standard") ? (
              <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-accent-foreground">
                {c.tiers.includes("exclusive") ? "Exclusive (paid placement)" : "Featured (paid placement)"}
              </span>
            ) : null}
            <h3 className="mt-1 font-heading text-lg font-semibold">
              {c.url ? (
                <a href={c.url} className="hover:underline" rel="nofollow">
                  {c.name}
                </a>
              ) : (
                c.name
              )}
            </h3>
            <dl className="mt-2 grid gap-1 text-sm">
              <div>
                <dt className="inline font-medium">Listed for: </dt>
                <dd className="inline">
                  {c.services.map((s, i) => (
                    <span key={s.slug}>
                      {i > 0 ? ", " : ""}
                      <Link href={servicePath(CITY_SLUG, s.slug)} className="underline">
                        {s.name.toLowerCase()} in Dayton
                      </Link>
                    </span>
                  ))}
                </dd>
              </div>
              <div>
                <dt className="inline font-medium">Phone: </dt>
                <dd className="inline">
                  <a href={`tel:${c.phone.replace(/\D/g, "")}`} className="underline">
                    {c.phone}
                  </a>
                </dd>
              </div>
              {c.bbbProfile ? (
                <div>
                  <dt className="inline font-medium">BBB profile: </dt>
                  <dd className="inline">
                    <a href={c.bbbProfile} className="underline" rel="nofollow">
                      read reviews and complaints on BBB
                    </a>
                  </dd>
                </div>
              ) : null}
              {c.areas.length > 0 ? (
                <div>
                  <dt className="inline font-medium">Areas served: </dt>
                  <dd className="inline">{c.areas.join(", ")}</dd>
                </div>
              ) : null}
              {c.verified.length > 0 ? (
                <div>
                  <dt className="inline font-medium">Last verified: </dt>
                  <dd className="inline">{c.verified.join(", ")}</dd>
                </div>
              ) : null}
            </dl>
          </li>
        ))}
      </ol>

      <h2 className="mt-10 font-heading text-2xl font-semibold">How to pick one</h2>
      <ol className="mt-3 list-decimal space-y-2 pl-5 leading-7">
        <li>Match the job to the company. A big removal near the house needs rigging gear and crew experience.</li>
        <li>Ask for proof of liability insurance and workers&apos; comp before anyone climbs.</li>
        <li>Get the scope in writing: haul-off, stump grinding and cleanup are often separate line items.</li>
        <li>For a tree on a house or line, keep clear and call the utility first for any wire contact.</li>
      </ol>

      <h2 className="mt-10 font-heading text-2xl font-semibold">Questions</h2>
      <dl className="mt-3 space-y-4">
        {faqs.map((f) => (
          <div key={f.question}>
            <dt className="font-semibold">{f.question}</dt>
            <dd className="mt-1 leading-7">{f.answer}</dd>
          </div>
        ))}
      </dl>

      <p className="mt-10 text-sm text-muted-foreground">
        Sources: each company&apos;s own website and BBB listing, cited in our
        data. Need help now?{" "}
        <Link href={servicePath(CITY_SLUG, "tree-service")} className="underline">
          Request a tree service in {city?.name ?? "Dayton"}
        </Link>
        .
      </p>
      <p className="mt-2 text-xs text-muted-foreground">
        Updated for 2027. {site.name} is a directory, not a tree contractor.
      </p>
    </article>
  );
}
