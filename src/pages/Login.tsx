import { useState } from "react";
import { useNavigate } from "react-router-dom";

const PUZZLE_COUNT = 24;

// The secret piece index (randomized feel but fixed)
const SECRET_PIECE = 17;

// Generate puzzle piece SVG path with connectors
function puzzlePath(row: number, col: number, cols: number, rows: number, size: number) {
  const tab = size * 0.2;
  const blank = size * 0.2;
  const x = 0;
  const y = 0;
  const w = size;
  const h = size;

  // Determine which sides have tabs (outward) vs blanks (inward)
  const hasRight = col < cols - 1;
  const hasBottom = row < rows - 1;
  const hasLeft = col > 0;
  const hasTop = row > 0;

  // Seeded pseudo-random for consistent tab directions
  const seed = (row * cols + col) * 7 + 13;
  const rightOut = seed % 2 === 0;
  const bottomOut = (seed + 1) % 2 === 0;
  const leftOut = ((row * cols + (col - 1)) * 7 + 13) % 2 !== 0;
  const topOut = (((row - 1) * cols + col) * 7 + 13 + 1) % 2 !== 0;

  let d = `M ${x} ${y}`;

  // Top edge
  if (hasTop) {
    const mid = w / 2;
    const dir = topOut ? -1 : 1;
    d += ` L ${x + mid - tab} ${y}`;
    d += ` C ${x + mid - tab} ${y + dir * blank}, ${x + mid + tab} ${y + dir * blank}, ${x + mid + tab} ${y}`;
    d += ` L ${x + w} ${y}`;
  } else {
    d += ` L ${x + w} ${y}`;
  }

  // Right edge
  if (hasRight) {
    const mid = h / 2;
    const dir = rightOut ? 1 : -1;
    d += ` L ${x + w} ${y + mid - tab}`;
    d += ` C ${x + w + dir * blank} ${y + mid - tab}, ${x + w + dir * blank} ${y + mid + tab}, ${x + w} ${y + mid + tab}`;
    d += ` L ${x + w} ${y + h}`;
  } else {
    d += ` L ${x + w} ${y + h}`;
  }

  // Bottom edge
  if (hasBottom) {
    const mid = w / 2;
    const dir = bottomOut ? 1 : -1;
    d += ` L ${x + mid + tab} ${y + h}`;
    d += ` C ${x + mid + tab} ${y + h + dir * blank}, ${x + mid - tab} ${y + h + dir * blank}, ${x + mid - tab} ${y + h}`;
    d += ` L ${x} ${y + h}`;
  } else {
    d += ` L ${x} ${y + h}`;
  }

  // Left edge
  if (hasLeft) {
    const mid = h / 2;
    const dir = leftOut ? -1 : 1;
    d += ` L ${x} ${y + mid + tab}`;
    d += ` C ${x + dir * blank} ${y + mid + tab}, ${x + dir * blank} ${y + mid - tab}, ${x} ${y + mid - tab}`;
    d += ` L ${x} ${y}`;
  } else {
    d += ` L ${x} ${y}`;
  }

  d += " Z";
  return d;
}

export default function Login() {
  const navigate = useNavigate();
  const [hoveredPiece, setHoveredPiece] = useState<number | null>(null);
  const [clickedSecret, setClickedSecret] = useState(false);

  const cols = 6;
  const rows = 4;
  const pieceSize = 80;

  const handlePieceClick = (index: number) => {
    if (index === SECRET_PIECE) {
      setClickedSecret(true);
      // Store auth and navigate after animation
      setTimeout(() => {
        localStorage.setItem("notecraft-auth", "true");
        navigate("/");
      }, 800);
    }
  };

  return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center relative overflow-hidden">
      {/* Subtle grain texture overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noise'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noise)' fill='white'/%3E%3C/svg%3E")`,
        }}
      />

      {/* Title */}
      <div
        className={`relative z-10 mb-12 transition-all duration-700 ${
          clickedSecret ? "scale-150 opacity-0" : ""
        }`}
      >
        <h1
          className="text-5xl md:text-7xl font-bold tracking-[0.2em] text-white uppercase"
          style={{ fontFamily: "'Georgia', serif" }}
        >
          Note
          <span className="text-white/40">Craft</span>
        </h1>
        <div className="h-px w-full bg-gradient-to-r from-transparent via-white/30 to-transparent mt-4" />
        <p className="text-white/20 text-xs tracking-[0.5em] uppercase text-center mt-3">
          Your private canvas
        </p>
      </div>

      {/* Puzzle Grid */}
      <div
        className={`relative z-10 transition-all duration-700 ${
          clickedSecret ? "scale-110 opacity-0" : ""
        }`}
      >
        <svg
          width={cols * pieceSize}
          height={rows * pieceSize}
          viewBox={`-${pieceSize * 0.25} -${pieceSize * 0.25} ${cols * pieceSize + pieceSize * 0.5} ${rows * pieceSize + pieceSize * 0.5}`}
          className="max-w-[90vw] max-h-[50vh]"
        >
          {Array.from({ length: rows * cols }).map((_, i) => {
            const row = Math.floor(i / cols);
            const col = i % cols;
            const isSecret = i === SECRET_PIECE;
            const isHovered = hoveredPiece === i;

            // Alternate between white and near-black pieces in a checkerboard
            const isLight = (row + col) % 2 === 0;

            return (
              <g
                key={i}
                transform={`translate(${col * pieceSize}, ${row * pieceSize})`}
                onMouseEnter={() => setHoveredPiece(i)}
                onMouseLeave={() => setHoveredPiece(null)}
                onClick={() => handlePieceClick(i)}
                className="cursor-pointer"
                style={{ transition: "transform 0.3s ease" }}
              >
                <path
                  d={puzzlePath(row, col, cols, rows, pieceSize)}
                  fill={
                    isSecret && isHovered
                      ? "hsl(0, 0%, 25%)"
                      : isLight
                      ? `hsl(0, 0%, ${isHovered ? 95 : 88}%)`
                      : `hsl(0, 0%, ${isHovered ? 22 : 15}%)`
                  }
                  stroke="hsl(0, 0%, 30%)"
                  strokeWidth="0.5"
                  className="transition-all duration-300"
                  style={{
                    filter: isHovered
                      ? isSecret
                        ? "drop-shadow(0 0 12px rgba(255,255,255,0.15))"
                        : "drop-shadow(0 0 6px rgba(255,255,255,0.05))"
                      : "none",
                  }}
                />
                {/* Very subtle keyhole hint on the secret piece — only on hover */}
                {isSecret && isHovered && (
                  <g opacity="0.25" className="transition-opacity duration-500">
                    <circle
                      cx={pieceSize / 2}
                      cy={pieceSize / 2 - 6}
                      r="5"
                      fill="none"
                      stroke="white"
                      strokeWidth="1"
                    />
                    <rect
                      x={pieceSize / 2 - 2}
                      y={pieceSize / 2 - 1}
                      width="4"
                      height="10"
                      rx="1"
                      fill="white"
                    />
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Ambient glow on secret click */}
      {clickedSecret && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="w-4 h-4 rounded-full bg-white animate-ping" />
        </div>
      )}
    </div>
  );
}
