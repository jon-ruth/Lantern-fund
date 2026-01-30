"use client";

import { useEffect, useState } from "react";
import { generateLanternSVG, generateTraits, LanternTraits } from "@/lib/lanternGenerator";

interface LanternPreviewProps {
  tokenId: number;
  size?: "sm" | "md" | "lg";
  showTraits?: boolean;
  animated?: boolean;
}

export function LanternPreview({
  tokenId,
  size = "md",
  showTraits = false,
  animated = true,
}: LanternPreviewProps) {
  const [svg, setSvg] = useState<string>("");
  const [traits, setTraits] = useState<LanternTraits | null>(null);

  useEffect(() => {
    const generatedSvg = generateLanternSVG(tokenId);
    setSvg(generatedSvg);
    setTraits(generateTraits(tokenId));
  }, [tokenId]);

  const sizeClasses = {
    sm: "w-32 h-40",
    md: "w-48 h-60",
    lg: "w-64 h-80",
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <div
        className={`${sizeClasses[size]} ${animated ? "animate-float" : ""} lantern-glow rounded-xl overflow-hidden`}
        dangerouslySetInnerHTML={{ __html: svg }}
      />
      {showTraits && traits && (
        <div className="grid grid-cols-2 gap-2 text-sm">
          <div className="text-gray-400">Body:</div>
          <div className="flex items-center gap-2">
            <div
              className="w-4 h-4 rounded-full"
              style={{ backgroundColor: traits.bodyColor }}
            />
            {traits.bodyColor}
          </div>
          <div className="text-gray-400">Glow:</div>
          <div>{traits.glowColor}</div>
          <div className="text-gray-400">Pattern:</div>
          <div className="capitalize">{traits.pattern}</div>
          <div className="text-gray-400">Decoration:</div>
          <div className="capitalize">{traits.decoration}</div>
          <div className="text-gray-400">Handle:</div>
          <div className="capitalize">{traits.handleStyle}</div>
        </div>
      )}
    </div>
  );
}

interface LanternGalleryProps {
  startId: number;
  count: number;
}

export function LanternGallery({ startId, count }: LanternGalleryProps) {
  const tokenIds = Array.from({ length: count }, (_, i) => startId + i);

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {tokenIds.map((id) => (
        <div key={id} className="card flex flex-col items-center p-4">
          <LanternPreview tokenId={id} size="sm" animated={false} />
          <p className="mt-2 text-sm text-gray-400">#{id}</p>
        </div>
      ))}
    </div>
  );
}
