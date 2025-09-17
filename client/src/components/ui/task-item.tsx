import { cn } from "@/lib/utils";

interface TaskItemProps {
  title: string;
  subtitle: string;
  completed: boolean;
  onToggle: () => void;
  className?: string;
  "data-testid"?: string;
}

export default function TaskItem({ 
  title, 
  subtitle, 
  completed, 
  onToggle, 
  className,
  "data-testid": testId
}: TaskItemProps) {
  return (
    <div className={cn("task-item", className)} data-testid={testId}>
      <div 
        className={cn("task-checkbox", completed && "checked")}
        onClick={onToggle}
        data-testid={`${testId}-checkbox`}
      >
        {completed && "✓"}
      </div>
      <div className="flex-1">
        <h4 className="font-semibold mb-1" data-testid={`${testId}-title`}>
          {title}
        </h4>
        <p className="text-sm text-muted-foreground" data-testid={`${testId}-subtitle`}>
          {subtitle}
        </p>
      </div>
    </div>
  );
}
