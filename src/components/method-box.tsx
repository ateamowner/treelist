/**
 * "How this list was made" box for the top of a Best-in-Dayton page
 * (AIO 2026-12-11). States only the method the repo data shows.
 */
export function MethodBox({
  points,
  registryUrl,
  registryLabel,
  checked,
}: {
  points: string[];
  registryUrl: string;
  registryLabel: string;
  /** Plain-language check date taken from the repo/data, or null when unknown. */
  checked: string | null;
}) {
  return (
    <aside
      aria-label="How this list was made"
      className="mt-5 rounded-md border border-border bg-muted/60 px-4 py-3 text-sm leading-6"
    >
      <p className="font-semibold">How this list was made</p>
      <ul className="mt-1 list-disc space-y-1 pl-5">
        {points.map((p) => (
          <li key={p}>{p}</li>
        ))}
        {checked ? <li>{checked}</li> : null}
        <li>
          Check any company yourself:{" "}
          <a href={registryUrl} className="underline" rel="nofollow">
            {registryLabel}
          </a>
          .
        </li>
      </ul>
    </aside>
  );
}
