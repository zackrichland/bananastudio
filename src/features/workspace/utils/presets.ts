import type { Preset, PresetKey } from "@/types";

export const PRESETS: Record<NonNullable<PresetKey>, Preset> = {
  "iphone-ugc": {
    key: "iphone-ugc",
    label: "iPhone UGC Photo (Realistic)",
    prompt:
      "Shot on iPhone, natural lighting, candid moment, authentic UGC style, slight motion blur acceptable, warm tones, casual composition, real and unpolished feel",
  },
  "youtube-thumbnail": {
    key: "youtube-thumbnail",
    label: "YouTube Thumbnail (Bold Text)",
    prompt:
      "YouTube thumbnail style, bold dramatic composition, high contrast, vibrant saturated colors, space for text overlay, expressive facial expression if person present, eye-catching, attention-grabbing, clickbait aesthetic but tasteful",
  },
  "studio-product": {
    key: "studio-product",
    label: "Studio Product Shot",
    prompt:
      "Professional product photography, clean white or gradient background, perfect studio lighting, sharp focus throughout, commercial quality, minimalist composition, no distractions, hero shot",
  },
  cinematic: {
    key: "cinematic",
    label: "Cinematic",
    prompt:
      "Cinematic film still, anamorphic lens look, shallow depth of field, dramatic lighting with strong shadows, movie color grading, widescreen composition, atmospheric and moody, storytelling moment captured",
  },
};

export const PRESET_LIST = Object.values(PRESETS);

export function getPresetByKey(key: PresetKey): Preset | null {
  if (!key) return null;
  return PRESETS[key] || null;
}

export function buildFinalPrompt(
  userPrompt: string,
  presetKey: PresetKey
): string {
  if (!presetKey) return userPrompt;

  const preset = getPresetByKey(presetKey);
  if (!preset) return userPrompt;

  // Append preset style instructions to the user prompt
  // The preset prompt is added as style guidance
  return `${userPrompt}\n\nStyle: ${preset.prompt}`;
}
