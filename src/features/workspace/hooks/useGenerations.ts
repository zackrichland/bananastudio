"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { ANON_USER_ID } from "@/lib/constants";
import type { Generation, GenerationImage } from "@/types";

interface GenerationWithImages extends Generation {
  images: GenerationImage[];
}

export function useGenerations() {
  const [generations, setGenerations] = useState<GenerationWithImages[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const fetchGenerations = useCallback(async () => {
    setLoading(true);
    setError(null);

    const { data: generationsData, error: genError } = await supabase
      .from("generations")
      .select(
        `
        *,
        images:generation_images(*)
      `
      )
      .eq("user_id", ANON_USER_ID)
      .order("created_at", { ascending: false });

    if (genError) {
      setError(genError.message);
      setLoading(false);
      return;
    }

    // Add public URLs to images
    const withUrls = (generationsData || []).map((gen) => ({
      ...gen,
      images: (gen.images || []).map((img: GenerationImage) => ({
        ...img,
        url: supabase.storage.from("generations").getPublicUrl(img.storage_path)
          .data.publicUrl,
      })),
    }));

    setGenerations(withUrls as GenerationWithImages[]);
    setLoading(false);
  }, [supabase]);

  // Add optimistic generation (placeholder)
  const addOptimisticGeneration = useCallback(
    (generation: GenerationWithImages) => {
      setGenerations((prev) => [generation, ...prev]);
    },
    []
  );

  // Update generation (when completed)
  const updateGeneration = useCallback(
    (id: string, updates: Partial<GenerationWithImages>) => {
      setGenerations((prev) =>
        prev.map((gen) => (gen.id === id ? { ...gen, ...updates } : gen))
      );
    },
    []
  );

  // Remove generation from local state
  const removeGeneration = useCallback((id: string) => {
    setGenerations((prev) => prev.filter((gen) => gen.id !== id));
  }, []);

  // Delete generation (API call + local state)
  const deleteGeneration = useCallback(
    async (id: string) => {
      // Optimistically remove from UI
      setGenerations((prev) => prev.filter((gen) => gen.id !== id));

      try {
        const response = await fetch(`/api/generations/${id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          // Refetch to restore state on error
          fetchGenerations();
          throw new Error("Failed to delete generation");
        }
      } catch (error) {
        console.error("Delete error:", error);
        // Refetch to restore state
        fetchGenerations();
      }
    },
    [fetchGenerations]
  );

  // Search/filter generations
  const searchGenerations = useCallback(
    (query: string) => {
      if (!query.trim()) {
        return generations;
      }

      const lowerQuery = query.toLowerCase();
      return generations.filter((gen) =>
        gen.prompt_text.toLowerCase().includes(lowerQuery)
      );
    },
    [generations]
  );

  // Initial fetch
  useEffect(() => {
    fetchGenerations();
  }, [fetchGenerations]);

  // Subscribe to realtime updates
  useEffect(() => {
    const channel = supabase
      .channel("generations-changes")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "generations",
        },
        () => {
          // Refetch on any change
          fetchGenerations();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase, fetchGenerations]);

  return {
    generations,
    loading,
    error,
    fetchGenerations,
    addOptimisticGeneration,
    updateGeneration,
    removeGeneration,
    deleteGeneration,
    searchGenerations,
  };
}
