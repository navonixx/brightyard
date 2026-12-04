"use client";

import { useId, useState, type PointerEvent } from "react";
import { STATUSES, dayLabel, type Status } from "./data";
import styles from "./demo.module.css";

const W = 600;
const H = 200;

type TrendProps = { values: readonly number[]; rangeDays: number; total: number; average: string };

/** Area + line chart of tasks closed per day. The plot stretches; labels are HTML so they never scale. */
export function TrendChart({ values, rangeDays, total, average }: TrendProps) {
  const uid = useId();
  const [hover, setHover] = useState<number | null>(null);
  const [showTable, setShowTable] = useState(false);

  const n = values.length;
  const peak = Math.max(...values, 1);
  const yMax = Math.ceil(peak / 4) * 4;
  const x = (i: number) => (n === 1 ? W / 2 : (i / (n - 1)) * W);
  const y = (v: number) => H - (v / yMax) * H;
  const line = values.map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  const area = `${line} L${W} ${H} L0 ${H} Z`;
  const active = hover !== null && hover < n ? hover : null;
  const peakIndex = values.indexOf(peak);

  function onMove(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    setHover(Math.round(ratio * (n - 1)));
  }

  const summary = `Tasks closed per day over the last ${rangeDays} days. Total ${total}, average ${average} a day, peak ${peak} (${dayLabel(n - 1 - peakIndex).toLowerCase()}), ${values[n - 1]} today.`;

  return (
    <div className={styles.trend}>
      <div className={styles.plotRow}>
        <div className={styles.yAxis} aria-hidden="true">
          <span>{yMax}</span>
          <span>{yMax / 2}</span>
          <span>0</span>
        </div>
        <div className={styles.plot} onPointerMove={onMove} onPointerLeave={() => setHover(null)}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={summary}>
            <path className={styles.gridLine} d={`M0 0.5H${W}M0 ${H / 2}H${W}`} />
            <path className={styles.area} d={area} />
            <path className={styles.line} d={line} />
            <path className={styles.baseLine} d={`M0 ${H - 0.5}H${W}`} />
            {active !== null ? <path className={styles.cross} d={`M${x(active)} 0V${H}`} /> : null}
          </svg>
          {active !== null ? (
            <>
              <span
                className={styles.marker}
                style={{ left: `${(x(active) / W) * 100}%`, top: `${(y(values[active]) / H) * 100}%` }}
                aria-hidden="true"
              />
              <span
                className={active > n / 2 ? styles.tipLeft : styles.tip}
                style={{ left: `${(x(active) / W) * 100}%` }}
                aria-hidden="true"
              >
                <strong>{values[active]}</strong> closed
                <em>{dayLabel(n - 1 - active)}</em>
              </span>
            </>
          ) : null}
        </div>
      </div>
      <div className={styles.xAxis} aria-hidden="true">
        <span>{rangeDays - 1} days ago</span>
        <span>Today</span>
      </div>

      <button
        type="button"
        className={styles.linkBtn}
        aria-expanded={showTable}
        aria-controls={`${uid}-table`}
        onClick={() => setShowTable((v) => !v)}
      >
        {showTable ? "Hide data table" : "View as table"}
      </button>
      <div
        id={`${uid}-table`}
        className={showTable ? styles.dataTable : styles.srOnly}
        tabIndex={showTable ? 0 : undefined}
        role={showTable ? "region" : undefined}
        aria-label={showTable ? "Tasks closed per day, data table" : undefined}
      >
        <table>
          <caption>Tasks closed per day, last {rangeDays} days (sample data)</caption>
          <thead>
            <tr>
              <th scope="col">Day</th>
              <th scope="col">Closed</th>
            </tr>
          </thead>
          <tbody>
            {values.map((v, i) => (
              <tr key={i}>
                <th scope="row">{dayLabel(n - 1 - i)}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const SEGMENT_CLASS: Record<Status, string> = {
  todo: styles.segTodo,
  doing: styles.segDoing,
  done: styles.segDone,
};
const DOT_CLASS: Record<Status, string> = {
  todo: styles.dotTodo,
  doing: styles.dotDoing,
  done: styles.dotDone,
};

export function StatusDot({ status }: { status: Status }) {
  return <span className={`${styles.statusDot} ${DOT_CLASS[status]}`} aria-hidden="true" />;
}

/** Donut of tasks by status. The legend beside it carries the same numbers as text. */
export function StatusDonut({ counts, rangeDays }: { counts: Record<Status, number>; rangeDays: number }) {
  const total = counts.todo + counts.doing + counts.done;
  const gap = 1.2;
  const visible = STATUSES.filter((s) => counts[s.id] > 0);
  const segments = visible.map((s, i) => {
    const before = visible.slice(0, i).reduce((sum, p) => sum + counts[p.id], 0);
    const share = (counts[s.id] / total) * 100;
    const drawn = visible.length > 1 ? Math.max(share - gap, 0.6) : 100;
    return { id: s.id, drawn, offset: -(before / total) * 100 };
  });
  const summary =
    total === 0
      ? `No tasks changed in the last ${rangeDays} days.`
      : `Tasks changed in the last ${rangeDays} days by status: ${STATUSES.map((s) => `${counts[s.id]} ${s.label.toLowerCase()}`).join(", ")}.`;

  return (
    <div className={styles.donutWrap}>
      <div className={styles.donut}>
        <svg viewBox="0 0 120 120" role="img" aria-label={summary}>
          <circle className={styles.segTrack} cx="60" cy="60" r="48" />
          {segments.map((seg) => (
            <circle
              key={seg.id}
              className={SEGMENT_CLASS[seg.id]}
              cx="60"
              cy="60"
              r="48"
              pathLength={100}
              strokeDasharray={`${seg.drawn} ${100 - seg.drawn}`}
              strokeDashoffset={seg.offset}
              transform="rotate(-90 60 60)"
            />
          ))}
        </svg>
        <p className={styles.donutCenter} aria-hidden="true">
          <strong>{total}</strong>
          <span>tasks</span>
        </p>
      </div>
      <ul className={styles.legend}>
        {STATUSES.map((s) => (
          <li key={s.id}>
            <StatusDot status={s.id} />
            <span>{s.label}</span>
            <strong>{counts[s.id]}</strong>
            <em>{total === 0 ? "0%" : `${Math.round((counts[s.id] / total) * 100)}%`}</em>
          </li>
        ))}
      </ul>
    </div>
  );
}
