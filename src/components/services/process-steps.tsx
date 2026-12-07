import { PROCESS } from "@/data/site/services";

/** The five-step process: a numbered row on desktop, a vertical list on phones. */
export function ProcessSteps({ id, title = "From first call to launch." }: { id: string; title?: string }) {
  return (
    <div className="aw-steps-wrap">
      <div className="aw-head">
        <p className="aw-slate">Process</p>
        <h2 id={id} className="aw-h2">
          {title}
        </h2>
      </div>
      <ol className="aw-steps" data-stagger>
        {PROCESS.map((p, i) => (
          <li key={p.step}>
            <span className="aw-steps-num" aria-hidden="true">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3>{p.step}</h3>
            <p>{p.text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
