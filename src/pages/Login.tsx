import { useState } from "react";
import { useNavigate } from "react-router-dom";

const SECRET_PIECE = 23;

export default function Login() {
  const navigate = useNavigate();
  const [hoveredPiece, setHoveredPiece] = useState<number | null>(null);
  const [clickedSecret, setClickedSecret] = useState(false);

  const cols = 8;
  const rows = 6;

  const handlePieceClick = (index: number) => {
    if (index === SECRET_PIECE) {
      setClickedSecret(true);
      setTimeout(() => {
        localStorage.setItem("notecraft-auth", "true");
        navigate("/");
      }, 800);
    }
  };

  return (
    <div className="h-screen w-screen bg-black relative overflow-hidden flex items-center justify-center">
      {/* Google Sans Pro font */}
      <link
        href="https://fonts.googleapis.com/css2?family=Product+Sans:wght@400;700&display=swap"
        rel="stylesheet"
      />
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Outfit:wght@300;400;700&display=swap');
      `}</style>

      {/* Full-screen puzzle grid */}
      <div
        className={`absolute inset-0 grid transition-all duration-700 ${
          clickedSecret ? "scale-105 opacity-0" : ""
        }`}
        style={{
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
          gap: "1px",
        }}
      >
        {Array.from({ length: rows * cols }).map((_, i) => {
          const row = Math.floor(i / cols);
          const col = i % cols;
          const isSecret = i === SECRET_PIECE;
          const isHovered = hoveredPiece === i;
          const isLight = (row + col) % 2 === 0;

          // Base lightness
          const baseLightness = isLight ? 12 : 8;
          const hoverLightness = isLight ? 18 : 14;

          return (
            <div
              key={i}
              onMouseEnter={() => setHoveredPiece(i)}
              onMouseLeave={() => setHoveredPiece(null)}
              onClick={() => handlePieceClick(i)}
              className="cursor-pointer relative transition-all duration-300"
              style={{
                backgroundColor: `hsl(0, 0%, ${isHovered ? hoverLightness : baseLightness}%)`,
                ...(isSecret && isHovered
                  ? { backgroundColor: "hsl(0, 0%, 20%)" }
                  : {}),
              }}
            >
              {/* Inner border lines to look like puzzle edges */}
              <div className="absolute inset-0 border border-white/[0.04]" />

              {/* Secret piece keyhole hint */}
              {isSecret && isHovered && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="flex flex-col items-center opacity-20 transition-opacity duration-500">
                    <div className="w-3 h-3 rounded-full border border-white" />
                    <div className="w-1.5 h-3 bg-white rounded-sm -mt-0.5" />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Center brand */}
      <div
        className={`relative z-10 text-center transition-all duration-700 ${
          clickedSecret ? "scale-150 opacity-0" : ""
        }`}
      >
        <h1
          className="text-5xl md:text-7xl lg:text-8xl font-normal tracking-wide text-white/90"
          style={{ fontFamily: "'Outfit', 'Product Sans', sans-serif", fontWeight: 300 }}
        >
          Note<span className="text-white/30">Craft</span>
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
