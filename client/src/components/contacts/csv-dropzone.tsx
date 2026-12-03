"use client";

import { cn } from "@/lib/utils";
import { Upload } from "lucide-react";
import { useId, useState } from "react";

interface CsvDropzoneProps{
    onFileSelected: (file: File) => void;
    disabled?: boolean;
}


export function CsvDropzone({ onFileSelected, disabled = false }: CsvDropzoneProps) {
    const [dragging, setDragging] = useState(false);
    const inputId = useId();

    function handleFiles(files: FileList | null) {
        const file = files?.[0];
        if (file) onFileSelected(file);
    }

    return (
        <div>
            <input
                id={inputId}
                type="file"
                accept=".csv,text/csv"
                disabled={disabled}
                className="peer sr-only"
                onChange={(event) => {
                    handleFiles(event.target.files);
                    event.target.value=""
                }}
            />

            <label
                htmlFor={inputId}
                onDragOver={(event) => {
                    event.preventDefault()
                    setDragging(true)
                }}

                onDragLeave={() => setDragging(false)}
                onDrop={(event) => {
                    event.preventDefault();
                    setDragging(false)
                    if(!disabled) handleFiles(event.dataTransfer.files)
                }}
                className={cn(
                    "flex cursor-pointer flex-col item-center justify-center gap-3 rounded-xl border border-dashed px-6 py-14 text-center transition-colors peer-focus-visible:ring-[3px] peer-focus-within:ring-ring/50",
                    dragging ? "border-primary bg-accent" : "bg-card hover:bg-muted/50",
                    disabled && "pointer-events-none opacity-0"
                )}
            >
                <span className="flex size-12 items-center justify-center rounded-xl bg-secondary-foreground">
                    <Upload className="size-6" aria-hidden/>
                </span>

                <span className="space-y-1">
                    <span className="block text-sm font-medium">
                        Drag and drop your CSV here, or{" "}
                        <span className="text-primary underline underline-offset-4">browse</span>
                    </span>
                    <span className="block text-xs text-muted-foreground">
                        CSV up to 5MB with colums Name, Company, Role and LinkedIn URL
                    </span>
                </span>
            </label>
        </div>
    )
}

