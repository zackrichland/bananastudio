"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ElementFolder } from "@/types";

interface ElementFormProps {
  folders: ElementFolder[];
  onCreateElement: (name: string, folderId: string | null) => Promise<void>;
  onCreateFolder: (name: string) => Promise<ElementFolder>;
}

export function ElementForm({
  folders,
  onCreateElement,
  onCreateFolder,
}: ElementFormProps) {
  const [name, setName] = useState("");
  const [folderId, setFolderId] = useState<string | null>(null);
  const [newFolderName, setNewFolderName] = useState("");
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Element name is required");
      return;
    }

    // Validate name format (alphanumeric, underscores, hyphens, starts with letter)
    if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(name)) {
      setError(
        "Name must start with a letter and contain only letters, numbers, underscores, and hyphens"
      );
      return;
    }

    setIsCreating(true);
    try {
      await onCreateElement(name.trim(), folderId);
      setName("");
      setFolderId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create element");
    } finally {
      setIsCreating(false);
    }
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) return;

    try {
      await onCreateFolder(newFolderName.trim());
      setNewFolderName("");
      setShowNewFolder(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create folder");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="element-name">Element Name</Label>
        <Input
          id="element-name"
          placeholder="e.g., Zack, BrandLogo, ProductShot"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="bg-background"
        />
        <p className="text-xs text-muted-foreground">
          Use this name with @ in prompts (e.g., @{name || "ElementName"})
        </p>
      </div>

      <div className="space-y-2">
        <Label htmlFor="folder">Folder (optional)</Label>
        <div className="flex gap-2">
          <Select
            value={folderId || "none"}
            onValueChange={(v) => setFolderId(v === "none" ? null : v)}
          >
            <SelectTrigger className="flex-1 bg-background">
              <SelectValue placeholder="No folder" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="none">No folder</SelectItem>
              {folders.map((folder) => (
                <SelectItem key={folder.id} value={folder.id}>
                  {folder.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setShowNewFolder(!showNewFolder)}
          >
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {showNewFolder && (
        <div className="flex gap-2">
          <Input
            placeholder="New folder name"
            value={newFolderName}
            onChange={(e) => setNewFolderName(e.target.value)}
            className="bg-background"
          />
          <Button
            type="button"
            variant="secondary"
            onClick={handleCreateFolder}
            disabled={!newFolderName.trim()}
          >
            Add
          </Button>
        </div>
      )}

      {error && (
        <div className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-lg">
          {error}
        </div>
      )}

      <Button type="submit" className="w-full" disabled={isCreating}>
        {isCreating ? "Creating..." : "Create Element"}
      </Button>
    </form>
  );
}
