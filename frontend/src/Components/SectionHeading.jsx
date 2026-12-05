export default function SectionHeading({ index, label, title, children }) {
  return (
    <div className="mb-14 max-w-2xl">
      <p data-reveal className="mb-4 flex items-center gap-3 font-mono text-xs uppercase tracking-[0.25em] text-accent">
        <span>{index}</span>
        <span className="h-px w-10 bg-accent/50" />
        <span className="text-muted">{label}</span>
      </p>
      <h2 data-reveal className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
        {title}
      </h2>
      {children && (
        <p data-reveal className="mt-5 text-lg leading-relaxed text-muted">
          {children}
        </p>
      )}
    </div>
  );
}
