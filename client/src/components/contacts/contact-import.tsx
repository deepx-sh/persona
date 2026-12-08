"use client";

import { useImportContacts } from "@/hooks/use-import-contacts";
import { ApiRequestError } from "@/lib/api";
import { buildUploadFile,CSV_MAX_BYTES,parseContactsCsv, type ParsedCsv } from "@/lib/csv";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { FormAlert } from "../auth/form-alert";
import { CsvDropzone } from "./csv-dropzone";
import { ImportPreview } from "./import-preview";
import { ImportResultPanel } from "./import-result";
import type { ImportResult } from "@/types/contact";

function validateFile(file: File): string | null {
  if (!file.name.toLowerCase().endsWith(".csv")) return "Please choose a .csv file."
  if (file.size === 0) return "That file is empty";
  if (file.size > CSV_MAX_BYTES) {
    return "That file is larger than 5MB. Split it into smaller files and import them one at at time."
  }

  return null;
}

export function ContactImport() {
  const [parsed, setParsed] = useState<ParsedCsv | null>(null)
  const [result, setResult] = useState<ImportResult | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [parsing, setParsing] = useState(false)
  const importContacts = useImportContacts();

  async function handleFileSelected(file: File) {
    setFileError(null);

    const problem = validateFile(file)
    if (problem) {
      setFileError(problem)
      return;
    }
    setParsing(true)
    try {
      setParsed(await parseContactsCsv(file))
    } catch  {
      setFileError("We couldn't read that file. Make sure it's a valid CSV.")
    } finally {
      setParsing(false);
    }
  }

  function handleImport() {
    if (!parsed) return;

    importContacts.mutate(buildUploadFile(parsed.validRows, parsed.fileName), {
      onSuccess:(data)=>setResult(data)
    })
  }

  function reset() {
    setParsed(null)
    setResult(null)
    setFileError(null)
    importContacts.reset()
  }

  const importError = importContacts.error
    ? importContacts.error instanceof ApiRequestError
      ? importContacts.error.message
      : "Something went wrong while importing. Please try again"
    : null;
  
  if (result) {
    return <ImportResultPanel result={result} onReset={reset}/>
  }

  if (parsed) {
    return (
      <ImportPreview
        parsed={parsed}
        importing={importContacts.isPending}
        errorMessage={importError}
        onImport={handleImport}
        onCancel={reset}
      />
    )
  }

  return (
    <div className="space-y-4">
      {fileError && <FormAlert>{fileError}</FormAlert>}

      <CsvDropzone onFileSelected={handleFileSelected} disabled={parsing}/>

      {parsing && (
        <p
          role="status"
          className="flex items-center justify-center gap-2 text-sm text-muted-foreground"
        >
          <LoaderCircle className="size-4 animate-spin" aria-hidden />
          Reading file...
        </p>
      )}

      <p className="text-center text-sm text-muted-foreground">
        Not sure about the format?{" "}
        <a href="/persona-contacts-template.csv" download className="font-medium text-primary hover:underline">
        Download the CSV template</a>
      </p>
    </div>
  )
}
