import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { apiGet, type HistoryCase } from "@/lib/api";
import { History, ChevronDown, ChevronUp } from "lucide-react";

export default function HistoryPage() {
  const [cases, setCases] = useState<HistoryCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    apiGet<HistoryCase[]>("/get_history")
      .then(setCases)
      .catch(() => setCases([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto space-y-4 mt-8">
        <Skeleton className="h-8 w-48" />
        {[1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-24 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <History className="h-6 w-6 text-primary" />
          Case History
        </h2>
        <p className="text-muted-foreground mt-1">Browse previous diagnosis and solution records.</p>
      </div>

      {cases.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <History className="h-10 w-10 mx-auto text-muted-foreground/40 mb-3" />
            <p className="text-muted-foreground">No cases recorded yet.</p>
            <p className="text-sm text-muted-foreground/70 mt-1">Completed analyses and troubleshooting sessions will appear here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {cases.map((c) => {
            const open = expanded === c.id;
            return (
              <Card
                key={c.id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => setExpanded(open ? null : c.id)}
              >
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold truncate">{c.problem}</p>
                      <p className="text-sm text-muted-foreground mt-0.5">{c.date}</p>
                    </div>
                    {open ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground shrink-0 ml-3" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground shrink-0 ml-3" />
                    )}
                  </div>

                  {open && (
                    <div className="mt-4 pt-4 border-t space-y-3">
                      {c.parameters && Object.keys(c.parameters).length > 0 && (
                        <div>
                          <p className="text-sm font-medium text-muted-foreground mb-1">Parameters</p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-sm">
                            {Object.entries(c.parameters).map(([k, v]) => (
                              <div key={k} className="bg-muted rounded-md px-3 py-1.5">
                                <span className="text-muted-foreground">{k}:</span>{" "}
                                <span className="font-medium">{v}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Solution Applied</p>
                        <p className="text-sm">{c.solution}</p>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
