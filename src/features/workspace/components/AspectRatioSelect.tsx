"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { AspectRatio } from "@/types";

const ASPECT_RATIOS: { value: AspectRatio; label: string }[] = [
  { value: "1:1", label: "1:1" },
  { value: "2:3", label: "2:3" },
  { value: "3:2", label: "3:2" },
  { value: "3:4", label: "3:4" },
  { value: "4:3", label: "4:3" },
  { value: "4:5", label: "4:5" },
  { value: "5:4", label: "5:4" },
  { value: "9:16", label: "9:16" },
  { value: "16:9", label: "16:9" },
  { value: "21:9", label: "21:9" },
];

function AspectRatioPreview({ ratio }: { ratio: string }) {
  const [w, h] = ratio.split(":").map(Number);
  const maxSize = 16;

  let width: number;
  let height: number;

  if (w > h) {
    width = maxSize;
    height = (h / w) * maxSize;
  } else {
    height = maxSize;
    width = (w / h) * maxSize;
  }

  return (
    <div
      className="border-2 rounded-[1px]"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        borderColor: "#fbbf24",
      }}
    />
  );
}

interface AspectRatioSelectProps {
  value: AspectRatio;
  onChange: (value: AspectRatio) => void;
}

export function AspectRatioSelect({
  value,
  onChange,
}: AspectRatioSelectProps) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-auto gap-2 border-transparent bg-transparent hover:bg-secondary/50 focus:ring-0 focus:ring-offset-0">
        <div className="flex items-center gap-2">
          <AspectRatioPreview ratio={value} />
          <span>{value}</span>
        </div>
      </SelectTrigger>
      <SelectContent>
        {ASPECT_RATIOS.map((ratio) => (
          <SelectItem key={ratio.value} value={ratio.value}>
            <div className="flex items-center gap-2">
              <AspectRatioPreview ratio={ratio.value} />
              <span>{ratio.label}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
