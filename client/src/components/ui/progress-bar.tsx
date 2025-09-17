import { cn } from "@/lib/utils";

interface ProgressBarProps {
  progress: number; // 0-100
  className?: string;
  "data-testid"?: string;
}

export default function ProgressBar({ 
  progress, 
  className,
  "data-testid": testId
}: ProgressBarProps) {
  return (
    <div className={cn("progress-bar", className)} data-testid={testId}>
      <div 
        className="progress-fill" 
        style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
        data-testid={`${testId}-fill`}
      />
    </div>
  );
}
