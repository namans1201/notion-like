import { useState } from "react";
import { useNavigate } from "react-router-dom";

const SECRET_PIECE = 23;

// Classic jigsaw puzzle piece with rounded tabs/blanks
function puzzlePath(row: number, col: number, cols: number, rows: number, w: number, h: number) {
  const tabSize = w * 0.12;
  const neck = w * 0.06;

  const hasTop = row > 0;
  const hasRight = col < cols - 1;
  const hasBottom = row < rows - 1;
  const hasLeft = col > 0;

  // Deterministic tab direction
  const seed = row * 1000 + col;
  const topOut = ((seed * 3 + 7) % 2) === 0;
  const rightOut = ((seed * 5 + 11) % 2) === 0;
  const bottomOut = (((seed + 1) * 3 + 7) % 2) === 0;
  const leftOut = (((row * 1000 + col - 1) * 5 + 11) % 2) !== 0;

  const mx = w / 2;
  const my = h / 2;

  let d = `M 0 0`;

  // Top edge
  if (hasTop) {
    const dir = topOut ? -1 : 1;
    d += ` L ${mx - neck * 1.8} 0`;
    d += ` C ${mx - neck * 1.2} 0, ${mx - neck * 1.5} ${dir * tabSize * 0.3}, ${mx - neck} ${dir * tabSize * 0.5}`;
    d += ` C ${mx - neck * 0.3} ${dir * tabSize * 0.9}, ${mx - tabSize} ${dir * tabSize * 1.4}, ${mx} ${dir * tabSize * 1.4}`;
    d += ` C ${mx + tabSize} ${dir * tabSize * 1.4}, ${mx + neck * 0.3} ${dir * tabSize * 0.9}, ${mx + neck} ${dir * tabSize * 0.5}`;
    d += ` C ${mx + neck * 1.5} ${dir * tabSize * 0.3}, ${mx + neck * 1.2} 0, ${mx + neck * 1.8} 0`;
  }
  d += ` L ${w} 0`;

  // Right edge
  if (hasRight) {
    const dir = rightOut ? 1 : -1;
    d += ` L ${w} ${my - neck * 1.8}`;
    d += ` C ${w} ${my - neck * 1.2}, ${w + dir * tabSize * 0.3} ${my - neck * 1.5}, ${w + dir * tabSize * 0.5} ${my - neck}`;
    d += ` C ${w + dir * tabSize * 0.9} ${my - neck * 0.3}, ${w + dir * tabSize * 1.4} ${my - tabSize}, ${w + dir * tabSize * 1.4} ${my}`;
    d += ` C ${w + dir * tabSize * 1.4} ${my + tabSize}, ${w + dir * tabSize * 0.9} ${my + neck * 0.3}, ${w + dir * tabSize * 0.5} ${my + neck}`;
    d += ` C ${w + dir * tabSize * 0.3} ${my + neck * 1.5}, ${w} ${my + neck * 1.2}, ${w} ${my + neck * 1.8}`;
  }
  d += ` L ${w} ${h}`;

  // Bottom edge (right to left)
  if (hasBottom) {
    const dir = bottomOut ? 1 : -1;
    d += ` L ${mx + neck * 1.8} ${h}`;
    d += ` C ${mx + neck * 1.2} ${h}, ${mx + neck * 1.5} ${h + dir * tabSize * 0.3}, ${mx + neck} ${h + dir * tabSize * 0.5}`;
    d += ` C ${mx + neck * 0.3} ${h + dir * tabSize * 0.9}, ${mx + tabSize} ${h + dir * tabSize * 1.4}, ${mx} ${h + dir * tabSize * 1.4}`;
    d += ` C ${mx - tabSize} ${h + dir * tabSize * 1.4}, ${mx - neck * 0.3} ${h + dir * tabSize * 0.9}, ${mx - neck} ${h + dir * tabSize * 0.5}`;
    d += ` C ${mx - neck * 1.5} ${h + dir * tabSize * 0.3}, ${mx - neck * 1.2} ${h}, ${mx - neck * 1.8} ${h}`;
  }
  d += ` L 0 ${h}`;

  // Left edge (bottom to top)
  if (hasLeft) {
    const dir = leftOut ? -1 : 1;
    d += ` L 0 ${my + neck * 1.8}`;
    d += ` C 0 ${my + neck * 1.2}, ${dir * tabSize * 0.3} ${my + neck * 1.5}, ${dir * tabSize * 0.5} ${my + neck}`;
    d += ` C ${dir * tabSize * 0.9} ${my + neck * 0.3}, ${dir * tabSize * 1.4} ${my + tabSize}, ${dir * tabSize * 1.4} ${my}`;
    d += ` C ${dir * tabSize * 1.4} ${my - tabSize}, ${dir * tabSize * 0.9} ${my - neck * 0.3}, ${dir * tabSize * 0.5} ${my - neck}`;
    d += ` C ${dir * tabSize * 0.3} ${my - neck * 1.5}, 0 ${my - neck * 1.2}, 0 ${my - neck * 1.8}`;
  }
  d += ` L 0 0 Z`;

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

  const pw = 100;
  const ph = 100;
  const pad = pw * 0.3;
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

          const baseFill = isLight ? 13 : 7;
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
                stroke="hsl(0,0%,20%)"
                strokeWidth="0.6"
                strokeLinejoin="round"
                className="transition-colors duration-300"
              />
              {/* Secret keyhole hint */}
              {isSecret && isHovered && (
                <g opacity="0.18">
                  <circle cx={pw / 2} cy={ph / 2 - 5} r="5" fill="none" stroke="white" strokeWidth="1" />
                  <rect x={pw / 2 - 1.5} y={ph / 2} width="3" height="8" rx="1" fill="white" />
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
