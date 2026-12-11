"use client";

import React from "react";

interface RequirementsChecklistProps {
  items: string[];
  checked: boolean[];
  onToggle: (index: number) => void;
}

/** Starts unchecked and stays under the learner's control (a self-check, not a gate). */
export function RequirementsChecklist({ items, checked, onToggle }: RequirementsChecklistProps) {
  return (
    <ul className="space-y-1.5" aria-label="Requirements">
      {items.map((item, i) => (
        <li key={item}>
          <label
            className="hub-row flex cursor-pointer items-center gap-2 rounded-xl p-2 text-[13px]"
            style={{ color: "var(--hub-text)" }}
          >
            <input
              type="checkbox"
              checked={checked[i] ?? false}
              onChange={() => onToggle(i)}
              className="hub-focus h-4 w-4 cursor-pointer"
              style={{ accentColor: "var(--hub-green)" }}
            />
            {item}
          </label>
        </li>
      ))}
    </ul>
  );
}
