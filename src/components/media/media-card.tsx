"use client"

import Image from "next/image";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { MediaItem } from "@/lib/types";

interface MediaCardProps {
  item: MediaItem;
  onClick: () => void;
}

export function MediaCard({ item, onClick }: MediaCardProps) {
  return (
    <Card
      className="overflow-hidden cursor-pointer group transition-all hover:shadow-lg hover:-translate-y-1"
      onClick={onClick}
    >
      <CardContent className="p-0 aspect-video relative">
        <Image
          src={item.url}
          alt={item.name}
          fill
          sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          className="object-cover transition-transform group-hover:scale-105"
          data-ai-hint={item.imageHint}
        />
      </CardContent>
      <CardFooter className="p-3">
        <p className="font-medium text-sm truncate">{item.name}</p>
      </CardFooter>
    </Card>
  );
}
