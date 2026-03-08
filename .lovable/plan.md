

## Fix Login Page — Classic Jigsaw Puzzle Pieces

The current puzzle pieces don't look like real jigsaw pieces because the Bezier curves produce shallow, poorly-shaped tabs. The fix requires a complete rewrite of the SVG path generation using a proven jigsaw tab algorithm with proper proportions.

### What changes

**File: `src/pages/Login.tsx`** — full rewrite of puzzle path logic

1. **Classic jigsaw tab shape**: Replace the current simplistic Bezier curves with a multi-segment path that creates the iconic jigsaw knob — a narrow neck leading to a wide, rounded bulb. Each tab will use ~6 Bezier curve segments to form the characteristic mushroom-shaped knob with a pinched neck.

2. **Increase grid density**: Change from 8×5 to 12×7 (84 pieces) for a more realistic puzzle feel. Piece size will be calculated dynamically to fill the viewport.

3. **Deeper tabs**: Increase tab depth from `0.18` to `~0.25` of piece size, and widen the bulb relative to the neck to create the distinctive jigsaw silhouette.

4. **Tab path structure** (per edge):
   - Straight line to ~38% along the edge
   - Curve inward slightly (neck pinch)
   - Curve outward to form the round bulb head
   - Mirror back through the neck
   - Straight line to edge end

5. **Keep everything else**: Secret piece mechanic (updated index for new grid), hover effects, NoteCraft title with Google Sans, fade-out animation on login.

### Technical detail

The key improvement is the tab path. A realistic jigsaw tab follows this pattern along one edge (e.g., top edge going left to right):

```text
  ┌──────┐
  │ bulb │   ← wide rounded head
  └──┬┬──┘
    ││       ← narrow neck
────┘└────   ← base edge
```

This requires cubic Bezier curves that:
- First pinch inward to create the neck (~8% of piece width)
- Then flare outward to ~20% width for the bulb
- Tab depth ~25% of piece size
- Bulb uses a near-circular arc (two symmetric cubic Beziers)

The `SECRET_PIECE` index will be updated to fit within the new 12×7 grid.

