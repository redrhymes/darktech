"use client";

import Image from "next/image";
import { useState } from "react";

type ServiceImageProps = {
  src: string;
  alt: string;
  className?: string;
};

export function ServiceImage({
  src,
  alt,
  className = ""
}: ServiceImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={`service-image ${className}`}>
      {failed ? (
        <div
          role="img"
          aria-label={`${alt} (image placeholder)`}
          className="service-image-placeholder"
        >
          <span>
            Add image: {src} (1000 x 856)
          </span>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes="(min-width: 1280px) 26vw, (min-width: 1024px) 26vw, 100vw"
          loading="lazy"
          onError={() => setFailed(true)}
          className="service-image-asset"
        />
      )}
    </div>
  );
}
