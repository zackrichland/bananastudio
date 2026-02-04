"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AlertCircle, Copy, Download, Loader2, RefreshCw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import type { Generation, GenerationImage } from "@/types";

interface GenerationCardProps {
  generation: Generation & { images: GenerationImage[] };
  onClick: () => void;
  onDelete: () => void;
  onRecreate: () => void;
}

export function GenerationCard({ generation, onClick, onDelete, onRecreate }: GenerationCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorCopied, setErrorCopied] = useState(false);

  const isGenerating = generation.status === "generating";
  const isFailed = generation.status === "failed";
  const image = generation.images?.[0];

  const handleCopyPrompt = async (e: React.MouseEvent) => {
    e.stopPropagation();
    await navigator.clipboard.writeText(generation.prompt_text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = async (e: React.MouseEvent) => {
    e.stopPropagation();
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

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    onDelete();
  };

  const handleRecreate = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRecreate();
  };

  // Calculate aspect ratio for placeholder
  const getAspectRatioClass = () => {
    const ratio = generation.aspect_ratio;
    switch (ratio) {
      case "1:1":
        return "aspect-square";
      case "16:9":
        return "aspect-video";
      case "9:16":
        return "aspect-[9/16]";
      case "4:3":
        return "aspect-[4/3]";
      case "3:4":
        return "aspect-[3/4]";
      case "3:2":
        return "aspect-[3/2]";
      case "2:3":
        return "aspect-[2/3]";
      case "4:5":
        return "aspect-[4/5]";
      case "5:4":
        return "aspect-[5/4]";
      case "21:9":
        return "aspect-[21/9]";
      default:
        return "aspect-video";
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn(
        "relative group cursor-pointer rounded-xl bg-card border transition-all duration-200",
        isGenerating ? "border-transparent" : "border-border",
        isHovered && !isGenerating && "ring-2 ring-primary/50"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
    >
      {/* Glow border when generating */}
      {isGenerating && (
        <div className="absolute -inset-[2px] rounded-xl pointer-events-none z-10">
          <div className="absolute inset-0 glow-border rounded-xl" />
          {/* Inner mask to show only the border */}
          <div className="absolute inset-[2px] bg-card rounded-[10px]" />
        </div>
      )}

      {/* Delete button - always visible on hover */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="secondary"
            size="sm"
            className={cn(
              "absolute top-2 right-2 z-10 h-8 w-8 p-0 bg-black/50 hover:bg-destructive hover:text-destructive-foreground backdrop-blur-sm transition-opacity duration-200",
              isHovered ? "opacity-100" : "opacity-0"
            )}
            onClick={handleDelete}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Delete</TooltipContent>
      </Tooltip>

      {/* Image or Placeholder */}
      <div className={cn("relative w-full overflow-hidden rounded-xl", (isGenerating || isFailed) ? getAspectRatioClass() : "")}>
        {isGenerating ? (
          // Generating placeholder - uses aspect ratio for consistent sizing
          <div className="absolute inset-0 skeleton flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            <span className="text-sm text-muted-foreground font-medium px-3 py-1 rounded-full bg-background/50 backdrop-blur-sm">
              Generating...
            </span>
          </div>
        ) : isFailed ? (
          // Failed state with error details
          <div className="absolute inset-0 bg-destructive/10 flex flex-col items-center justify-center p-3 gap-2">
            <AlertCircle className="h-5 w-5 text-destructive" />
            <span className="text-sm text-destructive font-medium">Generation failed</span>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-7 px-2 text-xs bg-background/50 hover:bg-background border-destructive/30"
                  onClick={async (e) => {
                    e.stopPropagation();
                    const debugInfo = `Generation ID: ${generation.id}\nPrompt: ${generation.prompt_text}\nAspect Ratio: ${generation.aspect_ratio}\nPreset: ${generation.preset_key || "none"}\nCreated: ${generation.created_at}\n\nError:\n${generation.error_message || "(no error message stored - run migration and retry)"}`;
                    await navigator.clipboard.writeText(debugInfo);
                    setErrorCopied(true);
                    setTimeout(() => setErrorCopied(false), 2000);
                  }}
                >
                  <Copy className="h-3 w-3 mr-1" />
                  {errorCopied ? "Copied!" : "Copy Debug Info"}
                </Button>
              </TooltipTrigger>
              {generation.error_message && (
                <TooltipContent side="bottom" className="max-w-sm">
                  <p className="text-xs font-mono whitespace-pre-wrap break-all">
                    {generation.error_message.slice(0, 200)}
                    {generation.error_message.length > 200 && "..."}
                  </p>
                </TooltipContent>
              )}
            </Tooltip>
          </div>
        ) : image?.url ? (
          // Completed image - displays at natural aspect ratio
          <>
            <img
              src={image.url}
              alt={generation.prompt_text}
              className="w-full h-auto block"
              loading="lazy"
            />
            {/* Hover Overlay */}
            <div
              className={cn(
                "absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent transition-opacity duration-200",
                isHovered ? "opacity-100" : "opacity-0"
              )}
            >
              {/* Prompt snippet */}
              <div className="absolute bottom-0 left-0 right-0 p-3">
                <p className="text-sm text-white/90 line-clamp-2 mb-2">
                  {generation.prompt_text}
                </p>

                {/* Action buttons */}
                <div className="flex gap-2">
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="h-8 px-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm"
                        onClick={handleRecreate}
                      >
                        <RefreshCw className="h-3.5 w-3.5" />
                        <span className="ml-1.5 text-xs">Recreate</span>
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Load prompt and images into composer</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="h-8 px-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm"
                        onClick={handleCopyPrompt}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>{copied ? "Copied!" : "Copy prompt"}</TooltipContent>
                  </Tooltip>

                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant="secondary"
                        size="sm"
                        className="h-8 px-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm"
                        onClick={handleDownload}
                      >
                        <Download className="h-3.5 w-3.5" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Download image</TooltipContent>
                  </Tooltip>
                </div>
              </div>
            </div>
          </>
        ) : null}
      </div>
    </motion.div>
  );
}
