import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

const SECRET_PIECE = 22;

type Edge = -1 | 0 | 1; // -1 inward, 0 flat border, 1 outward

function seededSign(seed: number) {
  return ((Math.sin(seed * 12.9898) * 43758.5453) % 1) > 0 ? 1 : -1;
}

function buildConnectors(rows: number, cols: number) {
  const horizontal: Edge[][] = Array.from({ length: rows + 1 }, (_, r) =>
    Array.from({ length: cols }, (_, c) => {
      if (r === 0 || r === rows) return 0;
      return seededSign(r * 101 + c * 37) as Edge;
    })
  );

  const vertical: Edge[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols + 1 }, (_, c) => {
      if (c === 0 || c === cols) return 0;
      return seededSign(r * 73 + c * 131 + 17) as Edge;
    })
  );

  return { horizontal, vertical };
}

function edgeTop(w: number, side: Edge, depth: number) {
  if (side === 0) return `L ${w} 0`;
  const dir = -side; // top outward goes negative y
  const x1 = w * 0.35;
  const x2 = w * 0.65;
  const xmid = w * 0.5;
  const neck = w * 0.09;

  return [
    `L ${x1} 0`,
    `C ${x1 + neck} 0, ${xmid - neck * 1.2} ${dir * depth * 0.7}, ${xmid} ${dir * depth}`,
    `C ${xmid + neck * 1.2} ${dir * depth * 0.7}, ${x2 - neck} 0, ${x2} 0`,
    `L ${w} 0`,
  ].join(" ");
}

function edgeRight(w: number, h: number, side: Edge, depth: number) {
  if (side === 0) return `L ${w} ${h}`;
  const dir = side; // right outward positive x
  const y1 = h * 0.35;
  const y2 = h * 0.65;
  const ymid = h * 0.5;
  const neck = h * 0.09;

  return [
    `L ${w} ${y1}`,
    `C ${w} ${y1 + neck}, ${w + dir * depth * 0.7} ${ymid - neck * 1.2}, ${w + dir * depth} ${ymid}`,
    `C ${w + dir * depth * 0.7} ${ymid + neck * 1.2}, ${w} ${y2 - neck}, ${w} ${y2}`,
    `L ${w} ${h}`,
  ].join(" ");
}

function edgeBottom(w: number, h: number, side: Edge, depth: number) {
  if (side === 0) return `L 0 ${h}`;
  const dir = side; // bottom outward positive y
  const x1 = w * 0.65;
  const x2 = w * 0.35;
  const xmid = w * 0.5;
  const neck = w * 0.09;

  return [
    `L ${x1} ${h}`,
    `C ${x1 - neck} ${h}, ${xmid + neck * 1.2} ${h + dir * depth * 0.7}, ${xmid} ${h + dir * depth}`,
    `C ${xmid - neck * 1.2} ${h + dir * depth * 0.7}, ${x2 + neck} ${h}, ${x2} ${h}`,
    `L 0 ${h}`,
  ].join(" ");
}

function edgeLeft(h: number, side: Edge, depth: number) {
  if (side === 0) return `L 0 0`;
  const dir = -side; // left outward negative x
  const y1 = h * 0.65;
  const y2 = h * 0.35;
  const ymid = h * 0.5;
  const neck = h * 0.09;

  return [
    `L 0 ${y1}`,
    `C 0 ${y1 - neck}, ${dir * depth * 0.7} ${ymid + neck * 1.2}, ${dir * depth} ${ymid}`,
    `C ${dir * depth * 0.7} ${ymid - neck * 1.2}, 0 ${y2 + neck}, 0 ${y2}`,
    `L 0 0`,
  ].join(" ");
}

function puzzlePiecePath(w: number, h: number, edges: { top: Edge; right: Edge; bottom: Edge; left: Edge }) {
  const depth = Math.min(w, h) * 0.18;
  return [
    `M 0 0`,
    edgeTop(w, edges.top, depth),
    edgeRight(w, h, edges.right, depth),
    edgeBottom(w, h, edges.bottom, depth),
    edgeLeft(h, edges.left, depth),
    `Z`,
  ].join(" ");
}

export default function Login() {
  const navigate = useNavigate();
  const [hoveredPiece, setHoveredPiece] = useState<number | null>(null);
  const [clickedSecret, setClickedSecret] = useState(false);

  const cols = 8;
  const rows = 5;

  const connectors = useMemo(() => buildConnectors(rows, cols), [rows, cols]);

  const pieceW = 120;
  const pieceH = 120;
  const pad = 32;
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
    <div className="h-screen w-screen relative overflow-hidden bg-[hsl(0_0%_96%)]">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Google+Sans:wght@400;500&display=swap');`}</style>

      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        preserveAspectRatio="xMidYMid slice"
        className={`absolute inset-0 w-full h-full transition-all duration-700 ${clickedSecret ? "opacity-0 scale-105" : "opacity-100"}`}
      >
        {Array.from({ length: rows * cols }).map((_, i) => {
          const row = Math.floor(i / cols);
          const col = i % cols;
          const isSecret = i === SECRET_PIECE;
          const isHovered = hoveredPiece === i;

          const top = connectors.horizontal[row][col];
          const right = connectors.vertical[row][col + 1];
          const bottom = (connectors.horizontal[row + 1][col] * -1) as Edge;
          const left = (connectors.vertical[row][col] * -1) as Edge;

          return (
            <g
              key={i}
              transform={`translate(${pad + col * pieceW}, ${pad + row * pieceH})`}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredPiece(i)}
              onMouseLeave={() => setHoveredPiece(null)}
              onClick={() => handlePieceClick(i)}
            >
              <path
                d={puzzlePiecePath(pieceW, pieceH, { top, right, bottom, left })}
                fill={isHovered ? "hsl(0 0% 93%)" : "hsl(0 0% 95%)"}
                stroke={isSecret && isHovered ? "hsl(0 0% 48%)" : "hsl(0 0% 72%)"}
                strokeWidth="1.1"
                className="transition-all duration-200"
              />

              {isSecret && isHovered && (
                <g opacity="0.28">
                  <circle cx={pieceW / 2} cy={pieceH / 2 - 6} r="6" fill="none" stroke="hsl(0 0% 25%)" strokeWidth="1.2" />
                  <rect x={pieceW / 2 - 2} y={pieceH / 2} width="4" height="10" rx="1" fill="hsl(0 0% 25%)" />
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
