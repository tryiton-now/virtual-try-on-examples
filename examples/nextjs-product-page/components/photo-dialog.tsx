"use client";

import { ImagePlus, LoaderCircle } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { toast } from "sonner";

import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { toDataUrl } from "@/lib/photo";
import { cn } from "@/lib/utils";

const SAMPLE_PHOTO = "/model.jpg";
const TILE =
  "relative flex aspect-3/4 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-3xl outline-none transition duration-300 focus-visible:ring-2 focus-visible:ring-foreground";

interface PhotoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onPhoto: (photo: string) => void;
}

export function PhotoDialog({ open, onOpenChange, onPhoto }: PhotoDialogProps) {
  const [reading, setReading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const read = async (load: () => Promise<Blob | undefined>) => {
    setReading(true);
    try {
      const file = await load();
      if (file) onPhoto(await toDataUrl(file));
    } catch {
      toast.error("We can't read that photo. Try a JPG or PNG.");
    } finally {
      setReading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass gap-5 rounded-[2.25rem] p-5 ring-0 sm:max-w-md">
        <div className="space-y-1 px-1 pt-1">
          <DialogTitle className="text-xl font-medium tracking-tight">Your photo</DialogTitle>
          <DialogDescription className="text-foreground/60">Facing forward, full body works best.</DialogDescription>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(event) => {
              event.preventDefault();
              setDragging(false);
              const file = event.dataTransfer.files[0];
              void read(async () => file);
            }}
            className={cn(TILE, "gap-3 bg-white/50 hover:bg-white/80 has-focus-visible:ring-2 has-focus-visible:ring-foreground", dragging && "bg-white")}
          >
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={reading}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                void read(async () => file);
              }}
            />
            {reading ? <LoaderCircle className="size-7 animate-spin" /> : <ImagePlus className="size-7" strokeWidth={1.5} />}
            <span className="text-sm font-medium">Upload</span>
          </label>

          <button
            type="button"
            disabled={reading}
            onClick={() => read(async () => (await fetch(SAMPLE_PHOTO)).blob())}
            className={cn(TILE, "group")}
          >
            <Image src={SAMPLE_PHOTO} alt="" fill sizes="220px" className="object-cover object-top transition duration-500 group-hover:scale-105" />
            <span className="glass absolute bottom-3 rounded-full px-3.5 py-1.5 text-sm font-medium">Use a model</span>
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
