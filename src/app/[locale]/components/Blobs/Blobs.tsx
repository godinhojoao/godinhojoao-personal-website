type BlobsProps = {
  /** One class per blob; each class sets that blob's size and position (see the section's CSS). */
  blobs: string[];
};

/** Decorative glow behind a navy section. Styles live in globals.css (`.blobs`, `.blob`). */
export const Blobs = ({ blobs }: BlobsProps) => (
  <div className="blobs" aria-hidden="true">
    {blobs.map((className, index) => (
      <div key={className} className={`blob blob-${index + 1} ${className}`} />
    ))}
  </div>
);
