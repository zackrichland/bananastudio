import { NextRequest, NextResponse } from "next/server";
import { buildFinalPrompt } from "@/features/workspace/utils/presets";
import { createClient } from "@/lib/supabase/server";
import { ANON_USER_ID } from "@/lib/constants";
import type { AspectRatio, PresetKey } from "@/types";

const GEMINI_API_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image-preview:generateContent";

interface GenerateRequestBody {
  prompt: string;
  aspectRatio: AspectRatio;
  presetKey: PresetKey;
  elementNames: string[];
  referenceImages: {
    base64: string;
    mimeType: string;
  }[];
}

export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body: GenerateRequestBody = await request.json();
    const { prompt, aspectRatio, presetKey, referenceImages } = body;

    if (!prompt?.trim()) {
      return NextResponse.json(
        { error: "Prompt is required" },
        { status: 400 }
      );
    }

    const supabase = await createClient();

    // Create generation record in DB with status 'generating'
    // Store reference images for recreate functionality
    const { data: generationRecord, error: insertError } = await supabase
      .from("generations")
      .insert({
        user_id: ANON_USER_ID,
        prompt_text: prompt,
        aspect_ratio: aspectRatio || "16:9",
        preset_key: presetKey,
        status: "generating",
        reference_images: referenceImages.map((img, i) => ({
          id: crypto.randomUUID(),
          base64: img.base64,
          mimeType: img.mimeType,
          name: `Reference ${i + 1}`,
        })),
      })
      .select()
      .single();

    if (insertError) {
      console.error("Failed to create generation record:", insertError);
      return NextResponse.json(
        { error: "Failed to create generation record", details: JSON.stringify(insertError) },
        { status: 500 }
      );
    }

    const generationId = generationRecord.id;

    // Collect images to attach (only reference images for now, no Supabase)
    const imageParts: { inline_data: { mime_type: string; data: string } }[] =
      [];

    // Add reference images from the request (up to 4)
    for (const refImg of referenceImages.slice(0, 4)) {
      imageParts.push({
        inline_data: {
          mime_type: refImg.mimeType,
          data: refImg.base64,
        },
      });
    }

    // Cap total images at 8
    const finalImageParts = imageParts.slice(0, 8);

    // Build final prompt with preset
    const finalPrompt = buildFinalPrompt(prompt, presetKey);

    // Build request parts
    const parts: (
      | { text: string }
      | { inline_data: { mime_type: string; data: string } }
    )[] = [{ text: finalPrompt }, ...finalImageParts];

    // Call Gemini API
    const geminiResponse = await fetch(
      `${GEMINI_API_URL}?key=${process.env.GEMINI_API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts,
            },
          ],
          generationConfig: {
            responseModalities: ["TEXT", "IMAGE"],
          },
          safetySettings: [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" },
          ],
        }),
      }
    );

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error("Gemini API error:", errorText);

      // Parse error details for better debug info
      let errorMessage = `Gemini API Error (${geminiResponse.status}): `;
      try {
        const errorJson = JSON.parse(errorText);
        errorMessage += JSON.stringify(errorJson, null, 2);
      } catch {
        errorMessage += errorText;
      }

      // Update generation status to failed with error details
      await supabase
        .from("generations")
        .update({ status: "failed", error_message: errorMessage })
        .eq("id", generationId);

      return NextResponse.json(
        { error: "Image generation failed", details: errorText, generationId },
        { status: 500 }
      );
    }

    const geminiData = await geminiResponse.json();

    // Extract generated image from response
    let generatedImageBase64: string | null = null;
    let generatedImageMimeType = "image/png";

    const candidates = geminiData.candidates || [];
    for (const candidate of candidates) {
      const content = candidate.content;
      if (content?.parts) {
        for (const part of content.parts) {
          if (part.inlineData) {
            generatedImageBase64 = part.inlineData.data;
            generatedImageMimeType =
              part.inlineData.mimeType || "image/png";
            break;
          }
          // Also check for inline_data (different casing)
          if (part.inline_data) {
            generatedImageBase64 = part.inline_data.data;
            generatedImageMimeType =
              part.inline_data.mimeType || "image/png";
            break;
          }
        }
      }
      if (generatedImageBase64) break;
    }

    if (!generatedImageBase64) {
      console.error("No image in Gemini response:", geminiData);

      // Build detailed error message
      const errorMessage = `No image in response. Gemini response: ${JSON.stringify(geminiData, null, 2)}`;

      // Update generation status to failed with error details
      await supabase
        .from("generations")
        .update({ status: "failed", error_message: errorMessage })
        .eq("id", generationId);

      return NextResponse.json(
        { error: "No image generated", details: errorMessage, generationId },
        { status: 500 }
      );
    }

    // Upload image to Supabase storage
    const imageId = crypto.randomUUID();
    const fileExt = generatedImageMimeType.split("/")[1] || "png";
    const storagePath = `${ANON_USER_ID}/${imageId}.${fileExt}`;

    // Convert base64 to buffer for upload
    const imageBuffer = Buffer.from(generatedImageBase64, "base64");

    const { error: uploadError } = await supabase.storage
      .from("generations")
      .upload(storagePath, imageBuffer, {
        contentType: generatedImageMimeType,
      });

    if (uploadError) {
      console.error("Failed to upload image:", uploadError);

      // Build detailed error message
      const errorMessage = `Storage upload failed: ${JSON.stringify(uploadError, null, 2)}`;

      // Update generation status to failed with error details
      await supabase
        .from("generations")
        .update({ status: "failed", error_message: errorMessage })
        .eq("id", generationId);

      return NextResponse.json(
        { error: "Failed to upload generated image", generationId },
        { status: 500 }
      );
    }

    // Create generation_images record
    const { data: imageRecord, error: imageInsertError } = await supabase
      .from("generation_images")
      .insert({
        generation_id: generationId,
        user_id: ANON_USER_ID,
        storage_path: storagePath,
      })
      .select()
      .single();

    if (imageInsertError) {
      console.error("Failed to create image record:", imageInsertError);
    }

    // Update generation status to completed
    await supabase
      .from("generations")
      .update({ status: "completed" })
      .eq("id", generationId);

    // Get public URL for the uploaded image
    const { data: publicUrlData } = supabase.storage
      .from("generations")
      .getPublicUrl(storagePath);

    return NextResponse.json({
      generation: {
        id: generationId,
        user_id: ANON_USER_ID,
        prompt_text: prompt,
        aspect_ratio: aspectRatio || "16:9",
        preset_key: presetKey,
        status: "completed",
        created_at: generationRecord.created_at,
        reference_images: generationRecord.reference_images || [],
        images: [
          {
            id: imageRecord?.id || imageId,
            storage_path: storagePath,
            url: publicUrlData.publicUrl,
          },
        ],
      },
    });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
