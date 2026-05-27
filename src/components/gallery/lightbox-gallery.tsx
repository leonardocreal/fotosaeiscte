"use client";

import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Download, X } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { type DrivePhoto } from "@/lib/drive";

function driveThumbnailSrc(photo: DrivePhoto, size: "thumb" | "large" = "thumb") {
  const pixelSize = size === "large" ? "w1600" : "w600";
  return `https://drive.google.com/thumbnail?id=${photo.id}&sz=${pixelSize}`;
}

function googleusercontentSrc(photo: DrivePhoto, size: "thumb" | "large" = "thumb") {
  if (!photo.thumbnailLink) return "";
  const pixelSize = size === "large" ? "s1600" : "s600";
  return photo.thumbnailLink.replace(/=s\d+$/, `=${pixelSize}`);
}

function imageSources(photo: DrivePhoto, size: "thumb" | "large" = "thumb") {
  return [
    googleusercontentSrc(photo, size),
    driveThumbnailSrc(photo, size),
    photo.thumbnailLink,
    photo.webContentLink,
  ].filter(Boolean) as string[];
}

function DriveImage({
  photo,
  size = "thumb",
  className,
}: {
  photo: DrivePhoto;
  size?: "thumb" | "large";
  className: string;
}) {
  const sources = imageSources(photo, size);
  const [sourceIndex, setSourceIndex] = useState(0);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={sources[sourceIndex] ?? ""}
      alt={photo.name}
      loading={size === "thumb" ? "lazy" : "eager"}
      referrerPolicy="no-referrer"
      className={className}
      onError={() => {
        setSourceIndex((index) => Math.min(index + 1, sources.length - 1));
      }}
    />
  );
}

export function LightboxGallery({ photos }: { photos: DrivePhoto[] }) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const active = activeIndex === null ? null : photos[activeIndex];

  const showPrevious = useCallback(() => {
    setActiveIndex((index) => (index === null ? index : (index - 1 + photos.length) % photos.length));
  }, [photos.length]);

  const showNext = useCallback(() => {
    setActiveIndex((index) => (index === null ? index : (index + 1) % photos.length));
  }, [photos.length]);

  useEffect(() => {
    if (activeIndex === null) return;

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setActiveIndex(null);
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, showNext, showPrevious]);

  return (
    <>
      <div className="columns-2 gap-1.5 sm:columns-3 lg:columns-4 xl:columns-5">
        {photos.map((photo, index) => (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: Math.min(index * 0.015, 0.22) }}
            key={photo.id}
            type="button"
            className="mb-1.5 block w-full overflow-hidden rounded-md bg-white/5 text-left transition hover:brightness-110"
            onClick={() => setActiveIndex(index)}
          >
            <DriveImage key={`${photo.id}-thumb`} photo={photo} className="h-auto w-full bg-zinc-900 object-cover" />
          </motion.button>
        ))}
      </div>

      {active ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/95 p-3">
          <div className="absolute right-4 top-4 z-10 flex gap-2">
            <a href={active.webContentLink ?? driveThumbnailSrc(active, "large")} download target="_blank" rel="noreferrer">
              <Button
                size="icon"
                variant="secondary"
                aria-label="Download"
                className="bg-white/10 text-white ring-white/15 hover:bg-white/20"
              >
                <Download className="size-4" />
              </Button>
            </a>
            <Button
              size="icon"
              variant="secondary"
              aria-label="Fechar"
              className="bg-white/10 text-white ring-white/15 hover:bg-white/20"
              onClick={() => setActiveIndex(null)}
            >
              <X className="size-4" />
            </Button>
          </div>

          {photos.length > 1 ? (
            <>
              <Button
                size="icon"
                variant="secondary"
                aria-label="Foto anterior"
                className="absolute left-3 top-1/2 z-10 -translate-y-1/2 bg-white/10 text-white ring-white/15 hover:bg-white/20 sm:left-5"
                onClick={showPrevious}
              >
                <ChevronLeft className="size-6" />
              </Button>
              <Button
                size="icon"
                variant="secondary"
                aria-label="Foto seguinte"
                className="absolute right-3 top-1/2 z-10 -translate-y-1/2 bg-white/10 text-white ring-white/15 hover:bg-white/20 sm:right-5"
                onClick={showNext}
              >
                <ChevronRight className="size-6" />
              </Button>
            </>
          ) : null}

          <DriveImage
            key={`${active.id}-large`}
            photo={active}
            size="large"
            className="max-h-[92vh] max-w-[94vw] rounded-md object-contain"
          />
          <div className="absolute bottom-4 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-white/75 backdrop-blur">
            {(activeIndex ?? 0) + 1} / {photos.length}
          </div>
        </div>
      ) : null}
    </>
  );
}
