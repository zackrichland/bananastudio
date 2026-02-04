"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ImagePlus,
  Send,
  X,
  Boxes,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AspectRatioSelect } from "./AspectRatioSelect";
import { PresetSelect } from "./PresetSelect";
import {
  getElementMentionAtCursor,
  insertElementMention,
} from "../utils/parseElements";
import { cn } from "@/lib/utils";
import type { AspectRatio, PresetKey, Element, ComposerImage } from "@/types";

interface PromptComposerProps {
  onGenerate: (data: {
    prompt: string;
    aspectRatio: AspectRatio;
    presetKey: PresetKey;
    referenceImages: ComposerImage[];
    elementNames: string[];
  }) => void;
  onOpenElements: () => void;
  elements: Element[];
  // For recreate functionality
  initialPrompt?: string;
  initialAspectRatio?: AspectRatio;
  initialPresetKey?: PresetKey;
  initialReferenceImages?: ComposerImage[];
  onRecreateConsumed?: () => void;
}

export function PromptComposer({
  onGenerate,
  onOpenElements,
  elements,
  initialPrompt,
  initialAspectRatio,
  initialPresetKey,
  initialReferenceImages,
  onRecreateConsumed,
}: PromptComposerProps) {
  const [prompt, setPrompt] = useState("");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("16:9");
  const [presetKey, setPresetKey] = useState<PresetKey>(null);
  const [referenceImages, setReferenceImages] = useState<ComposerImage[]>([]);
  const [showAutocomplete, setShowAutocomplete] = useState(false);
  const [autocompleteQuery, setAutocompleteQuery] = useState("");
  const [autocompleteStart, setAutocompleteStart] = useState(0);
  const [selectedAutocompleteIndex, setSelectedAutocompleteIndex] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filter elements for autocomplete
  const filteredElements = elements.filter((el) =>
    el.name.toLowerCase().includes(autocompleteQuery.toLowerCase())
  );

  // Handle recreate: populate form when initial values are provided
  useEffect(() => {
    if (initialPrompt !== undefined) {
      setPrompt(initialPrompt);
      if (initialAspectRatio) setAspectRatio(initialAspectRatio);
      if (initialPresetKey !== undefined) setPresetKey(initialPresetKey);
      if (initialReferenceImages) setReferenceImages(initialReferenceImages);
      // Focus the textarea
      setTimeout(() => textareaRef.current?.focus(), 100);
      // Notify that recreate data has been consumed
      onRecreateConsumed?.();
    }
  }, [initialPrompt, initialAspectRatio, initialPresetKey, initialReferenceImages, onRecreateConsumed]);

  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = "auto";
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  }, [prompt]);

  // Handle paste for images
  useEffect(() => {
    const handlePaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of items) {
        if (item.type.startsWith("image/")) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) {
            addImageFile(file);
          }
        }
      }
    };

    document.addEventListener("paste", handlePaste);
    return () => document.removeEventListener("paste", handlePaste);
  }, []);

  // Add image from file
  const addImageFile = useCallback(async (file: File) => {
    if (referenceImages.length >= 4) return; // Max 4 reference images

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      setReferenceImages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          base64,
          mimeType: file.type,
          name: file.name,
        },
      ]);
    };
    reader.readAsDataURL(file);
  }, [referenceImages.length]);

  // Handle file input change
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (const file of files) {
      if (file.type.startsWith("image/")) {
        addImageFile(file);
      }
    }

    // Reset input
    e.target.value = "";
  };

  // Remove reference image
  const removeImage = (id: string) => {
    setReferenceImages((prev) => prev.filter((img) => img.id !== id));
  };

  // Handle prompt input change
  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    const cursorPos = e.target.selectionStart;

    setPrompt(value);

    // Check for @ mention
    const mention = getElementMentionAtCursor(value, cursorPos);
    if (mention) {
      setShowAutocomplete(true);
      setAutocompleteQuery(mention.query);
      setAutocompleteStart(mention.start);
      setSelectedAutocompleteIndex(0);
    } else {
      setShowAutocomplete(false);
    }
  };

  // Handle autocomplete selection
  const selectElement = (element: Element) => {
    const cursorPos = textareaRef.current?.selectionStart || 0;
    const { newText, newCursorPosition } = insertElementMention(
      prompt,
      autocompleteStart,
      cursorPos,
      element.name
    );

    setPrompt(newText);
    setShowAutocomplete(false);

    // Set cursor position after a tick
    setTimeout(() => {
      textareaRef.current?.setSelectionRange(
        newCursorPosition,
        newCursorPosition
      );
      textareaRef.current?.focus();
    }, 0);
  };

  // Handle keyboard navigation in autocomplete
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showAutocomplete) {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        handleGenerate();
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setSelectedAutocompleteIndex((prev) =>
          Math.min(prev + 1, filteredElements.length - 1)
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedAutocompleteIndex((prev) => Math.max(prev - 1, 0));
        break;
      case "Enter":
      case "Tab":
        e.preventDefault();
        if (filteredElements[selectedAutocompleteIndex]) {
          selectElement(filteredElements[selectedAutocompleteIndex]);
        }
        break;
      case "Escape":
        setShowAutocomplete(false);
        break;
    }
  };

  // Handle generate
  const handleGenerate = () => {
    if (!prompt.trim()) return;

    // Extract element names from prompt
    const elementNameRegex = /@([A-Za-z][A-Za-z0-9_-]*)/g;
    const elementNames: string[] = [];
    let match;
    while ((match = elementNameRegex.exec(prompt)) !== null) {
      elementNames.push(match[1]);
    }

    onGenerate({
      prompt: prompt.trim(),
      aspectRatio,
      presetKey,
      referenceImages,
      elementNames,
    });
  };

  // Handle drag and drop
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const files = e.dataTransfer.files;
    for (const file of files) {
      if (file.type.startsWith("image/")) {
        addImageFile(file);
      }
    }
  };

  return (
    <div className="sticky bottom-0 left-0 right-0 p-4 md:p-6 bg-gradient-to-t from-background via-background to-transparent">
      <div
        className="max-w-3xl mx-auto relative"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="relative bg-card border border-border rounded-2xl shadow-xl overflow-hidden">
          {/* Reference images preview */}
          <AnimatePresence>
            {referenceImages.length > 0 && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="flex gap-2 p-3 border-b border-border overflow-x-auto"
              >
                {referenceImages.map((img) => (
                  <div
                    key={img.id}
                    className="relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden group"
                  >
                    <img
                      src={`data:${img.mimeType};base64,${img.base64}`}
                      alt="Reference"
                      className="w-full h-full object-cover"
                    />
                    <button
                      onClick={() => removeImage(img.id)}
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                    >
                      <X className="h-4 w-4 text-white" />
                    </button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Autocomplete dropdown */}
          <AnimatePresence>
            {showAutocomplete && filteredElements.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-full left-0 right-0 mb-2 bg-popover border border-border rounded-xl shadow-xl overflow-hidden max-h-48 overflow-y-auto z-10"
              >
                {filteredElements.map((element, index) => (
                  <button
                    key={element.id}
                    onClick={() => selectElement(element)}
                    className={cn(
                      "w-full px-4 py-2 text-left flex items-center gap-3 hover:bg-accent transition-colors",
                      index === selectedAutocompleteIndex && "bg-accent"
                    )}
                  >
                    {/* Element preview thumbnail */}
                    <div className="w-8 h-8 rounded bg-muted flex-shrink-0 overflow-hidden">
                      {element.images?.[0]?.url ? (
                        <img
                          src={element.images[0].url}
                          alt={element.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                          ?
                        </div>
                      )}
                    </div>
                    <div>
                      <span className="font-medium">@{element.name}</span>
                      <span className="text-muted-foreground text-sm ml-2">
                        {element.images?.length || 0} images
                      </span>
                    </div>
                  </button>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Main input area */}
          <div className="p-3">
            <textarea
              ref={textareaRef}
              value={prompt}
              onChange={handlePromptChange}
              onKeyDown={handleKeyDown}
              placeholder="Describe the image you want to create... Use @ElementName to include elements"
              className="w-full bg-transparent resize-none outline-none text-foreground placeholder:text-muted-foreground min-h-[24px] max-h-[200px]"
              rows={1}
            />
          </div>

          {/* Bottom toolbar */}
          <div className="flex items-center justify-between gap-2 px-3 pb-3">
            <div className="flex items-center gap-1">
              {/* Add images */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={referenceImages.length >= 4}
                  >
                    <ImagePlus className="h-4 w-4" />
                    <span className="ml-1.5 text-xs hidden sm:inline">
                      Add images
                    </span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Add reference images (max 4)</TooltipContent>
              </Tooltip>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleFileChange}
                className="hidden"
              />

              {/* Aspect ratio */}
              <AspectRatioSelect
                value={aspectRatio}
                onChange={setAspectRatio}
              />

              {/* Preset */}
              <PresetSelect value={presetKey} onChange={setPresetKey} />

              {/* Elements */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 px-2"
                    onClick={onOpenElements}
                  >
                    <Boxes className="h-4 w-4" />
                    <span className="ml-1.5 text-xs hidden sm:inline">
                      Elements
                    </span>
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Manage reusable elements</TooltipContent>
              </Tooltip>
            </div>

            {/* Generate button */}
            <Button
              onClick={handleGenerate}
              disabled={!prompt.trim()}
              className="h-9 px-4"
            >
              <Send className="h-4 w-4 mr-2" />
              Generate
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
