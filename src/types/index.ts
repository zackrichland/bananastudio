// Database types

export interface Profile {
  id: string;
  display_name: string | null;
  created_at: string;
}

export interface ElementFolder {
  id: string;
  user_id: string;
  name: string;
  created_at: string;
}

export interface Element {
  id: string;
  user_id: string;
  folder_id: string | null;
  name: string;
  created_at: string;
  // Joined data
  images?: ElementImage[];
  folder?: ElementFolder;
}

export interface ElementImage {
  id: string;
  element_id: string;
  user_id: string;
  storage_path: string;
  created_at: string;
  // Computed
  url?: string;
}

export interface Generation {
  id: string;
  user_id: string;
  prompt_text: string;
  aspect_ratio: string;
  preset_key: string | null;
  status: "generating" | "completed" | "failed";
  error_message?: string | null;
  reference_images?: ComposerImage[]; // Stored reference images for recreate
  created_at: string;
  // Joined data
  images?: GenerationImage[];
  elements?: Element[];
}

export interface GenerationImage {
  id: string;
  generation_id: string;
  user_id: string;
  storage_path: string;
  width: number | null;
  height: number | null;
  created_at: string;
  // Computed
  url?: string;
}

// API types

export interface GenerateRequest {
  prompt: string;
  aspectRatio: AspectRatio;
  presetKey: PresetKey | null;
  elementIds: string[];
  referenceImages: string[]; // base64 encoded images
}

export interface GenerateResponse {
  generation: Generation;
  error?: string;
}

// UI types

export type AspectRatio =
  | "1:1"
  | "2:3"
  | "3:2"
  | "3:4"
  | "4:3"
  | "4:5"
  | "5:4"
  | "9:16"
  | "16:9"
  | "21:9";

export type PresetKey =
  | "iphone-ugc"
  | "youtube-thumbnail"
  | "studio-product"
  | "cinematic"
  | null;

export interface Preset {
  key: PresetKey;
  label: string;
  prompt: string;
}

// Attachment shown in composer
export interface ComposerImage {
  id: string;
  base64: string;
  mimeType: string;
  name?: string;
}
