import type { ReactNode } from "react";
import { Info } from "lucide-react";

/** States plainly that a feature is in preview (accounts and payments are not live yet). */
export function PreviewNotice({ children }: { children?: ReactNode }) {
  return (
    <p className="aw-notice" role="note">
      <Info size={18} aria-hidden="true" />
      <span>
        {children ?? (
          <>
            <b>Library preview.</b> Accounts and downloads open soon. Until then you can browse everything, copy free prompts and open the live demo sites.
          </>
        )}
      </span>
    </p>
  );
}
