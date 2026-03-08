import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const SECRET_PIECE = 38;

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

/**
 * Classic jigsaw tab along the TOP edge, going left→right.
 * dir = -1 means tab protrudes upward (negative Y), +1 means downward.
 */
function jigsawTab(
  length: number,
  depth: number,
  dir: number,
  startX: number,
  startY: number,
  horizontal: boolean
): string {
  // Positions along the edge as fractions
  const neckStart = 0.34;
  const neckEnd = 0.66;
  const neckWidth = 0.08; // how much the neck pinches
  const bulbWidth = 0.20; // how wide the bulb extends beyond neck
  const bulbDepth = depth;
  const neckDepth = bulbDepth * 0.38;

  if (horizontal) {
    // Edge runs along X axis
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
      // Neck entry - pinch inward slightly then go to neck depth
      `C ${ns} ${y}, ${ns + nw} ${y}, ${ns + nw} ${y + nd}`,
      // Neck to bulb left - flare out
      `C ${ns + nw} ${y + nd * 1.4}, ${mid - bw} ${y + bd}, ${mid} ${y + bd}`,
      // Bulb right side - mirror
      `C ${mid + bw} ${y + bd}, ${ne - nw} ${y + nd * 1.4}, ${ne - nw} ${y + nd}`,
      // Neck exit back to edge
      `C ${ne - nw} ${y}, ${ne} ${y}, ${ne} ${y}`,
    ].join(" ");
  } else {
    // Edge runs along Y axis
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

  // Top edge (left to right)
  if (edges.top === 0) {
    parts.push(`L ${w} 0`);
  } else {
    parts.push(jigsawTab(w, depthY, -edges.top, 0, 0, true));
    parts.push(`L ${w} 0`);
  }

  // Right edge (top to bottom)
  if (edges.right === 0) {
    parts.push(`L ${w} ${h}`);
  } else {
    parts.push(jigsawTab(h, depthX, edges.right, w, 0, false));
    parts.push(`L ${w} ${h}`);
  }

  // Bottom edge (right to left)
  if (edges.bottom === 0) {
    parts.push(`L 0 ${h}`);
  } else {
    // We draw right-to-left, so flip the direction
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

  // Left edge (bottom to top)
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

export default function Login() {
  const navigate = useNavigate();
  const [hoveredPiece, setHoveredPiece] = useState<number | null>(null);
  const [clickedSecret, setClickedSecret] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);

  const cols = 12;
  const rows = 7;

  const connectors = useMemo(() => buildConnectors(rows, cols), [rows, cols]);

  useEffect(() => {
    setIsLoaded(true);
  }, []);

  const pieceW = 90;
  const pieceH = 90;
  const pad = 40;
  const svgW = cols * pieceW + pad * 2;
  const svgH = rows * pieceH + pad * 2;

  const handlePieceClick = (index: number) => {
    if (index !== SECRET_PIECE) return;
    setClickedSecret(true);
    setTimeout(() => {
      localStorage.setItem("notecraft-auth", "true");
      navigate("/");
    }, 700);
  };

  return (
    <div className="h-screen w-screen relative overflow-hidden bg-[hsl(0_0%_88%)]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500&display=swap');`}</style>

      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        preserveAspectRatio="xMidYMid slice"
        className={`absolute inset-0 w-full h-full transition-all duration-700 ${clickedSecret ? "opacity-0 scale-105" : "opacity-100"}`}
      >
        <defs>
          <filter id="piece-shadow" x="-10%" y="-10%" width="120%" height="120%">
            <feDropShadow dx="1" dy="1.5" stdDeviation="1.5" floodColor="hsl(0 0% 0%)" floodOpacity="0.15" />
          </filter>
        </defs>
        {Array.from({ length: rows * cols }).map((_, i) => {
          const row = Math.floor(i / cols);
          const col = i % cols;
          const isSecret = i === SECRET_PIECE;
          const isHovered = hoveredPiece === i;
          const delay = (row * 0.04 + col * 0.03) * 1000;

          const top = connectors.horizontal[row][col];
          const right = connectors.vertical[row][col + 1];
          const bottom = (connectors.horizontal[row + 1][col] * -1) as Edge;
          const left = (connectors.vertical[row][col] * -1) as Edge;

          return (
            <g
              key={i}
              transform={`translate(${pad + col * pieceW}, ${pad + row * pieceH})`}
              className="cursor-pointer"
              style={{
                opacity: isLoaded ? 1 : 0,
                transform: isLoaded ? "translateY(0)" : "translateY(8px)",
                transition: "opacity 450ms ease-out, transform 450ms ease-out",
                transitionDelay: `${delay}ms`,
              }}
              onMouseEnter={() => setHoveredPiece(i)}
              onMouseLeave={() => setHoveredPiece(null)}
              onClick={() => handlePieceClick(i)}
            >
              <path
                d={puzzlePiecePath(pieceW, pieceH, { top, right, bottom, left })}
                fill={isHovered ? "hsl(0 0% 98%)" : "hsl(0 0% 96%)"}
                stroke={isSecret && isHovered ? "hsl(0 0% 40%)" : "hsl(0 0% 75%)"}
                strokeWidth="2.5"
                strokeLinejoin="round"
                filter="url(#piece-shadow)"
                className="transition-all duration-200"
              />

              {isSecret && isHovered && (
                <g opacity="0.25">
                  <circle cx={pieceW / 2} cy={pieceH / 2 - 6} r="5.5" fill="none" stroke="hsl(0 0% 25%)" strokeWidth="1.2" />
                  <rect x={pieceW / 2 - 1.8} y={pieceH / 2} width="3.6" height="9" rx="1" fill="hsl(0 0% 25%)" />
                </g>
              )}
            </g>
          );
        })}
      </svg>

      <div className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-all duration-700 ${clickedSecret ? "opacity-0 scale-110" : "opacity-100"}`}>
        <h1
          className="text-[clamp(2.5rem,8vw,6rem)] tracking-wide text-[hsl(0_0%_15%)]"
          style={{ fontFamily: '"Google Sans", "Product Sans", system-ui, sans-serif', fontWeight: 500 }}
        >
          NoteCraft
        </h1>
      </div>
    </div>
  );
}
