"use client";

import { MediaItem } from "@/lib/types";
import { MediaCard } from "./media-card";
import { FileQuestion } from "lucide-react";

interface MediaGridProps {
  items: MediaItem[];
  onCardClick: (item: MediaItem) => void;
}

export function MediaGrid({ items, onCardClick }: MediaGridProps) {
  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center text-center h-full rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-700 p-12">
        <FileQuestion className="w-16 h-16 text-muted-foreground mb-4" />
        <h3 className="text-xl font-semibold">No Media Found</h3>
        <p className="text-muted-foreground mt-2">
          Try adjusting your search or filters, or add new media.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {items.map((item) => (
        <MediaCard
          key={item.id}
          item={item}
          onClick={() => onCardClick(item)}
        />
      ))}
    </div>
  );
}
