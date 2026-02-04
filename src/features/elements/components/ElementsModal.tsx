"use client";

import { useState, useRef } from "react";
import { X, Plus, Trash2, Upload, FolderOpen } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ElementCard } from "./ElementCard";
import { ElementForm } from "./ElementForm";
import { cn } from "@/lib/utils";
import type { Element, ElementFolder, ElementImage } from "@/types";

interface ElementsModalProps {
  open: boolean;
  onClose: () => void;
  elements: (Element & { images: ElementImage[] })[];
  folders: ElementFolder[];
  onCreate: (name: string, folderId: string | null) => Promise<Element>;
  onDelete: (id: string) => Promise<void>;
  onAddImage: (elementId: string, file: File) => Promise<ElementImage>;
  onRemoveImage: (elementId: string, imageId: string) => Promise<void>;
  onCreateFolder: (name: string) => Promise<ElementFolder>;
  onDeleteFolder: (id: string) => Promise<void>;
}

export function ElementsModal({
  open,
  onClose,
  elements,
  folders,
  onCreate,
  onDelete,
  onAddImage,
  onRemoveImage,
  onCreateFolder,
  onDeleteFolder,
}: ElementsModalProps) {
  const [selectedElementId, setSelectedElementId] = useState<string | null>(
    null
  );
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedElement = elements.find((el) => el.id === selectedElementId);

  // Filter elements by folder
  const filteredElements = selectedFolderId
    ? elements.filter((el) => el.folder_id === selectedFolderId)
    : elements;

  const handleCreateElement = async (name: string, folderId: string | null) => {
    const element = await onCreate(name, folderId);
    setSelectedElementId(element.id);
    setShowCreateForm(false);
  };

  const handleDeleteElement = async (id: string) => {
    await onDelete(id);
    if (selectedElementId === id) {
      setSelectedElementId(null);
    }
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!selectedElementId) return;

    const files = e.target.files;
    if (!files) return;

    setUploadingImage(true);
    try {
      for (const file of files) {
        if (file.type.startsWith("image/")) {
          await onAddImage(selectedElementId, file);
        }
      }
    } finally {
      setUploadingImage(false);
      e.target.value = "";
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-5xl max-h-[85vh] p-0 gap-0 overflow-hidden">
        <div className="flex h-[85vh] max-h-[700px]">
          {/* Left sidebar - Folders */}
          <div className="w-48 border-r border-border p-4 flex flex-col gap-2 bg-secondary/30">
            <h3 className="text-sm font-medium text-muted-foreground mb-2 px-2">
              Folders
            </h3>

            <button
              onClick={() => setSelectedFolderId(null)}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors text-left",
                selectedFolderId === null
                  ? "bg-primary text-primary-foreground"
                  : "hover:bg-accent"
              )}
            >
              <FolderOpen className="h-4 w-4" />
              All Elements
            </button>

            {folders.map((folder) => (
              <div
                key={folder.id}
                className="flex items-center gap-1 group"
              >
                <button
                  onClick={() => setSelectedFolderId(folder.id)}
                  className={cn(
                    "flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors text-left",
                    selectedFolderId === folder.id
                      ? "bg-primary text-primary-foreground"
                      : "hover:bg-accent"
                  )}
                >
                  <FolderOpen className="h-4 w-4" />
                  <span className="truncate">{folder.name}</span>
                </button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 opacity-0 group-hover:opacity-100"
                  onClick={() => onDeleteFolder(folder.id)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>

          {/* Main content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Header */}
            <DialogHeader className="p-4 border-b border-border flex-row items-center justify-between">
              <DialogTitle>Elements</DialogTitle>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowCreateForm(!showCreateForm)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  New Element
                </Button>
              </div>
            </DialogHeader>

            {/* Create form */}
            <AnimatePresence>
              {showCreateForm && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="border-b border-border overflow-hidden"
                >
                  <div className="p-4">
                    <ElementForm
                      folders={folders}
                      onCreateElement={handleCreateElement}
                      onCreateFolder={onCreateFolder}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Elements grid / Detail view */}
            <div className="flex-1 overflow-hidden flex">
              {/* Elements grid */}
              <div
                className={cn(
                  "overflow-y-auto p-4 transition-all",
                  selectedElement ? "w-1/2 border-r border-border" : "w-full"
                )}
              >
                {filteredElements.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8">
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                      <Plus className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <h3 className="font-medium mb-2">No elements yet</h3>
                    <p className="text-sm text-muted-foreground max-w-xs">
                      Create an element to save images you can reuse in prompts
                      with @mentions
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                    {filteredElements.map((element) => (
                      <ElementCard
                        key={element.id}
                        element={element}
                        isSelected={selectedElementId === element.id}
                        onClick={() =>
                          setSelectedElementId(
                            selectedElementId === element.id
                              ? null
                              : element.id
                          )
                        }
                        onDelete={() => handleDeleteElement(element.id)}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Element detail */}
              <AnimatePresence>
                {selectedElement && (
                  <motion.div
                    initial={{ width: 0, opacity: 0 }}
                    animate={{ width: "50%", opacity: 1 }}
                    exit={{ width: 0, opacity: 0 }}
                    className="overflow-y-auto"
                  >
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-lg">
                          @{selectedElement.name}
                        </h3>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedElementId(null)}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>

                      {/* Upload button */}
                      <Button
                        variant="outline"
                        className="w-full mb-4"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingImage}
                      >
                        <Upload className="h-4 w-4 mr-2" />
                        {uploadingImage ? "Uploading..." : "Add Images"}
                      </Button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleFileChange}
                        className="hidden"
                      />

                      {/* Images */}
                      {selectedElement.images.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          No images yet. Add some to use this element.
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          {selectedElement.images.map((img) => (
                            <div
                              key={img.id}
                              className="relative group aspect-square rounded-lg overflow-hidden"
                            >
                              <img
                                src={img.url}
                                alt=""
                                className="w-full h-full object-cover"
                              />
                              <button
                                onClick={() =>
                                  onRemoveImage(selectedElement.id, img.id)
                                }
                                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                              >
                                <Trash2 className="h-5 w-5 text-white" />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      <p className="text-xs text-muted-foreground mt-4">
                        Up to 4 most recent images will be used when referencing
                        this element in prompts.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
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
