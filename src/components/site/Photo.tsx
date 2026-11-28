"use client";

import { useState } from "react";

/** Editorial photo: duotone by default, full colour on hover. Hides itself if the file is missing. */
export default function Photo({
  src,
  className = "",
  cursor,
  caption,
}: {
  src: string;
  className?: string;
  cursor?: string;
  caption?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <figure className={`photo ${className}`} data-cursor={cursor}>
      <div className="photo-frame work-art">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
      </div>
      {caption && <figcaption className="mono">{caption}</figcaption>}
    </figure>
  );
}
