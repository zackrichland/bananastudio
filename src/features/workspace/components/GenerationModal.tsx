"use client";

import { Copy, Download, X, Calendar, Ratio, Sparkles, RefreshCw } from "lucide-react";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { PRESETS } from "../utils/presets";
import type { Generation, GenerationImage, PresetKey } from "@/types";

interface GenerationModalProps {
  generation: (Generation & { images: GenerationImage[] }) | null;
  open: boolean;
  onClose: () => void;
  onRecreate: (generation: Generation & { images: GenerationImage[] }) => void;
}

export function GenerationModal({
  generation,
  open,
  onClose,
  onRecreate,
}: GenerationModalProps) {
  const [copied, setCopied] = useState(false);

  if (!generation) return null;

  const image = generation.images?.[0];
  const preset = generation.preset_key
    ? PRESETS[generation.preset_key as NonNullable<PresetKey>]
    : null;

  const handleCopyPrompt = async () => {
    await navigator.clipboard.writeText(generation.prompt_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async () => {
    if (!image?.url) return;

    const response = await fetch(image.url);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `banana-studio-${generation.id}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleRecreate = () => {
    onRecreate(generation);
    onClose();
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden p-0">
        <div className="flex flex-col md:flex-row h-full max-h-[90vh]">
          {/* Image section */}
          <div className="flex-1 bg-black/50 flex items-center justify-center p-4 min-h-[300px]">
            {image?.url ? (
              <img
                src={image.url}
                alt={generation.prompt_text}
                className="max-w-full max-h-[60vh] object-contain rounded-lg"
              />
            ) : (
              <div className="text-muted-foreground">No image available</div>
            )}
          </div>

          {/* Details section */}
          <div className="w-full md:w-80 p-6 overflow-y-auto border-t md:border-t-0 md:border-l border-border">
            <DialogHeader className="mb-4">
              <DialogTitle className="text-lg">Generation Details</DialogTitle>
            </DialogHeader>

            {/* Actions */}
            <div className="flex flex-col gap-2 mb-6">
              <Button
                variant="default"
                size="sm"
                className="w-full"
                onClick={handleRecreate}
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Recreate
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  onClick={handleCopyPrompt}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  {copied ? "Copied!" : "Copy Prompt"}
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  className="flex-1"
                  onClick={handleDownload}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Download
                </Button>
              </div>
            </div>

            {/* Prompt */}
            <div className="mb-6">
              <h3 className="text-sm font-medium text-muted-foreground mb-2">
                Prompt
              </h3>
              <p className="text-sm leading-relaxed">{generation.prompt_text}</p>
            </div>

            {/* Metadata */}
            <div className="space-y-3">
              <div className="flex items-center gap-2 text-sm">
                <Ratio className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Aspect Ratio:</span>
                <span>{generation.aspect_ratio}</span>
              </div>

              {preset && (
                <div className="flex items-center gap-2 text-sm">
                  <Sparkles className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Preset:</span>
                  <span>{preset.label}</span>
                </div>
              )}

              <div className="flex items-center gap-2 text-sm">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Created:</span>
                <span>{formatDate(generation.created_at)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 z-10"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Close</span>
        </button>
      </DialogContent>
    </Dialog>
  );
}
