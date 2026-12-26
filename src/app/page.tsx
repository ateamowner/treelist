import type { Metadata } from "next";
import Link from "next/link";
import { IdentityLine } from "@/components/identity-line";
import { JsonLd } from "@/components/json-ld";
import { QuoteFormLoader } from "@/components/quote-form-loader";
import {
  cities,
  cityPath,
  liveCitySlugs,
  servicePath,
  services,
  site,
} from "@/config/site";
import {
  homeCitiesItemListSchema,
  homeOrganization,
  homeWebSite,
} from "@/lib/schema";
import { shareMeta } from "@/lib/share-meta";

// 12/21 ranking pull: homepage fell out of the top 20 for "tree service directory".
// Lead the title with that phrase. 60 chars, keeps "Best", no em dash.
const title = `Tree Service Directory: Find the Best Tree Companies by City`;
const description =
  site.description;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/" },
  ...shareMeta(title, description, "/"),
  // Bing msvalidate.01: leave unset until Anthony pastes the real Bing
  // Webmaster Tools code for treelist.ai. Do not invent a token.
  verification: {
    google: "vcnYdnF1KMLOxoxGk0uojn1SIPKQfuevoOKTrtdVg40",
  },
  ...shareMeta(title, description, "/"),
};

export default function HomePage() {
  const live = cities.filter((city) => liveCitySlugs.includes(city.slug));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <JsonLd
        data={[homeOrganization(), homeWebSite(), homeCitiesItemListSchema(live)]}
      />
      <section className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div>
          <p className="text-sm font-medium text-primary">{site.tagline}</p>
          <h1 className="mt-2 font-heading text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Find tree service by city. Request a quote. Skip the fake shop page.
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-8">
            {site.name} is a lead-generation directory for tree service
            companies. We are not a contractor. We do not own a chipper, and we
            do not invent company names, star ratings, or city-specific prices.
            Each city has its own URL. Featured spots are paid and labeled.
          </p>
          <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
            Homeowners use the form. Companies buy a listing or exclusive leads
            on the{" "}
            <Link href="/for-pros/" className="underline underline-offset-2">
              For Pros
            </Link>{" "}
            page. Until a listing goes live on a URL, we still take the request
            and route it.
          </p>
        </div>
        <QuoteFormLoader />
      </section>

      <section id="about-this-directory" className="mt-10 max-w-3xl">
        <IdentityLine />
        <p className="mt-3 text-base leading-7">
          Comparing Dayton tree companies?{" "}
          <Link href="/best-tree-service-dayton-oh-2027/" className="underline underline-offset-2">
            Best tree service companies in Dayton, OH (2027)
          </Link>{" "}
          lists every Dayton company we checked, A to Z.
        </p>
      </section>

      <section id="cities" className="mt-14">
        <h2 className="font-heading text-2xl font-semibold">Live cities</h2>
        <p className="mt-2 max-w-2xl text-base text-muted-foreground">
          Live markets first. Nearby-city pages exist so internal links do not
          404.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {live.map((city) => (
            <li
              key={city.slug}
              className="flex flex-col rounded-lg border border-border bg-card p-5"
            >
              <h3 className="font-heading text-xl font-semibold">
                {city.name}, {city.stateAbbr}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-muted-foreground">
                {city.setting}
              </p>
              <p className="mt-4">
                <Link
                  href={servicePath(city, "tree-service")}
                  className="font-medium underline underline-offset-2"
                >
                  Best Tree Service in {city.name} — {site.year}
                </Link>
              </p>
              <p className="mt-2">
                <Link href={cityPath(city)} className="text-sm hover:underline">
                  All {city.name} services
                </Link>
              </p>
              <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                {services
                  .filter((service) => service.slug !== "tree-service")
                  .map((service) => (
                    <li key={service.slug}>
                      <Link
                        href={servicePath(city, service)}
                        className="underline-offset-2 hover:underline"
                      >
                        {service.name} in {city.name}
                      </Link>
                    </li>
                  ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14">
        <h2 className="font-heading text-2xl font-semibold">
          What is on a city page
        </h2>
        <ol className="mt-4 grid gap-3 md:grid-cols-2">
          {[
            `A locked H1: Best {Service} in {City} — ${site.year}`,
            "A disclosure that this is a directory and paid spots are labeled",
            "How to choose: license, local jobs, written scope, reviews with addresses, who shows up, warranty, emergency vs planned",
            "A national cost range cited to Angi — not a local survey",
            "Five FAQs that match the on-page questions in schema",
            "Listings from a data file, or an empty state with the quote form",
          ].map((item) => (
            <li
              key={item}
              className="rounded-lg border border-border bg-card px-4 py-3 text-sm leading-6"
            >
              {item}
            </li>
          ))}
        </ol>
      </section>

      <section id="directory" className="mt-14">
        <h2 className="font-heading text-2xl font-semibold">
          Browse the tree service directory by city
        </h2>
        <p className="mt-2 max-w-2xl text-base text-muted-foreground">
          Every city and nearby-town page in the directory, with its tree
          service page. Each page has its own quote form.
        </p>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {live.map((city) => {
            const nearby = cities.filter(
              (item) => item.parentSlug === city.slug
            );
            return (
              <li
                key={city.slug}
                className="rounded-lg border border-border bg-card p-4 text-sm"
              >
                <p className="font-medium">
                  <Link
                    href={cityPath(city)}
                    className="underline-offset-2 hover:underline"
                  >
                    {city.name}, {city.stateAbbr}
                  </Link>
                  {" · "}
                  <Link
                    href={servicePath(city, "tree-service")}
                    className="underline-offset-2 hover:underline"
                  >
                    Tree service in {city.name}
                  </Link>
                </p>
                {nearby.length > 0 ? (
                  <ul className="mt-2 space-y-1 text-muted-foreground">
                    {nearby.map((town) => (
                      <li key={town.slug}>
                        <Link
                          href={cityPath(town)}
                          className="underline-offset-2 hover:underline"
                        >
                          {town.name}, {town.stateAbbr}
                        </Link>
                        {" · "}
                        <Link
                          href={servicePath(town, "tree-service")}
                          className="underline-offset-2 hover:underline"
                        >
                          Tree service in {town.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
        <p className="mt-4 text-sm">
          <Link href="/sources/" className="underline underline-offset-2">
            Sources behind our cost ranges
          </Link>
        </p>
      </section>

      <section className="mt-14">
        <h2 className="font-heading text-2xl font-semibold">Services we index</h2>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {services.map((service) => (
            <li key={service.slug}>
              <span className="font-medium">{service.name}.</span>{" "}
              <span className="text-muted-foreground">{service.blurb}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
