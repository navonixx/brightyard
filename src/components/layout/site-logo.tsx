import Image from "next/image";

/** The original Orbit-A mark from the brand kit beside a live-text wordmark. */
export function SiteLogo() {
  return (
    <span className="aw-logo">
      <Image src="/brand/mark-96.png" alt="" width={96} height={96} priority />
      <span className="aw-logo-word">
        <b>Alderwell</b>
        <i>Creative</i>
      </span>
    </span>
  );
}
