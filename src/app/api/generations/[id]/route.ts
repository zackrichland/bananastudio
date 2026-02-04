import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ANON_USER_ID } from "@/lib/constants";

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();

    // First, get the generation to find associated images
    const { data: generation, error: fetchError } = await supabase
      .from("generations")
      .select("*, images:generation_images(*)")
      .eq("id", id)
      .eq("user_id", ANON_USER_ID)
      .single();

    if (fetchError || !generation) {
      return NextResponse.json(
        { error: "Generation not found" },
        { status: 404 }
      );
    }

    // Delete images from storage
    const imagePaths = (generation.images || []).map(
      (img: { storage_path: string }) => img.storage_path
    );

    if (imagePaths.length > 0) {
      await supabase.storage.from("generations").remove(imagePaths);
    }

    // Delete generation (cascade will delete generation_images records)
    const { error: deleteError } = await supabase
      .from("generations")
      .delete()
      .eq("id", id)
      .eq("user_id", ANON_USER_ID);

    if (deleteError) {
      console.error("Failed to delete generation:", deleteError);
      return NextResponse.json(
        { error: "Failed to delete generation" },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
