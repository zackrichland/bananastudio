"use client";

import { AnimatePresence } from "framer-motion";
import { GenerationCard } from "./GenerationCard";
import type { Generation, GenerationImage } from "@/types";

interface GenerationGridProps {
  generations: (Generation & { images: GenerationImage[] })[];
  onCardClick: (generation: Generation & { images: GenerationImage[] }) => void;
  onDelete: (id: string) => void;
  onRecreate: (generation: Generation & { images: GenerationImage[] }) => void;
}

export function GenerationGrid({
  generations,
  onCardClick,
  onDelete,
  onRecreate,
}: GenerationGridProps) {
  if (generations.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
        {/* Logo and title - centered like login page */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center mb-4 shadow-lg">
          <span className="text-3xl">🍌</span>
        </div>
        <h2 className="text-2xl font-semibold mb-2">Banana Studio</h2>
        <p className="text-muted-foreground max-w-md">
          Type a prompt below to generate your first image
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-8 py-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 items-start">
        <AnimatePresence mode="popLayout">
          {generations.map((generation) => (
            <GenerationCard
              key={generation.id}
              generation={generation}
              onClick={() => onCardClick(generation)}
              onDelete={() => onDelete(generation.id)}
              onRecreate={() => onRecreate(generation)}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
