import { useMemo, useState, useCallback, useEffect, useRef } from "react";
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

// Hidden loose piece — camouflaged on row 4, col 8
const HIDDEN_ROW = 4;
const HIDDEN_COL = 8;

export default function Login() {
  const navigate = useNavigate();
  const [hoveredPiece, setHoveredPiece] = useState<number | null>(null);
  const [phase, setPhase] = useState<"assembling" | "idle" | "splitPieces" | "focusSecret" | "zoomSecret">("assembling");
  const [assembled, setAssembled] = useState(false);
  const [loginStarted, setLoginStarted] = useState(false);

  // Loose piece drag state
  const [keyPlaced, setKeyPlaced] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const svgRef = useCallback((node: SVGSVGElement | null) => {
    svgElRef.current = node;
  }, []);
  const svgElRef = useRef<SVGSVGElement | null>(null);

  // Entrance: pieces fly in and assemble
  useEffect(() => {
    const t1 = setTimeout(() => setAssembled(true), 100);
    const t2 = setTimeout(() => setPhase("idle"), 3200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  useEffect(() => {
    if (!loginStarted) return;

    const focusTimer = window.setTimeout(() => setPhase("focusSecret"), 1100);
    const zoomTimer = window.setTimeout(() => setPhase("zoomSecret"), 1900);
    const navigateTimer = window.setTimeout(() => navigate("/"), 3100);

    return () => {
      window.clearTimeout(focusTimer);
      window.clearTimeout(zoomTimer);
      window.clearTimeout(navigateTimer);
    };
  }, [loginStarted, navigate]);

  const cols = 12;
  const rows = 7;

  const connectors = useMemo(() => buildConnectors(rows, cols), [rows, cols]);

  const pieceW = 90;
  const pieceH = 90;
  const pad = 0;
  const svgW = cols * pieceW;
  const svgH = rows * pieceH;

  const centerX = cols / 2;
  const centerY = rows / 2;

  // The secret piece shape (for the loose key piece)
  const secretEdges = useMemo(() => {
    const top = connectors.horizontal[SECRET_ROW][SECRET_COL];
    const right = connectors.vertical[SECRET_ROW][SECRET_COL + 1];
    const bottom = (connectors.horizontal[SECRET_ROW + 1][SECRET_COL] * -1) as Edge;
    const left = (connectors.vertical[SECRET_ROW][SECRET_COL] * -1) as Edge;
    return { top, right, bottom, left };
  }, [connectors]);

  const secretPiecePath = useMemo(
    () => puzzlePiecePath(pieceW, pieceH, secretEdges),
    [pieceW, pieceH, secretEdges]
  );

  // Convert screen coords to SVG coords
  const screenToSvg = useCallback((clientX: number, clientY: number) => {
    const svg = svgElRef.current;
    if (!svg) return { x: 0, y: 0 };
    const screenMatrix = svg.getScreenCTM();
    if (!screenMatrix) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const svgPt = pt.matrixTransform(screenMatrix.inverse());
    return { x: svgPt.x, y: svgPt.y };
  }, []);

  // Loose piece resting position (on top of the camouflage piece)
  const looseRestX = pad + HIDDEN_COL * pieceW;
  const looseRestY = pad + HIDDEN_ROW * pieceH;

  // Secret piece position
  const secretBaseX = pad + SECRET_COL * pieceW;
  const secretBaseY = pad + SECRET_ROW * pieceH;

  const handleLoosePointerDown = useCallback((e: React.PointerEvent) => {
    if (keyPlaced || phase !== "idle") return;
    e.preventDefault();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    const svgPt = screenToSvg(e.clientX, e.clientY);
    setDragging(true);
    setDragPos({ x: svgPt.x - pieceW / 2, y: svgPt.y - pieceH / 2 });
  }, [keyPlaced, phase, screenToSvg, pieceW, pieceH]);

  const handleLoosePointerMove = useCallback((e: React.PointerEvent) => {
    if (!dragging) return;
    const svgPt = screenToSvg(e.clientX, e.clientY);
    setDragPos({ x: svgPt.x - pieceW / 2, y: svgPt.y - pieceH / 2 });
  }, [dragging, screenToSvg, pieceW, pieceH]);

  const handleLoosePointerUp = useCallback((e: React.PointerEvent) => {
    if (!dragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setDragging(false);

    const svgPoint = screenToSvg(e.clientX, e.clientY);
    const dx = svgPoint.x - (secretBaseX + pieceW / 2);
    const dy = svgPoint.y - (secretBaseY + pieceH / 2);
    const snapDist = pieceW * 0.6;

    if (Math.abs(dx) < snapDist && Math.abs(dy) < snapDist) {
      // Snap into place!
      setKeyPlaced(true);
      setDragPos({ x: secretBaseX, y: secretBaseY });
    } else {
      // Return to hiding spot
      setDragPos(null);
    }
  }, [dragging, screenToSvg, secretBaseX, secretBaseY, pieceW, pieceH]);

  const handlePieceClick = useCallback((index: number) => {
    if (index !== SECRET_PIECE || phase !== "idle" || !keyPlaced) return;

    localStorage.setItem("notecraft-auth", "true");
    setLoginStarted(true);
    setPhase("splitPieces");
  }, [phase, keyPlaced]);

  return (
    <div className="h-screen w-screen relative overflow-hidden bg-secondary">
      <div className="absolute inset-0">
        <svg
          viewBox={`0 0 ${svgW} ${svgH}`}
          preserveAspectRatio="xMidYMid slice"
          className="absolute inset-0 w-full h-full"
          ref={svgRef}
          style={{ overflow: "visible" }}
        >
          <defs>
            <filter id="piece-shadow" x="-10%" y="-10%" width="120%" height="120%">
              <feDropShadow dx="1" dy="1.5" stdDeviation="1.5" floodColor="hsl(0 0% 0%)" floodOpacity="0.15" />
            </filter>
            <filter id="piece-shadow-focus" x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="2.5" stdDeviation="4" floodColor="hsl(0 0% 0%)" floodOpacity="0.25" />
            </filter>
            <filter id="piece-shadow-big" x="-30%" y="-30%" width="160%" height="160%">
              <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="hsl(0 0% 0%)" floodOpacity="0.35" />
            </filter>
          </defs>
          {Array.from({ length: rows * cols }).map((_, i) => {
            const row = Math.floor(i / cols);
            const col = i % cols;
            const isSecret = i === SECRET_PIECE;
            const isHovered = hoveredPiece === i;

            const top = connectors.horizontal[row][col];
            const right = connectors.vertical[row][col + 1];
            const bottom = (connectors.horizontal[row + 1][col] * -1) as Edge;
            const left = (connectors.vertical[row][col] * -1) as Edge;

            // Text spans rows 2-4 (to catch ascenders/descenders), cols 1-10
            const textRow = 3;
            const textStartCol = 1;
            const textEndCol = 10;
            const isTextArea = row >= textRow - 1 && row <= textRow + 1 && col >= textStartCol && col <= textEndCol;

            // The full text is positioned at the center of row 3
            const textX = svgW / 2;
            const textY = pad + textRow * pieceH + pieceH / 2;

            const dx = col - centerX;
            const dy = row - centerY;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;

            const baseX = pad + col * pieceW;
            const baseY = pad + row * pieceH;

            // Entrance animation values
            const entranceMagnitude = 900;
            const entranceX = (dx / dist) * entranceMagnitude;
            const entranceY = (dy / dist) * entranceMagnitude;
            const entranceDelay = (Math.max(dist, 0.5)) * 0.12;

            // Fall: pieces drop with drift and tumble
            const fallDistance = svgH + 300;
            const fallDriftX = (seededRandom(i * 41 + 3) - 0.5) * 180;
            const fallRotation = (seededRandom(i * 53 + 7) - 0.5) * 60; // -30° to +30°
            // Ripple stagger from secret piece outward
            const secretBaseX = pad + SECRET_COL * pieceW + pieceW / 2;
            const secretBaseY = pad + SECRET_ROW * pieceH + pieceH / 2;
            const pieceMidX = baseX + pieceW / 2;
            const pieceMidY = baseY + pieceH / 2;
            const distToSecret = Math.sqrt((pieceMidX - secretBaseX) ** 2 + (pieceMidY - secretBaseY) ** 2);
            const maxDist = Math.sqrt(svgW * svgW + svgH * svgH);
            const fallDelay = (distToSecret / maxDist) * 0.35; // tighter ripple

            const isAssembling = phase === "assembling";
            const isSplitting = phase === "splitPieces" || phase === "focusSecret" || phase === "zoomSecret";

            let tx = baseX;
            let ty = baseY;
            let rotation = 0;
            let scale = 1;
            let transitionStyle = "none";
            let opacity = 1;
            let shadowFilter = "url(#piece-shadow)";

            if (isAssembling && !assembled) {
              tx = baseX + entranceX;
              ty = baseY + entranceY;
              opacity = 0;
            } else if (isAssembling && assembled) {
              tx = baseX;
              ty = baseY;
              transitionStyle = `transform 2s cubic-bezier(0.16, 1, 0.3, 1) ${entranceDelay}s, opacity 1.2s ease ${entranceDelay}s`;
              opacity = 1;
            } else if (isSplitting && isSecret) {
              const cx = pieceW / 2;

              if (phase === "splitPieces") {
                tx = baseX;
                ty = baseY;
                shadowFilter = "url(#piece-shadow-focus)";
                transitionStyle = "none";
                opacity = 1;
              } else if (phase === "focusSecret") {
                const s = 1.08;
                shadowFilter = "url(#piece-shadow-big)";
                tx = baseX + cx - cx * s;
                ty = baseY + cx - cx * s;
                scale = s;
                transitionStyle = `transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)`;
                opacity = 1;
              } else if (phase === "zoomSecret") {
                const svgCenterX = svgW / 2;
                const svgCenterY = svgH / 2;
                const s = Math.max(svgW / pieceW, svgH / pieceH) * 1.5;
                shadowFilter = "none";
                tx = svgCenterX - cx * s;
                ty = svgCenterY - cx * s;
                scale = s;
                transitionStyle = `transform 1.4s cubic-bezier(0.22, 0.61, 0.36, 1)`;
                opacity = 1;
              }
            } else if (isSplitting) {
              tx = baseX + fallDriftX;
              ty = baseY + fallDistance;
              rotation = fallRotation;
              scale = 1;
              // Gravity-like acceleration with staggered fade
              transitionStyle = `transform 1.1s cubic-bezier(0.4, 0, 1, 0.4) ${fallDelay}s, opacity 0.8s ease-out ${fallDelay + 0.5}s`;
              opacity = 0;
            }

            const clipId = `clip-${row}-${col}`;
            const piecePath = puzzlePiecePath(pieceW, pieceH, { top, right, bottom, left });

            return (
              <g
                key={i}
                style={{
                  transform: `translate(${tx}px, ${ty}px) rotate(${rotation}deg) scale(${scale})`,
                  transition: transitionStyle,
                  opacity,
                  willChange: phase !== "idle" ? "transform, opacity" : "auto",
                }}
                className={isSecret ? "cursor-pointer" : "cursor-default"}
                onMouseEnter={() => setHoveredPiece(i)}
                onMouseLeave={() => setHoveredPiece(null)}
                onClick={() => handlePieceClick(i)}
              >
                <defs>
                  <clipPath id={clipId}>
                    <path d={piecePath} />
                  </clipPath>
                </defs>
                <path
                  d={piecePath}
                  fill={isSecret && isSplitting ? "hsl(0 0% 97%)" : isHovered ? "hsl(0 0% 91%)" : "hsl(0 0% 95%)"}
                  stroke="hsl(0 0% 75%)"
                  strokeWidth="2.5"
                  strokeLinejoin="round"
                  filter={shadowFilter}
                  style={{ transition: "fill 0.2s ease" }}
                />
                {isTextArea && (
                  <text
                    x={textX - baseX}
                    y={textY - baseY}
                    textAnchor="middle"
                    dominantBaseline="central"
                    clipPath={`url(#${clipId})`}
                    style={{
                      fontFamily: "Georgia, 'Times New Roman', serif",
                      fontWeight: 700,
                      fontSize: "72px",
                      fill: "hsl(0 0% 20%)",
                      pointerEvents: "none",
                      userSelect: "none",
                    }}
                  >
                    NoteCraft
                  </text>
                )}
              </g>
            );
          })}

          {/* Hidden loose key piece — camouflaged on top of another piece */}
          {phase === "idle" && !keyPlaced && (
            <g
              style={{
                transform: `translate(${dragPos ? dragPos.x : looseRestX}px, ${dragPos ? dragPos.y : looseRestY}px)`,
                transition: dragging ? "none" : "transform 0.3s ease",
                cursor: dragging ? "grabbing" : "grab",
                zIndex: 100,
              }}
              onPointerDown={handleLoosePointerDown}
              onPointerMove={handleLoosePointerMove}
              onPointerUp={handleLoosePointerUp}
              onPointerCancel={() => {
                setDragging(false);
                setDragPos(null);
              }}
            >
              <path
                d={secretPiecePath}
                fill={dragging ? "hsl(0 0% 93%)" : "hsl(0 0% 95%)"}
                stroke="hsl(0 0% 75%)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                filter="url(#piece-shadow)"
              />
            </g>
          )}

          {/* Placed key piece on top of secret — shows it's "locked in" */}
          {keyPlaced && phase === "idle" && (
            <g
              style={{
                transform: `translate(${secretBaseX}px, ${secretBaseY}px)`,
                transition: "transform 0.25s ease",
                cursor: "pointer",
              }}
              onClick={() => handlePieceClick(SECRET_PIECE)}
            >
              <path
                d={secretPiecePath}
                fill="hsl(0 0% 92%)"
                stroke="hsl(0 0% 70%)"
                strokeWidth="2.5"
                strokeLinejoin="round"
                filter="url(#piece-shadow-focus)"
              />
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
