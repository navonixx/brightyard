import type { Colour, Garment } from "./data";
import styles from "./demo.module.css";

const FILL: Record<Colour, string> = { black: "#0e0e0e", bone: "#efece6", stone: "#8c877e" };
const SEAM: Record<Colour, string> = { black: "#8c877e", bone: "#0e0e0e", stone: "#0e0e0e" };
const EDGE: Record<Colour, string> = { black: "#0e0e0e", bone: "#0e0e0e", stone: "#0e0e0e" };

function shapes(garment: Garment) {
  switch (garment) {
    case "hoodie":
      return {
        body: "M72 62 L40 80 L20 176 L44 182 L58 124 L58 206 L142 206 L142 124 L156 182 L180 176 L160 80 L128 62 Q100 82 72 62 Z M72 62 Q100 14 128 62 Q100 84 72 62 Z",
        seams: "M58 194 H142 M76 160 H124 L130 194 M76 160 L70 194 M86 48 Q100 66 114 48",
      };
    case "tee":
      return {
        body: "M70 60 L34 78 L20 124 L48 134 L58 112 L58 206 L142 206 L142 112 L152 134 L180 124 L166 78 L130 60 Q100 80 70 60 Z",
        seams: "M70 60 Q100 88 130 60 M58 198 H142 M24 116 L52 126 M176 116 L148 126",
      };
    case "knit":
      return {
        body: "M72 58 L40 76 L20 178 L44 184 L58 122 L58 206 L142 206 L142 122 L156 184 L180 178 L160 76 L128 58 Q100 76 72 58 Z",
        seams:
          "M72 58 Q100 86 128 58 M58 192 H142 M66 192 V206 M76 192 V206 M86 192 V206 M96 192 V206 M106 192 V206 M116 192 V206 M126 192 V206 M136 192 V206 M23 166 L47 172 M177 166 L153 172",
      };
    case "shell":
      return {
        body: "M74 58 L40 76 L20 180 L44 186 L58 124 L58 208 L142 208 L142 124 L156 186 L180 180 L160 76 L126 58 L122 38 H78 Z",
        seams: "M100 38 V208 M74 58 Q100 70 126 58 M68 150 H90 M110 150 H132 M68 150 V176 M132 150 V176 M24 168 L47 174 M176 168 L153 174",
      };
    case "overshirt":
      return {
        body: "M76 56 L40 74 L20 180 L44 186 L58 124 L58 208 L142 208 L142 124 L156 186 L180 180 L160 74 L124 56 L100 74 Z",
        seams:
          "M100 74 V208 M76 56 L88 86 L100 74 L112 86 L124 56 M68 104 H90 V128 H68 Z M110 104 H132 V128 H110 Z M24 168 L47 174 M176 168 L153 174",
        dots: [
          [104, 96],
          [104, 124],
          [104, 152],
          [104, 180],
        ],
      };
    case "cargo":
      return {
        body: "M62 32 H138 L150 212 H108 L100 96 L92 212 H50 Z",
        seams: "M61 46 H139 M100 46 V96 M55 112 H80 V152 H53 M145 112 H120 V152 H147 M55 122 H80 M145 122 H120 M51 200 H92 M108 200 H149",
      };
    case "trouser":
      return {
        body: "M64 32 H136 L146 212 H108 L100 92 L92 212 H54 Z",
        seams: "M63 46 H137 M100 46 V92 M78 46 L73 212 M122 46 L127 212 M72 46 Q74 62 64 68 M128 46 Q126 62 136 68",
      };
    case "cap":
      return {
        body: "M56 150 Q54 78 108 78 Q164 78 164 150 Z M56 150 Q26 146 12 164 Q40 160 64 162 Z",
        seams: "M108 78 Q92 110 90 150 M108 78 Q128 110 130 150 M56 150 H164",
        dots: [[108, 77]],
      };
    case "tote":
      return {
        body: "M52 104 H148 L154 212 H46 Z",
        seams: "M76 104 Q76 36 100 36 Q124 36 124 104 M86 104 Q86 48 100 48 Q114 48 114 104 M50 122 H150 M76 104 V122 M86 104 V122 M114 104 V122 M124 104 V122",
      };
    case "beanie":
      return {
        body: "M56 152 Q54 70 100 70 Q146 70 144 152 Z M50 152 H150 V184 H50 Z",
        seams:
          "M62 152 V184 M74 152 V184 M86 152 V184 M98 152 V184 M110 152 V184 M122 152 V184 M134 152 V184 M100 70 Q88 110 86 152 M100 70 Q112 110 114 152",
      };
  }
}

/** A flat technical drawing of a garment, filled in the piece's colour. Decorative. */
export function GarmentFlat({ garment, colour }: { garment: Garment; colour: Colour }) {
  const s = shapes(garment);
  return (
    <svg className={styles.flat} viewBox="0 0 200 240" aria-hidden="true" focusable="false">
      <path d={s.body} fill={FILL[colour]} stroke={EDGE[colour]} strokeWidth="1.25" strokeLinejoin="round" />
      <path d={s.seams} fill="none" stroke={SEAM[colour]} strokeWidth="1" strokeLinecap="square" />
      {"dots" in s && s.dots
        ? s.dots.map(([x, y]) => <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill={SEAM[colour]} />)
        : null}
    </svg>
  );
}
