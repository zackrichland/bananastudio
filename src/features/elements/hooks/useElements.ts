"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { ANON_USER_ID } from "@/lib/constants";
import type { Element, ElementFolder, ElementImage } from "@/types";

interface ElementWithImages extends Element {
  images: ElementImage[];
}

export function useElements() {
  const [elements, setElements] = useState<ElementWithImages[]>([]);
  const [folders, setFolders] = useState<ElementFolder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const supabase = createClient();

  const fetchElements = useCallback(async () => {
    setLoading(true);
    setError(null);

    // Fetch folders
    const { data: foldersData, error: foldersError } = await supabase
      .from("element_folders")
      .select("*")
      .order("name");

    if (foldersError) {
      setError(foldersError.message);
      setLoading(false);
      return;
    }

    setFolders(foldersData || []);

    // Fetch elements with images
    const { data: elementsData, error: elementsError } = await supabase
      .from("elements")
      .select(
        `
        *,
        images:element_images(*)
      `
      )
      .order("name");

    if (elementsError) {
      setError(elementsError.message);
      setLoading(false);
      return;
    }

    // Add public URLs to images
    const withUrls = (elementsData || []).map((el) => ({
      ...el,
      images: (el.images || []).map((img: ElementImage) => ({
        ...img,
        url: supabase.storage.from("elements").getPublicUrl(img.storage_path)
          .data.publicUrl,
      })),
    }));

    setElements(withUrls as ElementWithImages[]);
    setLoading(false);
  }, [supabase]);

  // Create a new element
  const createElement = useCallback(
    async (name: string, folderId: string | null) => {
      const { data, error } = await supabase
        .from("elements")
        .insert({
          name,
          folder_id: folderId,
          user_id: ANON_USER_ID,
        })
        .select()
        .single();

      if (error) throw error;

      // Add to local state
      setElements((prev) => [...prev, { ...data, images: [] }]);
      return data as Element;
    },
    [supabase]
  );

  // Delete an element
  const deleteElement = useCallback(
    async (id: string) => {
      // First delete images from storage
      const element = elements.find((el) => el.id === id);
      if (element) {
        for (const img of element.images) {
          await supabase.storage.from("elements").remove([img.storage_path]);
        }
      }

      const { error } = await supabase.from("elements").delete().eq("id", id);

      if (error) throw error;

      setElements((prev) => prev.filter((el) => el.id !== id));
    },
    [supabase, elements]
  );

  // Add image to element
  const addImageToElement = useCallback(
    async (elementId: string, file: File) => {
      const fileExt = file.name.split(".").pop() || "png";
      const fileName = `${ANON_USER_ID}/${crypto.randomUUID()}.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from("elements")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Create database record
      const { data, error: dbError } = await supabase
        .from("element_images")
        .insert({
          element_id: elementId,
          user_id: ANON_USER_ID,
          storage_path: fileName,
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // Add URL
      const url = supabase.storage.from("elements").getPublicUrl(fileName).data
        .publicUrl;

      // Update local state
      setElements((prev) =>
        prev.map((el) =>
          el.id === elementId
            ? { ...el, images: [...el.images, { ...data, url }] }
            : el
        )
      );

      return { ...data, url } as ElementImage;
    },
    [supabase]
  );

  // Remove image from element
  const removeImageFromElement = useCallback(
    async (elementId: string, imageId: string) => {
      const element = elements.find((el) => el.id === elementId);
      const image = element?.images.find((img) => img.id === imageId);

      if (image) {
        // Remove from storage
        await supabase.storage.from("elements").remove([image.storage_path]);
      }

      // Remove from database
      const { error } = await supabase
        .from("element_images")
        .delete()
        .eq("id", imageId);

      if (error) throw error;

      // Update local state
      setElements((prev) =>
        prev.map((el) =>
          el.id === elementId
            ? { ...el, images: el.images.filter((img) => img.id !== imageId) }
            : el
        )
      );
    },
    [supabase, elements]
  );

  // Create folder
  const createFolder = useCallback(
    async (name: string) => {
      const { data, error } = await supabase
        .from("element_folders")
        .insert({ name, user_id: ANON_USER_ID })
        .select()
        .single();

      if (error) throw error;

      setFolders((prev) => [...prev, data]);
      return data as ElementFolder;
    },
    [supabase]
  );

  // Delete folder
  const deleteFolder = useCallback(
    async (id: string) => {
      const { error } = await supabase
        .from("element_folders")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setFolders((prev) => prev.filter((f) => f.id !== id));
    },
    [supabase]
  );

  // Get element by name (for @ lookup)
  const getElementByName = useCallback(
    (name: string) => {
      return elements.find(
        (el) => el.name.toLowerCase() === name.toLowerCase()
      );
    },
    [elements]
  );

  // Search elements by name (for autocomplete)
  const searchElements = useCallback(
    (query: string) => {
      if (!query) return elements;
      const lowerQuery = query.toLowerCase();
      return elements.filter((el) =>
        el.name.toLowerCase().includes(lowerQuery)
      );
    },
    [elements]
  );

  // Initial fetch
  useEffect(() => {
    fetchElements();
  }, [fetchElements]);

  return {
    elements,
    folders,
    loading,
    error,
    fetchElements,
    createElement,
    deleteElement,
    addImageToElement,
    removeImageFromElement,
    createFolder,
    deleteFolder,
    getElementByName,
    searchElements,
  };
}
