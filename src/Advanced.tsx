import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import "./advanced.css";

export default function Advanced({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="advanced-details">
      <summary>
        <span><small>Advanced details</small><strong>{label}</strong></span>
        <ChevronDown size={19} aria-hidden="true" />
      </summary>
      <div className="advanced-content">{children}</div>
    </details>
  );
}
