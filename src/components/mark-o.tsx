const paths = [
  "M0.79 13.29 A12.5 12.5 0 0 1 13.29 0.79 L13.29 7.69 A5.6 5.6 0 0 0 7.69 13.29 Z",
  "M14.71 0.79 A12.5 12.5 0 0 1 27.21 13.29 L20.31 13.29 A5.6 5.6 0 0 0 14.71 7.69 Z",
  "M27.21 14.71 A12.5 12.5 0 0 1 14.71 27.21 L14.71 20.31 A5.6 5.6 0 0 0 20.31 14.71 Z",
  "M13.29 27.21 A12.5 12.5 0 0 1 0.79 14.71 L7.69 14.71 A5.6 5.6 0 0 0 13.29 20.31 Z",
];

export function MarkO({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 28 28" className={className}>
      {paths.map((d) => (
        <path key={d} d={d} fill="currentColor" />
      ))}
    </svg>
  );
}
