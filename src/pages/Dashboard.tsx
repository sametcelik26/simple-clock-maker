import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/StatusBadge";
import { apiGet, type HealthStatus } from "@/lib/api";
import {
  FlaskConical,
  Camera,
  Wrench,
  Database,
  BrainCircuit,
  Activity,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();
  const [health, setHealth] = useState<HealthStatus | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiGet<HealthStatus>("/health")
      .then(setHealth)
      .catch(() => setHealth({ database: "disconnected", ai: "failed" }))
      .finally(() => setLoading(false));
  }, []);

  const dbStatus = loading ? "loading" : health?.database === "connected" ? "ok" : "error";
  const aiStatus = loading ? "loading" : health?.ai === "ready" ? "ok" : "error";

  const actions = [
    {
      title: "Analyze Problem",
      desc: "Enter parameters and get AI diagnosis",
      icon: FlaskConical,
      onClick: () => navigate("/analyze"),
      color: "bg-primary hover:bg-primary/90 text-primary-foreground",
    },
    {
      title: "Upload Defect Photo",
      desc: "Detect defects from product images",
      icon: Camera,
      onClick: () => navigate("/photo"),
      color: "bg-[hsl(var(--warning))] hover:bg-[hsl(var(--warning))]/90 text-[hsl(var(--warning-foreground))]",
    },
    {
      title: "Start Troubleshooting",
      desc: "Step-by-step guided repair flow",
      icon: Wrench,
      onClick: () => navigate("/troubleshoot"),
      color: "bg-[hsl(var(--success))] hover:bg-[hsl(var(--success))]/90 text-[hsl(var(--success-foreground))]",
    },
  ];

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Status */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4 flex items-center gap-2">
          <Activity className="h-4 w-4" /> System Status
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Card>
            <CardContent className="flex items-center justify-between p-5">
              <div className="flex items-center gap-3">
                <Database className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">Database</span>
              </div>
              <StatusBadge
                status={dbStatus}
                label={loading ? "Checking…" : health?.database === "connected" ? "Connected" : "Disconnected"}
              />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center justify-between p-5">
              <div className="flex items-center gap-3">
                <BrainCircuit className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">AI Engine</span>
              </div>
              <StatusBadge
                status={aiStatus}
                label={loading ? "Checking…" : health?.ai === "ready" ? "Ready" : "Unavailable"}
              />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Quick Actions */}
      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {actions.map((a) => (
            <button
              key={a.title}
              onClick={a.onClick}
              className={`${a.color} rounded-xl p-6 text-left transition-all active:scale-[0.97] shadow-sm hover:shadow-md group`}
            >
              <a.icon className="h-8 w-8 mb-4 opacity-90" />
              <p className="text-lg font-semibold">{a.title}</p>
              <p className="text-sm opacity-80 mt-1">{a.desc}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
