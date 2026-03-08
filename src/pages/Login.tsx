import { useMemo, useState, useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";

type Edge = -1 | 0 | 1;

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function seededSign(seed: number): 1 | -1 {
  return seededRandom(seed) > 0.5 ? 1 : -1;
}

function buildConnectors(rows: number, cols: number) {
  const horizontal: Edge[][] = Array.from({ length: rows + 1 }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      if (r === 0 || r === rows) return 0 as Edge;
      return seededSign(r * 101 + c * 37) as Edge;
    })
  );
  const vertical: Edge[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols + 1 }, (_, c) => {
      if (c === 0 || c === cols) return 0 as Edge;
      return seededSign(r * 73 + c * 131 + 17) as Edge;
    })
  );
  return { horizontal, vertical };
}

function jigsawTab(
  length: number,
  depth: number,
  dir: number,
  startX: number,
  startY: number,
  horizontal: boolean
): string {
  const neckStart = 0.34;
  const neckEnd = 0.66;
  const neckWidth = 0.08;
  const bulbWidth = 0.20;
  const bulbDepth = depth;
  const neckDepth = bulbDepth * 0.38;

  if (horizontal) {
    const ns = startX + length * neckStart;
    const ne = startX + length * neckEnd;
    const mid = startX + length * 0.5;
    const nw = length * neckWidth;
    const bw = length * bulbWidth;
    const y = startY;
    const nd = dir * neckDepth;
    const bd = dir * bulbDepth;

    return [
      `L ${ns} ${y}`,
      `C ${ns} ${y}, ${ns + nw} ${y}, ${ns + nw} ${y + nd}`,
      `C ${ns + nw} ${y + nd * 1.4}, ${mid - bw} ${y + bd}, ${mid} ${y + bd}`,
      `C ${mid + bw} ${y + bd}, ${ne - nw} ${y + nd * 1.4}, ${ne - nw} ${y + nd}`,
      `C ${ne - nw} ${y}, ${ne} ${y}, ${ne} ${y}`,
    ].join(" ");
  } else {
    const ns = startY + length * neckStart;
    const ne = startY + length * neckEnd;
    const mid = startY + length * 0.5;
    const nw = length * neckWidth;
    const bw = length * bulbWidth;
    const x = startX;
    const nd = dir * neckDepth;
    const bd = dir * bulbDepth;

    return [
      `L ${x} ${ns}`,
      `C ${x} ${ns}, ${x + nd} ${ns + nw}, ${x + nd} ${ns + nw}`,
      `C ${x + nd * 1.4} ${ns + nw}, ${x + bd} ${mid - bw}, ${x + bd} ${mid}`,
      `C ${x + bd} ${mid + bw}, ${x + nd * 1.4} ${ne - nw}, ${x + nd} ${ne - nw}`,
      `C ${x + nd} ${ne - nw}, ${x} ${ne}, ${x} ${ne}`,
    ].join(" ");
  }
}

function puzzlePiecePath(
  w: number,
  h: number,
  edges: { top: Edge; right: Edge; bottom: Edge; left: Edge }
) {
  const depthX = w * 0.22;
  const depthY = h * 0.22;
  const parts: string[] = [`M 0 0`];

  if (edges.top === 0) {
    parts.push(`L ${w} 0`);
  } else {
    parts.push(jigsawTab(w, depthY, -edges.top, 0, 0, true));
    parts.push(`L ${w} 0`);
  }

  if (edges.right === 0) {
    parts.push(`L ${w} ${h}`);
  } else {
    parts.push(jigsawTab(h, depthX, edges.right, w, 0, false));
    parts.push(`L ${w} ${h}`);
  }

  if (edges.bottom === 0) {
    parts.push(`L 0 ${h}`);
  } else {
    const dir = edges.bottom;
    const neckStart = 0.34;
    const neckEnd = 0.66;
    const neckWidth = 0.08;
    const bulbWidth = 0.20;
    const bulbDepth = depthY;
    const neckDepth = bulbDepth * 0.38;

    const ns = w * (1 - neckStart);
    const ne = w * (1 - neckEnd);
    const mid = w * 0.5;
    const nw = w * neckWidth;
    const nd = dir * neckDepth;
    const bd = dir * bulbDepth;

    parts.push(`L ${ns} ${h}`);
    parts.push(`C ${ns} ${h}, ${ns - nw} ${h}, ${ns - nw} ${h + nd}`);
    parts.push(`C ${ns - nw} ${h + nd * 1.4}, ${mid + bulbWidth * w} ${h + bd}, ${mid} ${h + bd}`);
    parts.push(`C ${mid - bulbWidth * w} ${h + bd}, ${ne + nw} ${h + nd * 1.4}, ${ne + nw} ${h + nd}`);
    parts.push(`C ${ne + nw} ${h}, ${ne} ${h}, ${ne} ${h}`);
    parts.push(`L 0 ${h}`);
  }

  if (edges.left === 0) {
    parts.push(`L 0 0`);
  } else {
    const dir = -edges.left;
    const neckStart = 0.34;
    const neckEnd = 0.66;
    const neckWidth = 0.08;
    const bulbWidth = 0.20;
    const bulbDepth = depthX;
    const neckDepth = bulbDepth * 0.38;

    const ns = h * (1 - neckStart);
    const ne = h * (1 - neckEnd);
    const mid = h * 0.5;
    const nw = h * neckWidth;
    const nd = dir * neckDepth;
    const bd = dir * bulbDepth;

    parts.push(`L 0 ${ns}`);
    parts.push(`C 0 ${ns}, ${nd} ${ns - nw}, ${nd} ${ns - nw}`);
    parts.push(`C ${nd * 1.4} ${ns - nw}, ${bd} ${mid + bulbWidth * h}, ${bd} ${mid}`);
    parts.push(`C ${bd} ${mid - bulbWidth * h}, ${nd * 1.4} ${ne + nw}, ${nd} ${ne + nw}`);
    parts.push(`C ${nd} ${ne + nw}, 0 ${ne}, 0 ${ne}`);
    parts.push(`L 0 0`);
  }

  parts.push(`Z`);
  return parts.join(" ");
}

// Secret piece — row 2, col 4
const SECRET_ROW = 2;
const SECRET_COL = 4;
const SECRET_PIECE = SECRET_ROW * 12 + SECRET_COL;

export default function Login() {
  const navigate = useNavigate();
  const [hoveredPiece, setHoveredPiece] = useState<number | null>(null);
  const [phase, setPhase] = useState<"assembling" | "idle" | "fadeTitle" | "splitPieces" | "done">("assembling");
  const [assembled, setAssembled] = useState(false);

  // Entrance: pieces fly in and assemble
  useEffect(() => {
    const t1 = setTimeout(() => setAssembled(true), 100);
    const t2 = setTimeout(() => setPhase("idle"), 3200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  const cols = 12;
  const rows = 7;

  const connectors = useMemo(() => buildConnectors(rows, cols), [rows, cols]);

  const pieceW = 90;
  const pieceH = 90;
  const pad = 40;
  const svgW = cols * pieceW + pad * 2;
  const svgH = rows * pieceH + pad * 2;

  const centerX = cols / 2;
  const centerY = rows / 2;

  const handlePieceClick = useCallback((index: number) => {
    if (index !== SECRET_PIECE || (phase !== "idle" && phase !== "assembling")) return;

    // Shatter immediately — title fades at the same time
    setPhase("splitPieces");

    // Navigate after pieces fly out
    setTimeout(() => {
      setPhase("done");
      localStorage.setItem("notecraft-auth", "true");
      navigate("/");
    }, 2000);
  }, [phase, navigate]);

  return (
    <div className="h-screen w-screen relative overflow-hidden bg-secondary">
      <div
        className="absolute inset-0"
        style={{
          transition: phase === "done" ? "opacity 0.4s ease" : "none",
          opacity: phase === "done" ? 0 : 1,
        }}
      >
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
          style={{ overflow: "visible" }}
        >
          <defs>
            <filter id="piece-shadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="1" dy="1.5" stdDeviation="1.5" floodColor="hsl(0 0% 0%)" floodOpacity="0.15" />
            </filter>
          </defs>
          {/* Map letters to pieces: "NoteCraft" on row 3, cols 2-10 */}
          {(() => {
            const letters = "NoteCraft";
            const letterRow = 3;
            const letterStartCol = 2;
            const letterMap = new Map<number, string>();
            for (let li = 0; li < letters.length; li++) {
              letterMap.set(letterRow * cols + (letterStartCol + li), letters[li]);
            }
            return null; // just to set up the map in closure — we use it below
          })()}
          {Array.from({ length: rows * cols }).map((_, i) => {
            const row = Math.floor(i / cols);
            const col = i % cols;
            const isSecret = i === SECRET_PIECE;
            const isHovered = hoveredPiece === i;

            const top = connectors.horizontal[row][col];
            const right = connectors.vertical[row][col + 1];
            const bottom = (connectors.horizontal[row + 1][col] * -1) as Edge;
            const left = (connectors.vertical[row][col] * -1) as Edge;

            // Letter mapping: "NoteCraft" on row 3, cols 2–10
            const letterRow = 3;
            const letterStartCol = 2;
            const letters = "NoteCraft";
            const letterIndex = row === letterRow ? col - letterStartCol : -1;
            const letter = letterIndex >= 0 && letterIndex < letters.length ? letters[letterIndex] : null;

            // Distance from center for both animations
            const dx = col - centerX;
            const dy = row - centerY;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;

            const baseX = pad + col * pieceW;
            const baseY = pad + row * pieceH;

            // Entrance
            const entranceMagnitude = 900;
            const entranceX = (dx / dist) * entranceMagnitude;
            const entranceY = (dy / dist) * entranceMagnitude;
            const entranceDelay = (Math.max(dist, 0.5)) * 0.12;

            // Exit explosion
            const exitMagnitude = 800;
            const exitX = (dx / dist) * exitMagnitude;
            const exitY = (dy / dist) * exitMagnitude;
            const exitDelay = dist * 0.04;

            const isAssembling = phase === "assembling";
            const isSplitting = phase === "splitPieces" || phase === "done";

            let tx = baseX;
            let ty = baseY;
            let transitionStyle = "none";
            let opacity = 1;

            if (isAssembling && !assembled) {
              tx = baseX + entranceX;
              ty = baseY + entranceY;
              opacity = 0;
            } else if (isAssembling && assembled) {
              tx = baseX;
              ty = baseY;
              transitionStyle = `transform 2s cubic-bezier(0.16, 1, 0.3, 1) ${entranceDelay}s, opacity 1.2s ease ${entranceDelay}s`;
              opacity = 1;
            } else if (isSplitting) {
              tx = baseX + exitX;
              ty = baseY + exitY;
              transitionStyle = `transform 1s cubic-bezier(0.4, 0, 0.2, 1) ${exitDelay}s, opacity 0.6s ease ${exitDelay + 0.3}s`;
              opacity = phase === "done" ? 0 : 1;
            }

            const clipId = `clip-${row}-${col}`;
            const piecePath = puzzlePiecePath(pieceW, pieceH, { top, right, bottom, left });

            return (
              <g
                key={i}
                style={{
                  transform: `translate(${tx}px, ${ty}px)`,
                  transition: transitionStyle,
                  opacity,
                }}
                className={isSecret ? "cursor-pointer" : "cursor-default"}
                onMouseEnter={() => setHoveredPiece(i)}
                onMouseLeave={() => setHoveredPiece(null)}
                onClick={() => handlePieceClick(i)}
              >
                {letter && (
                  <defs>
                    <clipPath id={clipId}>
                      <path d={piecePath} />
                    </clipPath>
                  </defs>
                )}
                <path
                  d={piecePath}
                  fill={isHovered ? "hsl(0 0% 91%)" : "hsl(0 0% 95%)"}
                  stroke="hsl(0 0% 75%)"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  filter="url(#piece-shadow)"
                  className="transition-colors duration-200"
                />
                {letter && (
                  <text
                    x={pieceW / 2}
                    y={pieceH / 2}
                    textAnchor="middle"
                    dominantBaseline="central"
                    clipPath={`url(#${clipId})`}
                    style={{
                      fontFamily: "Georgia, 'Times New Roman', serif",
                      fontWeight: 700,
                      fontSize: "48px",
                      fill: "hsl(0 0% 25%)",
                      pointerEvents: "none",
                      userSelect: "none",
                    }}
                  >
                    {letter}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
