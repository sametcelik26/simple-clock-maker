import { useState, useCallback } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiPostFormData, type DefectResult } from "@/lib/api";
import { Camera, Upload, X, Loader2, AlertTriangle } from "lucide-react";

export default function PhotoUpload() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<DefectResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
    setError("");
  }, []);

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const f = e.dataTransfer.files[0];
      if (f && f.type.startsWith("image/")) handleFile(f);
    },
    [handleFile]
  );

  const detect = async () => {
    if (!file) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await apiPostFormData<DefectResult>("/upload_defect_photo", fd);
      setResult(res);
    } catch {
      setError("Detection failed. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  const clear = () => {
    setFile(null);
    setPreview(null);
    setResult(null);
    setError("");
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Camera className="h-6 w-6 text-primary" />
          Defect Photo Analysis
        </h2>
        <p className="text-muted-foreground mt-1">Upload a product photo to detect visual defects.</p>
      </div>

      {/* Drop zone */}
      {!preview ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          className={`border-2 border-dashed rounded-xl p-12 text-center transition-colors ${
            dragOver ? "border-primary bg-primary/5" : "border-border"
          }`}
        >
          <Upload className="h-10 w-10 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground mb-4">Drag & drop an image here, or</p>
          <label>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <Button variant="outline" asChild>
              <span className="cursor-pointer">Browse Files</span>
            </Button>
          </label>
        </div>
      ) : (
        <Card>
          <CardContent className="p-4">
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="w-full max-h-80 object-contain rounded-lg bg-muted"
              />
              <button
                onClick={clear}
                className="absolute top-2 right-2 h-8 w-8 rounded-full bg-foreground/70 text-background flex items-center justify-center hover:bg-foreground/90 transition-colors active:scale-95"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mt-2 truncate">{file?.name}</p>

            {error && (
              <p className="text-sm text-destructive flex items-center gap-1 mt-3">
                <AlertTriangle className="h-4 w-4" /> {error}
              </p>
            )}

            <Button
              onClick={detect}
              disabled={loading}
              size="lg"
              className="w-full mt-4 active:scale-[0.97] transition-transform"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
              {loading ? "Detecting…" : "Detect Defect"}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Result */}
      {result && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-6 space-y-3">
            <div>
              <p className="text-sm text-muted-foreground">Defect Type</p>
              <p className="text-lg font-semibold text-destructive">{result.defect_type}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Explanation</p>
              <p className="text-sm">{result.explanation}</p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
