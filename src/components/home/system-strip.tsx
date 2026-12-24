import { cloverLeaves } from "@/lib/brand";

const systems = [
  "Point of Sale",
  "ERP",
  "CRM",
  "HRIS",
  "LMS",
  "Company Profile",
  "Toko Online",
  "Booking",
];

export function CloverIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 100 100" className="clover">
      {cloverLeaves.map((leaf) => (
        <path key={leaf.slice(0, 16)} d={leaf} />
      ))}
    </svg>
  );
}

/** Pita berjalan berisi jenis sistem. Salinannya hanya supaya tidak terputus. */
export function SystemStrip() {
  return (
    <div className="strip">
      <div className="strip-track">
        {[0, 1, 2, 3].map((copy) => (
          <ul key={copy} aria-hidden={copy > 0 || undefined}>
            {systems.map((name) => (
              <li key={name}>
                {name}
                <CloverIcon />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
