"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Element, ElementImage } from "@/types";

interface ElementCardProps {
  element: Element & { images: ElementImage[] };
  isSelected: boolean;
  onClick: () => void;
  onDelete: () => void;
}

export function ElementCard({
  element,
  isSelected,
  onClick,
  onDelete,
}: ElementCardProps) {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        "relative group cursor-pointer rounded-xl border-2 transition-all duration-200 overflow-hidden",
        isSelected
          ? "border-primary bg-primary/5"
          : "border-border hover:border-muted-foreground/50 bg-card"
      )}
    >
      {/* Thumbnail grid */}
      <div className="aspect-square p-2">
        {element.images.length > 0 ? (
          <div className="grid grid-cols-2 gap-1 h-full">
            {element.images.slice(0, 4).map((img, index) => (
              <div
                key={img.id}
                className={cn(
                  "rounded-md overflow-hidden bg-muted",
                  element.images.length === 1 && "col-span-2 row-span-2",
                  element.images.length === 2 && "row-span-2",
                  element.images.length === 3 && index === 0 && "row-span-2"
                )}
              >
                <img
                  src={img.url}
                  alt=""
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        ) : (
          <div className="h-full flex items-center justify-center bg-muted rounded-md">
            <span className="text-muted-foreground text-sm">No images</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="px-3 pb-3">
        <div className="flex items-center justify-between">
          <span className="font-medium truncate">@{element.name}</span>
          <span className="text-xs text-muted-foreground">
            {element.images.length} img{element.images.length !== 1 && "s"}
          </span>
        </div>
      </div>

      {/* Delete button (on hover) */}
      <Button
        variant="destructive"
        size="icon"
        className="absolute top-2 right-2 h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"
        onClick={handleDelete}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}
