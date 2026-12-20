const COMPANIES = [
  { name: "GrowthYari", cls: "font-sans text-[22px] font-semibold tracking-[-0.03em]" },
  { name: "Star Estate", cls: "font-serif text-[24px] italic" },
  { name: "XEqualTo", cls: "font-mono text-[16px] uppercase tracking-[0.2em]" },
  { name: "mono", cls: "font-sans text-[26px] font-bold tracking-[-0.06em]" },
  { name: "livspace", cls: "font-sans text-[22px] font-medium tracking-[-0.02em]" },
];

export default function Companies() {
  return (
    <section aria-labelledby="companies-h" className="cell plain">
      <h2 id="companies-h" className="lined m-0 border-b border-[var(--line)] px-5 py-5 text-[15px] font-normal text-[var(--subtle)] md:px-8">
        Companies I&apos;ve built with:
      </h2>
      <ul className="m-0 -mb-px grid list-none grid-cols-2 p-0 md:grid-cols-5">
        {COMPANIES.map((c, i) => (
          <li
            key={c.name}
            className={`flex h-28 items-center justify-center border-b border-[var(--line)] text-[var(--subtle)] transition-colors hover:text-[var(--fg)] md:border-b-0 ${
              i % 2 === 0 ? "border-r" : ""
            } ${i < COMPANIES.length - 1 ? "md:border-r" : "md:border-r-0"}`}
          >
            <span className={c.cls}>{c.name}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
