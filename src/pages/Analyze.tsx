import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { Skeleton } from "@/components/ui/skeleton";
import { apiPost, type AnalysisResult } from "@/lib/api";
import { FlaskConical, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";

const materials = ["PP", "PE", "PVC", "ABS", "PS", "PA", "PET", "PC", "HDPE", "LDPE"];

const defaultParams = {
  melt_temperature: 220,
  extrusion_pressure: 150,
  screw_speed: 60,
  die_temperature: 200,
  mold_temperature: 50,
  cooling_time: 30,
  cycle_time: 45,
  material_type: "",
  regrind_percentage: 0,
};

export default function Analyze() {
  const [params, setParams] = useState(defaultParams);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const set = (key: string, val: number | string) =>
    setParams((p) => ({ ...p, [key]: val }));

  const submit = async () => {
    if (!params.material_type) {
      setError("Please select a material type.");
      return;
    }
    setError("");
    setLoading(true);
    setResult(null);
    try {
      const res = await apiPost<AnalysisResult>("/analyze_problem", params);
      setResult(res);
    } catch {
      setError("Failed to analyze. Check backend connection.");
    } finally {
      setLoading(false);
    }
  };

  const numField = (label: string, key: string, unit: string, min: number, max: number, step = 1) => (
    <div className="space-y-2">
      <Label className="text-sm">{label}</Label>
      <div className="flex items-center gap-3">
        <Slider
          min={min}
          max={max}
          step={step}
          value={[(params as Record<string, number>)[key] as number]}
          onValueChange={([v]) => set(key, v)}
          className="flex-1"
        />
        <span className="text-sm tabular-nums text-muted-foreground w-20 text-right">
          {(params as Record<string, number>)[key]} {unit}
        </span>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <FlaskConical className="h-6 w-6 text-primary" />
          Problem Analysis
        </h2>
        <p className="text-muted-foreground mt-1">Enter extrusion parameters to get an AI-powered diagnosis.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Process Parameters</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            {numField("Melt Temperature", "melt_temperature", "°C", 100, 400)}
            {numField("Extrusion Pressure", "extrusion_pressure", "bar", 0, 500)}
            {numField("Screw Speed", "screw_speed", "RPM", 0, 200)}
            {numField("Die Temperature", "die_temperature", "°C", 100, 400)}
            {numField("Mold Temperature", "mold_temperature", "°C", 20, 200)}
            {numField("Cooling Time", "cooling_time", "s", 0, 120)}
            {numField("Cycle Time", "cycle_time", "s", 0, 180)}
            {numField("Regrind %", "regrind_percentage", "%", 0, 100)}
          </div>

          <div className="space-y-2">
            <Label>Material Type</Label>
            <Select value={params.material_type} onValueChange={(v) => set("material_type", v)}>
              <SelectTrigger>
                <SelectValue placeholder="Select material" />
              </SelectTrigger>
              <SelectContent>
                {materials.map((m) => (
                  <SelectItem key={m} value={m}>{m}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {error && (
            <p className="text-sm text-destructive flex items-center gap-1">
              <AlertTriangle className="h-4 w-4" /> {error}
            </p>
          )}

          <Button onClick={submit} disabled={loading} size="lg" className="w-full active:scale-[0.97] transition-transform">
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            {loading ? "Analyzing…" : "Analyze Problem"}
          </Button>
        </CardContent>
      </Card>

      {/* Loading skeleton */}
      {loading && (
        <Card>
          <CardContent className="p-6 space-y-4">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
          </CardContent>
        </Card>
      )}

      {/* Result */}
      {result && (
        <Card className="border-[hsl(var(--success))]/30 bg-[hsl(var(--success))]/5">
          <CardContent className="p-6 space-y-4">
            <div>
              <p className="text-sm text-muted-foreground">Detected Problem</p>
              <p className="text-lg font-semibold">{result.problem}</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Confidence</p>
              <div className="flex items-center gap-3 mt-1">
                <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${result.confidence}%` }}
                  />
                </div>
                <span className="text-sm font-medium tabular-nums">{result.confidence}%</span>
              </div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground mb-2">Suggested Solution Steps</p>
              <ol className="space-y-2">
                {result.steps.map((step, i) => (
                  <li key={i} className="flex gap-3 items-start">
                    <span className="mt-0.5 h-5 w-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-bold shrink-0">
                      {i + 1}
                    </span>
                    <span className="text-sm">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
