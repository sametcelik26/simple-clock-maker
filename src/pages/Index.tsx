import { useState, useEffect } from "react";

const Index = () => {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const hours = time.getHours().toString().padStart(2, "0");
  const minutes = time.getMinutes().toString().padStart(2, "0");
  const seconds = time.getSeconds().toString().padStart(2, "0");

  const date = time.toLocaleDateString("tr-TR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="text-center space-y-6">
        <div className="flex items-baseline justify-center gap-1 font-mono tracking-tight">
          <span className="text-8xl sm:text-9xl font-light text-foreground">{hours}</span>
          <span className="text-7xl sm:text-8xl font-light text-muted-foreground animate-pulse">:</span>
          <span className="text-8xl sm:text-9xl font-light text-foreground">{minutes}</span>
          <span className="text-7xl sm:text-8xl font-light text-muted-foreground animate-pulse">:</span>
          <span className="text-8xl sm:text-9xl font-light text-foreground">{seconds}</span>
        </div>
        <p className="text-lg text-muted-foreground tracking-wide">{date}</p>
      </div>
    </div>
  );
};

export default Index;
