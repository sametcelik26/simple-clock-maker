import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { apiGet, apiPost, type TroubleshootingStep } from "@/lib/api";
import { Wrench, CheckCircle2, ArrowRight, Loader2, PartyPopper } from "lucide-react";

export default function Troubleshoot() {
  const [steps, setSteps] = useState<TroubleshootingStep[]>([]);
  const [current, setCurrent] = useState(0);
  const [solved, setSolved] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    apiGet<TroubleshootingStep[]>("/get_troubleshooting_steps")
      .then((data) => {
        setSteps(Array.isArray(data) ? data : []);
      })
      .catch(() => setError("Could not load troubleshooting steps."))
      .finally(() => setLoading(false));
  }, []);

  const handleDone = async () => {
    setSaving(true);
    try {
      await apiPost("/save_solution_case", {
        step_solved: steps[current]?.step_number,
        total_steps: steps.length,
      });
    } catch {
      // silent
    }
    setSaving(false);
    setSolved(true);
  };

  const handleNext = () => {
    if (current < steps.length - 1) {
      setCurrent((c) => c + 1);
    } else {
      setError("All steps exhausted. Please contact maintenance.");
    }
  };

  const restart = () => {
    setCurrent(0);
    setSolved(false);
    setError("");
  };

  if (loading) {
    return (
      <div className="max-w-2xl mx-auto space-y-4 mt-8">
        <Skeleton className="h-8 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (solved) {
    return (
      <div className="max-w-lg mx-auto text-center py-16 space-y-6">
        <div className="h-16 w-16 rounded-full bg-[hsl(var(--success))]/10 flex items-center justify-center mx-auto">
          <PartyPopper className="h-8 w-8 text-[hsl(var(--success))]" />
        </div>
        <h2 className="text-2xl font-bold">Problem Resolved!</h2>
        <p className="text-muted-foreground">The solution has been saved for future reference.</p>
        <Button onClick={restart} variant="outline" size="lg">
          Start New Session
        </Button>
      </div>
    );
  }

  const step = steps[current];

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <Wrench className="h-6 w-6 text-primary" />
          Smart Troubleshooting
        </h2>
        <p className="text-muted-foreground mt-1">Follow the guided steps to resolve the issue.</p>
      </div>

      {/* Progress */}
      {steps.length > 0 && (
        <div className="flex items-center gap-1">
          {steps.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                i < current
                  ? "bg-[hsl(var(--success))]"
                  : i === current
                  ? "bg-primary"
                  : "bg-muted"
              }`}
            />
          ))}
        </div>
      )}

      {error && !step && (
        <Card className="border-destructive/30">
          <CardContent className="p-6 text-center text-destructive">{error}</CardContent>
        </Card>
      )}

      {step && (
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="flex items-center gap-3">
              <span className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold shrink-0">
                {step.step_number}
              </span>
              <span className="text-sm text-muted-foreground">
                Step {current + 1} of {steps.length}
              </span>
            </div>

            <p className="text-lg leading-relaxed">{step.instruction}</p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                onClick={handleDone}
                disabled={saving}
                size="lg"
                className="flex-1 bg-[hsl(var(--success))] hover:bg-[hsl(var(--success))]/90 text-[hsl(var(--success-foreground))] active:scale-[0.97] transition-transform"
              >
                {saving ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <CheckCircle2 className="h-4 w-4 mr-2" />}
                Done — Fixed!
              </Button>
              <Button
                onClick={handleNext}
                variant="outline"
                size="lg"
                className="flex-1 active:scale-[0.97] transition-transform"
              >
                Not Fixed <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </div>

            {error && <p className="text-sm text-destructive text-center">{error}</p>}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
