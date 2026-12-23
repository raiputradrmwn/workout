"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { BodyMap } from "@/components/body-map";
import { muscleLoad } from "@/lib/muscles";
import { mediaFor } from "@/lib/exercise-media";

/**
 * Demo video that plays in place. The sandbox has no popup or top-navigation
 * permission, so the player's own links cannot take you to YouTube.
 */
export function ExerciseVideo({
  name,
  className = "",
  big = false,
}: {
  name: string;
  className?: string;
  /** Fill the space instead of keeping 16:9. */
  big?: boolean;
}) {
  const { youtubeEmbed } = mediaFor(name);
  const [playing, setPlaying] = useState(false);

  return (
    <div className={`relative overflow-hidden ${big ? "" : "aspect-video"} ${playing ? "bg-black" : "panel"} ${className}`}>
      {playing && youtubeEmbed ? (
        <iframe
          src={youtubeEmbed}
          title={`${name} demo`}
          className="size-full"
          sandbox="allow-scripts allow-same-origin allow-presentation"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <>
          <BodyMap load={muscleLoad([{ name, sets: 1 }])} label={`Muscles in ${name}`} className={`absolute inset-0 ${big ? "gap-[6%] py-8" : "gap-4 py-3"}`} />
          {youtubeEmbed && (
            <button
              type="button"
              onClick={() => setPlaying(true)}
              aria-label={`Play the ${name} demo`}
              className="absolute inset-0 flex items-end justify-end p-3"
            >
              <span className="flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
                <Play className="size-4 fill-current" strokeWidth={0} /> Watch demo
              </span>
            </button>
          )}
        </>
      )}
    </div>
  );
}
