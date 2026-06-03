"use client";

import { use, useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { apiUpload, apiFetch } from "@/lib/api";

type FileType = "reference" | "template" | "data" | "figure";
type FileStatus = "uploading" | "done" | "error";

interface ProjectFile {
  localId: string;
  file: File;
  status: FileStatus;
  fileType: FileType;
  uploadedId?: string;
  error?: string;
}

const ACCEPTED = {
  "application/pdf": [".pdf"],
  "application/x-tex": [".tex"],
  "text/x-tex": [".tex"],
  "image/png": [".png"],
  "image/jpeg": [".jpg", ".jpeg"],
  "image/gif": [".gif"],
  "image/webp": [".webp"],
  "text/csv": [".csv"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
};

function classifyLocally(file: File): FileType {
  const name = file.name.toLowerCase();
  const ext = name.split(".").pop() ?? "";
  if (["png", "jpg", "jpeg", "gif", "webp"].includes(ext)) return "figure";
  if (["csv", "xlsx"].includes(ext)) return "data";
  if (ext === "tex") return "template";
  if (name.includes("template") || name.includes("form")) return "template";
  return "reference";
}

const FILE_TYPE_LABELS: Record<FileType, string> = {
  reference: "Reference",
  template: "Template",
  data: "Data",
  figure: "Figure",
};

export default function UploadPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: projectId } = use(params);
  const router = useRouter();
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [navigating, setNavigating] = useState(false);

  function updateFile(localId: string, patch: Partial<ProjectFile>) {
    setFiles((prev) => prev.map((f) => (f.localId === localId ? { ...f, ...patch } : f)));
  }

  async function uploadOne(pf: ProjectFile) {
    const form = new FormData();
    form.append("file", pf.file);
    form.append("project_id", projectId);

    try {
      const data = await apiUpload("/api/files/upload", form);
      updateFile(pf.localId, { status: "done", fileType: data.file_type, uploadedId: data.id });
    } catch (err) {
      updateFile(pf.localId, { status: "error", error: String(err) });
    }
  }

  const onDrop = useCallback(
    (accepted: File[]) => {
      const newFiles: ProjectFile[] = accepted.map((file) => ({
        localId: crypto.randomUUID(),
        file,
        status: "uploading",
        fileType: classifyLocally(file),
      }));
      setFiles((prev) => [...prev, ...newFiles]);
      newFiles.forEach(uploadOne);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [projectId]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    multiple: true,
  });

  async function overrideType(localId: string, uploadedId: string | undefined, newType: FileType) {
    updateFile(localId, { fileType: newType });
    if (uploadedId) {
      await apiFetch(`/api/files/${uploadedId}/type`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file_type: newType }),
      });
    }
  }

  async function removeFile(localId: string, uploadedId: string | undefined) {
    setFiles((prev) => prev.filter((f) => f.localId !== localId));
    if (uploadedId) {
      await apiFetch(`/api/files/${uploadedId}`, { method: "DELETE" });
    }
  }

  const referenceCount = files.filter(
    (f) => f.fileType === "reference" && f.status === "done"
  ).length;

  const allDone = files.length > 0 && files.every((f) => f.status !== "uploading");
  const canProceed = allDone && referenceCount >= 3;

  function handleNext() {
    setNavigating(true);
    router.push(`/project/${projectId}/brief`);
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Step header */}
      <header className="bg-white border-b border-slate-200 px-6 py-4">
        <div className="max-w-3xl mx-auto">
          <div className="flex items-center gap-2 text-sm mb-1">
            <span className="font-semibold text-blue-600">1. Upload</span>
            <span className="text-slate-300">→</span>
            <span className="text-slate-400">2. Brief</span>
            <span className="text-slate-300">→</span>
            <span className="text-slate-400">3. Citations</span>
            <span className="text-slate-300">→</span>
            <span className="text-slate-400">4. Plan</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">Upload your project files</h1>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-8 space-y-6">
        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`rounded-xl border-2 border-dashed cursor-pointer p-12 text-center transition-colors ${
            isDragActive
              ? "border-blue-500 bg-blue-50"
              : "border-slate-300 hover:border-slate-400 bg-white"
          }`}
        >
          <input {...getInputProps()} />
          <div className="space-y-2">
            <div className="text-3xl">📂</div>
            <p className="font-medium text-slate-700">
              {isDragActive ? "Drop files here…" : "Drag & drop files, or click to browse"}
            </p>
            <p className="text-sm text-slate-400">
              PDF, PNG, JPG, CSV, XLSX, TEX — up to 50 MB each
            </p>
          </div>
        </div>

        {/* Minimum hint */}
        <p className="text-sm text-slate-500">
          <span className={referenceCount >= 3 ? "text-green-600 font-medium" : "text-amber-600 font-medium"}>
            {referenceCount}/3 reference papers
          </span>{" "}
          — add at least 3 reference PDFs to enable citation binding.
        </p>

        {/* File rows */}
        {files.length > 0 && (
          <div className="space-y-2">
            {files.map((pf) => (
              <div
                key={pf.localId}
                className="flex items-center gap-3 bg-white rounded-lg border border-slate-200 px-4 py-3"
              >
                {/* Status indicator */}
                <div className="shrink-0 w-5 h-5 flex items-center justify-center">
                  {pf.status === "uploading" && (
                    <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
                  )}
                  {pf.status === "done" && <span className="text-green-500 text-sm">✓</span>}
                  {pf.status === "error" && <span className="text-red-500 text-sm">✕</span>}
                </div>

                {/* Filename */}
                <span className="flex-1 text-sm text-slate-700 truncate" title={pf.file.name}>
                  {pf.file.name}
                </span>

                {/* File size */}
                <span className="shrink-0 text-xs text-slate-400">
                  {(pf.file.size / 1024).toFixed(0)} KB
                </span>

                {/* Type selector */}
                <div className="shrink-0 w-32">
                  <Select
                    value={pf.fileType}
                    onValueChange={(v) => overrideType(pf.localId, pf.uploadedId, v as FileType)}
                    disabled={pf.status === "uploading"}
                  >
                    <SelectTrigger className="h-8 text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(FILE_TYPE_LABELS).map(([val, label]) => (
                        <SelectItem key={val} value={val} className="text-xs">
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* Remove */}
                <button
                  onClick={() => removeFile(pf.localId, pf.uploadedId)}
                  className="shrink-0 text-slate-300 hover:text-red-500 transition-colors text-lg leading-none"
                  aria-label="Remove file"
                >
                  ×
                </button>

                {/* Error message */}
                {pf.status === "error" && (
                  <p className="w-full text-xs text-red-500 -mt-1 pl-8">{pf.error}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Upload progress bar */}
        {files.some((f) => f.status === "uploading") && (
          <Progress
            value={(files.filter((f) => f.status !== "uploading").length / files.length) * 100}
            className="h-1"
          />
        )}

        {/* Next button */}
        <div className="flex justify-end pt-2">
          <Button
            onClick={handleNext}
            disabled={!canProceed || navigating}
            className="bg-blue-500 hover:bg-blue-600 text-white px-8"
          >
            {navigating ? "Loading…" : "Next: Project brief →"}
          </Button>
        </div>
      </main>
    </div>
  );
}
