"use client";

import { useState, useCallback } from "react";
import { SearchBar } from "@/features/workspace/components/SearchBar";
import { GenerationGrid } from "@/features/workspace/components/GenerationGrid";
import { GenerationModal } from "@/features/workspace/components/GenerationModal";
import { PromptComposer } from "@/features/workspace/components/PromptComposer";
import { AppleGlowOverlay } from "@/features/workspace/components/AppleGlowOverlay";
import { ElementsModal } from "@/features/elements/components/ElementsModal";
import { useGenerations } from "@/features/workspace/hooks/useGenerations";
import { useElements } from "@/features/elements/hooks/useElements";
import type {
  Generation,
  GenerationImage,
  AspectRatio,
  PresetKey,
  ComposerImage,
} from "@/types";

// Recreate data to populate the composer
interface RecreateData {
  prompt: string;
  aspectRatio: AspectRatio;
  presetKey: PresetKey;
  referenceImages: ComposerImage[];
}

export default function WorkspacePage() {
  // State
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedGeneration, setSelectedGeneration] = useState<
    (Generation & { images: GenerationImage[] }) | null
  >(null);
  const [showElementsModal, setShowElementsModal] = useState(false);
  const [generationTrigger, setGenerationTrigger] = useState(0);
  const [recreateData, setRecreateData] = useState<RecreateData | null>(null);

  // Hooks
  const {
    generations,
    addOptimisticGeneration,
    updateGeneration,
    deleteGeneration,
    searchGenerations,
  } = useGenerations();

  const {
    elements,
    folders,
    createElement,
    deleteElement,
    addImageToElement,
    removeImageFromElement,
    createFolder,
    deleteFolder,
  } = useElements();

  // Filter generations by search
  const filteredGenerations = searchQuery
    ? searchGenerations(searchQuery)
    : generations;

  // Handle generation
  const handleGenerate = useCallback(
    async (data: {
      prompt: string;
      aspectRatio: AspectRatio;
      presetKey: PresetKey;
      referenceImages: ComposerImage[];
      elementNames: string[];
    }) => {
      const { prompt, aspectRatio, presetKey, referenceImages, elementNames } =
        data;

      // Create optimistic generation
      const optimisticId = crypto.randomUUID();
      const optimisticGeneration = {
        id: optimisticId,
        user_id: "",
        prompt_text: prompt,
        aspect_ratio: aspectRatio,
        preset_key: presetKey,
        status: "generating" as const,
        created_at: new Date().toISOString(),
        images: [],
      };

      addOptimisticGeneration(optimisticGeneration);
      setGenerationTrigger(prev => prev + 1);

      try {
        const response = await fetch("/api/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            prompt,
            aspectRatio,
            presetKey,
            elementNames,
            referenceImages: referenceImages.map((img) => ({
              base64: img.base64,
              mimeType: img.mimeType,
            })),
          }),
        });

        const result = await response.json();

        if (response.ok && result.generation) {
          // Update the optimistic generation with real data
          updateGeneration(optimisticId, {
            ...result.generation,
            id: result.generation.id,
          });
        } else {
          // Mark as failed with error details
          const errorMessage = `API Error (${response.status}): ${result.error || "Unknown error"}${result.details ? `\n\nDetails:\n${result.details}` : ""}`;
          updateGeneration(optimisticId, {
            status: "failed",
            error_message: errorMessage,
          });
        }
      } catch (error) {
        console.error("Generation error:", error);
        updateGeneration(optimisticId, {
          status: "failed",
          error_message: `Network/Client Error: ${error instanceof Error ? error.message : String(error)}`,
        });
      }
    },
    [addOptimisticGeneration, updateGeneration]
  );

  // Handle recreate - populate the composer with generation data
  const handleRecreate = useCallback(
    (generation: Generation & { images: GenerationImage[] }) => {
      setRecreateData({
        prompt: generation.prompt_text,
        aspectRatio: (generation.aspect_ratio as AspectRatio) || "16:9",
        presetKey: (generation.preset_key as PresetKey) || null,
        referenceImages: generation.reference_images || [],
      });
      // Close the modal if open
      setSelectedGeneration(null);
    },
    []
  );

  // Clear recreate data after it's been consumed
  const handleRecreateConsumed = useCallback(() => {
    setRecreateData(null);
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Apple Glow Overlay - triggers on each new generation */}
      <AppleGlowOverlay generationTrigger={generationTrigger} />

      {/* Header */}
      <header className="flex items-center justify-between px-4 md:px-8 py-4 border-b border-border/50">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-yellow-400 to-yellow-500 flex items-center justify-center shadow-md">
            <span className="text-lg">🍌</span>
          </div>
          <h1 className="text-lg font-semibold">Banana Studio</h1>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-md mx-4">
          <SearchBar value={searchQuery} onChange={setSearchQuery} />
        </div>

        {/* Spacer for balance */}
        <div className="w-9" />
      </header>

      {/* Main content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Generation grid */}
        <GenerationGrid
          generations={filteredGenerations}
          onCardClick={setSelectedGeneration}
          onDelete={deleteGeneration}
          onRecreate={handleRecreate}
        />

        {/* Prompt composer */}
        <PromptComposer
          onGenerate={handleGenerate}
          onOpenElements={() => setShowElementsModal(true)}
          elements={elements}
          initialPrompt={recreateData?.prompt}
          initialAspectRatio={recreateData?.aspectRatio}
          initialPresetKey={recreateData?.presetKey}
          initialReferenceImages={recreateData?.referenceImages}
          onRecreateConsumed={handleRecreateConsumed}
        />
      </main>

      {/* Generation modal */}
      <GenerationModal
        generation={selectedGeneration}
        open={!!selectedGeneration}
        onClose={() => setSelectedGeneration(null)}
        onRecreate={handleRecreate}
      />

      {/* Elements modal */}
      <ElementsModal
        open={showElementsModal}
        onClose={() => setShowElementsModal(false)}
        elements={elements}
        folders={folders}
        onCreate={createElement}
        onDelete={deleteElement}
        onAddImage={addImageToElement}
        onRemoveImage={removeImageFromElement}
        onCreateFolder={createFolder}
        onDeleteFolder={deleteFolder}
      />
    </div>
  );
}
