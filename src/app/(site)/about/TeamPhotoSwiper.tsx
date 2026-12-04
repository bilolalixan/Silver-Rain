"use client";

import Image from "next/image";
import { useTeamPhotos } from "@/lib/useTeamPhotos";

const GAP = 12; // px — must match margin-right below

export default function TeamPhotoSwiper() {
  const photos = useTeamPhotos();

  if (!photos) return null;

  const items = [...photos, ...photos];

  return (
    <div className="overflow-hidden">
      <div
        className="flex"
        style={{ animation: `team-scroll ${photos.length * 5}s linear infinite` }}
      >
        {items.map((src, i) => (
          <div
            key={i}
            className="relative aspect-[4/5] w-[180px] md:w-[220px] shrink-0 overflow-hidden rounded-[8px] bg-[#E6E6E6]"
            style={{ marginRight: GAP }}
          >
            <Image
              src={src}
              alt=""
              fill
              className="object-cover"
              sizes="220px"
            />
          </div>
        ))}
      </div>

      <style>{`
        @keyframes team-scroll {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
