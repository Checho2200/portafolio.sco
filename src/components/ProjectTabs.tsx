"use client";

import { useId } from "react";
import { motion, useReducedMotion } from "motion/react";

export interface TabOption<T extends string> {
  id: T;
  label: string;
}

interface ProjectTabsProps<T extends string> {
  tabs: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
}

export function ProjectTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel,
}: ProjectTabsProps<T>) {
  const id = useId();
  const reduce = useReducedMotion();
  return (
    <div role="group" aria-label={ariaLabel} className="portfolio-filter">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={value === tab.id}
          onClick={() => onChange(tab.id)}
          className="pressable"
        >
          {value === tab.id && (
            <motion.span layoutId={id} className="filter-indicator" aria-hidden="true"
              transition={{duration: reduce ? 0 : .22, ease:[.23, 1, .32, 1]}} />
          )}
          <span>{tab.label}</span>
        </button>
      ))}
    </div>
  );
}
