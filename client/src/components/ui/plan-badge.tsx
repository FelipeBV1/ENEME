import { cn } from "@/lib/utils";

interface PlanBadgeProps {
  plan: "BASIC" | "PRO";
  className?: string;
}

export default function PlanBadge({ plan, className }: PlanBadgeProps) {
  const displayName = plan === "BASIC" ? "Enem Basic" : "Enem Pro";
  
  return (
    <span 
      className={cn("plan-badge", className)}
      data-testid="plan-badge"
    >
      {displayName}
    </span>
  );
}
