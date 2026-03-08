import { useState } from "react";
import { useNavigate } from "react-router-dom";

const SECRET_PIECE = 23;

// Squared puzzle piece path with angular tabs (no curves)
function puzzlePath(row: number, col: number, cols: number, rows: number, w: number, h: number) {
  const tabW = w * 0.18;
  const tabH = h * 0.18;

  const seed = (row * cols + col) * 7 + 13;
  const rightOut = seed % 2 === 0;
  const bottomOut = (seed + 1) % 2 === 0;

  const leftSeed = (row * cols + (col - 1)) * 7 + 13;
  const leftOut = leftSeed % 2 !== 0;

  const topSeed = ((row - 1) * cols + col) * 7 + 13;
  const topOut = (topSeed + 1) % 2 !== 0;

  const hasTop = row > 0;
  const hasRight = col < cols - 1;
  const hasBottom = row < rows - 1;
  const hasLeft = col > 0;

  let d = "M 0 0";

  // Top edge
  if (hasTop) {
    const mid = w / 2;
    const dir = topOut ? -1 : 1;
    d += ` L ${mid - tabW} 0`;
    d += ` L ${mid - tabW} ${dir * tabH}`;
    d += ` L ${mid + tabW} ${dir * tabH}`;
    d += ` L ${mid + tabW} 0`;
  }
  d += ` L ${w} 0`;

  // Right edge
  if (hasRight) {
    const mid = h / 2;
    const dir = rightOut ? 1 : -1;
    d += ` L ${w} ${mid - tabW}`;
    d += ` L ${w + dir * tabH} ${mid - tabW}`;
    d += ` L ${w + dir * tabH} ${mid + tabW}`;
    d += ` L ${w} ${mid + tabW}`;
  }
  d += ` L ${w} ${h}`;

  // Bottom edge
  if (hasBottom) {
    const mid = w / 2;
    const dir = bottomOut ? 1 : -1;
    d += ` L ${mid + tabW} ${h}`;
    d += ` L ${mid + tabW} ${h + dir * tabH}`;
    d += ` L ${mid - tabW} ${h + dir * tabH}`;
    d += ` L ${mid - tabW} ${h}`;
  }
  d += ` L 0 ${h}`;

  // Left edge
  if (hasLeft) {
    const mid = h / 2;
    const dir = leftOut ? -1 : 1;
    d += ` L 0 ${mid + tabW}`;
    d += ` L ${dir * tabH} ${mid + tabW}`;
    d += ` L ${dir * tabH} ${mid - tabW}`;
    d += ` L 0 ${mid - tabW}`;
  }
  d += " L 0 0 Z";

  return d;
}

export default function Login() {
  const navigate = useNavigate();
  const [hoveredPiece, setHoveredPiece] = useState<number | null>(null);
  const [clickedSecret, setClickedSecret] = useState(false);

  const cols = 8;
  const rows = 5;

  const handlePieceClick = (index: number) => {
    if (index === SECRET_PIECE) {
      setClickedSecret(true);
      setTimeout(() => {
        localStorage.setItem("notecraft-auth", "true");
        navigate("/");
      }, 800);
    }
  };

  // Piece size in SVG units
  const pw = 100;
  const ph = 100;
  const pad = pw * 0.25;
  const svgW = cols * pw + pad * 2;
  const svgH = rows * ph + pad * 2;

  return (
    <div className="h-screen w-screen bg-black relative overflow-hidden flex items-center justify-center">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;700&display=swap');`}</style>

      {/* Full-screen SVG puzzle */}
      <svg
        viewBox={`0 0 ${svgW} ${svgH}`}
        preserveAspectRatio="xMidYMid slice"
        className={`absolute inset-0 w-full h-full transition-all duration-700 ${
          clickedSecret ? "scale-105 opacity-0" : ""
        }`}
      >
        {Array.from({ length: rows * cols }).map((_, i) => {
          const row = Math.floor(i / cols);
          const col = i % cols;
          const isSecret = i === SECRET_PIECE;
          const isHovered = hoveredPiece === i;
          const isLight = (row + col) % 2 === 0;

          const baseFill = isLight ? 12 : 7;
          const hoverFill = isLight ? 20 : 15;

          return (
            <g
              key={i}
              transform={`translate(${pad + col * pw}, ${pad + row * ph})`}
              onMouseEnter={() => setHoveredPiece(i)}
              onMouseLeave={() => setHoveredPiece(null)}
              onClick={() => handlePieceClick(i)}
              className="cursor-pointer"
            >
              <path
                d={puzzlePath(row, col, cols, rows, pw, ph)}
                fill={
                  isSecret && isHovered
                    ? "hsl(0,0%,22%)"
                    : `hsl(0,0%,${isHovered ? hoverFill : baseFill}%)`
                }
                stroke="hsl(0,0%,18%)"
                strokeWidth="0.8"
                strokeLinejoin="miter"
                className="transition-colors duration-300"
              />
              {/* Secret keyhole hint */}
              {isSecret && isHovered && (
                <g opacity="0.2">
                  <rect x={pw / 2 - 5} y={ph / 2 - 10} width="10" height="10" fill="none" stroke="white" strokeWidth="1.2" />
                  <rect x={pw / 2 - 2} y={ph / 2} width="4" height="8" fill="white" />
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Center brand */}
      <div
        className={`relative z-10 text-center transition-all duration-700 pointer-events-none ${
          clickedSecret ? "scale-150 opacity-0" : ""
        }`}
      >
        <h1
          className="text-5xl md:text-7xl lg:text-8xl font-light tracking-wide text-white/90"
          style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 300 }}
        >
          Note<span className="text-white/25">Craft</span>
        </h1>
      </div>

      {/* Click flash */}
      {clickedSecret && (
        <div className="absolute inset-0 z-20 flex items-center justify-center">
          <div className="w-3 h-3 rounded-full bg-white/80 animate-ping" />
        </div>
      )}
    </div>
  );
}
