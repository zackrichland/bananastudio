"use client";

import { Sparkles } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PRESET_LIST } from "../utils/presets";
import type { PresetKey } from "@/types";

interface PresetSelectProps {
  value: PresetKey;
  onChange: (value: PresetKey) => void;
}

export function PresetSelect({ value, onChange }: PresetSelectProps) {
  return (
    <Select
      value={value || "none"}
      onValueChange={(v) => onChange(v === "none" ? null : (v as PresetKey))}
    >
      <SelectTrigger className="w-auto gap-2 border-transparent bg-transparent hover:bg-secondary/50 focus:ring-0 focus:ring-offset-0">
        <Sparkles className="h-4 w-4 text-muted-foreground" />
        <SelectValue placeholder="Style" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="none">No preset</SelectItem>
        {PRESET_LIST.map((preset) => (
          <SelectItem key={preset.key} value={preset.key!}>
            {preset.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
