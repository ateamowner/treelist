import { identitySentence, notAffiliatedLine } from "@/config/site";

/** One-sentence site identity + look-alike disclaimer (AIO 2026-12-11). */
export function IdentityLine({ className = "" }: { className?: string }) {
  const notAffiliated = notAffiliatedLine();
  return (
    <div className={`text-base leading-7 ${className}`} data-identity>
      <p>{identitySentence()}</p>
      {notAffiliated ? (
        <p className="mt-1 text-sm text-muted-foreground">{notAffiliated}</p>
      ) : null}
    </div>
  );
}
