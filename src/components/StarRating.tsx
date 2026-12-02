import React, { useState } from "react";
import { Star } from "lucide-react";
import { cn } from "../lib/utils";

const RATING_LABELS: Record<number, string> = {
  1: "Poor",
  2: "Fair",
  3: "Good",
  4: "Very Good",
  5: "Excellent",
};

interface StarRatingProps {
  value: number;
  onChange?: (rating: number) => void;
  size?: "sm" | "md";
  readonly?: boolean;
  showLabel?: boolean;
  className?: string;
  label?: string;
}

export default function StarRating({
  value,
  onChange,
  size = "md",
  readonly = false,
  showLabel = false,
  className,
  label = "Rate response from 1 to 5 stars",
}: StarRatingProps) {
  const [hoverValue, setHoverValue] = useState<number>(0);

  const activeValue = !readonly && hoverValue > 0 ? hoverValue : value;
  const isSmall = size === "sm";

  return (
    <div className={cn("inline-flex items-center gap-2", className)}>
      <div
        role={readonly ? "img" : "radiogroup"}
        aria-label={readonly ? `Rated ${value} out of 5 stars` : label}
        onMouseLeave={() => {
          if (!readonly) setHoverValue(0);
        }}
        className="inline-flex items-center gap-0.5"
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= activeValue;
          if (readonly) {
            return (
              <span
                key={star}
                className="inline-flex items-center justify-center p-0.5"
                aria-hidden="true"
              >
                <Star
                  className={cn(
                    isSmall ? "w-3.5 h-3.5" : "w-4 h-4",
                    filled
                      ? "text-amber-500 fill-amber-500 dark:text-amber-400 dark:fill-amber-400"
                      : "text-slate-300 dark:text-slate-700"
                  )}
                />
              </span>
            );
          }

          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`Rate ${star} out of 5 ${star === 1 ? "star" : "stars"}`}
              title={`${star} ${star === 1 ? "star" : "stars"} · ${RATING_LABELS[star]}`}
              onMouseEnter={() => setHoverValue(star)}
              onFocus={() => setHoverValue(star)}
              onBlur={() => setHoverValue(0)}
              onClick={() => onChange?.(star)}
              className={cn(
                "inline-flex items-center justify-center rounded-md transition-transform duration-150 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500",
                isSmall
                  ? "min-h-[32px] min-w-[28px] px-0.5"
                  : "min-h-[40px] min-w-[40px] p-1.5"
              )}
            >
              <Star
                className={cn(
                  "transition-colors",
                  isSmall ? "w-3.5 h-3.5" : "w-5 h-5",
                  filled
                    ? "text-amber-500 fill-amber-500 dark:text-amber-400 dark:fill-amber-400"
                    : "text-slate-300 dark:text-slate-600 hover:text-amber-400"
                )}
              />
            </button>
          );
        })}
      </div>

      {showLabel && (
        <span className="text-xs font-medium text-slate-600 dark:text-slate-400 tabular-nums whitespace-nowrap">
          {activeValue > 0
            ? `${activeValue}/5 · ${RATING_LABELS[activeValue]}`
            : "Select rating"}
        </span>
      )}
    </div>
  );
}
