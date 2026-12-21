import type { ListingTier } from "@/config/site";

export type Listing = {
  name: string;
  areas_served: string[];
  phone: string;
  license_id: string;
  blurb: string;
  tier: ListingTier;
  profile_url: string;
  city_slug: string;
  service_slug: string;
  /** Cited BBB profile URL, when one was verified. Linked instead of copying ratings. */
  bbb_profile?: string;
  /** BBB profile verified to be this company. Linked from the card. No rating shown. */
  bbb_url?: string;
  /** Google Business profile URL, only if verified. Linked from the card. */
  google_profile_url?: string;
  /** ISO date (YYYY-MM-DD) the listing was last checked against its sources. */
  last_verified?: string;
  /** Public source URLs used to verify this listing. */
  sources?: string[];
};
