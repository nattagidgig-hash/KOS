import { cn } from "@/lib/utils";

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "secondary" | "outline" | "success" | "warning" | "danger";
}

export function Badge({ children, variant = "default", className, ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium",
        variant === "default" && "bg-neutral-100 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200",
        variant === "secondary" && "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300",
        variant === "outline" && "border border-neutral-300 text-neutral-600 dark:border-neutral-600 dark:text-neutral-400",
        variant === "success" && "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300",
        variant === "warning" && "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300",
        variant === "danger" && "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300",
        className,
      )}
      {...props}
    >
      {children}
    </span>
  );
}
