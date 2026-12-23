import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw } from 'lucide-react';
import { CRITERIA_DATA } from '../data/criteria';
import type { CriterionId, ScoreValue, ScoringResult } from '../types/assessment';
import { getScoreColor } from '../utils/scoring';

interface SustainabilitySphere3DProps {
  scores: Record<string, ScoreValue>;
  result: ScoringResult;
  activeFilter: CriterionId | 'all';
  onFilterChange: (filter: CriterionId | 'all') => void;
  selectedSubIndexId: string | null;
  onSelectSubIndex: (id: string | null) => void;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface WebNode3D {
  id: string;
  label: string;
  title: string;
  criterionId: CriterionId;
  criterionColor: string;
  score: number;
  scoreColor: string;
  dir: Vec3;
  radiusRatio: number;
  ringIndex: number;
}

interface ProjectedWebNode extends WebNode3D {
  sx: number;
  sy: number;
  z: number;
  scale: number;
  outerSx: number;
  outerSy: number;
}

const PILLAR_LONGITUDES: Record<CriterionId, number> = {
  environmental: 0,
  social: Math.PI * 0.5,
  economic: Math.PI,
  policy: Math.PI * 1.5,
};

function rotate3D(p: Vec3, rotY: number, rotX: number): Vec3 {
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  return { x: x1, y: y2, z: z2 };
}

function sphericalToVec3(lat: number, lon: number): Vec3 {
  const cosLat = Math.cos(lat);
  return {
    x: cosLat * Math.sin(lon),
    y: Math.sin(lat),
    z: cosLat * Math.cos(lon),
  };
}

export const SustainabilitySphere3D: React.FC<SustainabilitySphere3DProps> = ({
  scores,
  result,
  activeFilter,
  onFilterChange,
  selectedSubIndexId,
  onSelectSubIndex,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [autoRotate, setAutoRotate] = useState(true);
  const [webMode, setWebMode] = useState<'indicators' | 'pillars'>('indicators');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const rotRef = useRef({
    y: 0.55,
    x: 0.34,
    targetY: null as number | null,
    targetX: null as number | null,
  });

  const dragRef = useRef({
    isDown: false,
    moved: false,
    lastX: 0,
    lastY: 0,
    velY: 0,
    velX: 0,
  });

  const projectedNodesRef = useRef<ProjectedWebNode[]>([]);

  const indicatorNodes = useMemo<WebNode3D[]>(() => {
    const list: WebNode3D[] = [];
    const sectorSpan = (Math.PI * 2) / 4;

    CRITERIA_DATA.forEach((criterion, cIdx) => {
      const startLon = cIdx * sectorSpan - sectorSpan / 2 + 0.14;
      const usableSpan = sectorSpan - 0.28;
      const subs = criterion.subIndices;

      subs.forEach((sub, idx) => {
        const t = subs.length === 1 ? 0.5 : idx / (subs.length - 1);
        const lon = startLon + t * usableSpan;
        const lat =
          subs.length <= 4
            ? idx % 2 === 0
              ? 0.26
              : -0.26
            : idx % 2 === 0
              ? 0.42
              : -0.42;

        const score = scores[sub.id] ?? 1;
        list.push({
          id: sub.id,
          label: sub.id,
          title: sub.title,
          criterionId: criterion.id,
          criterionColor: criterion.accentColor,
          score,
          scoreColor: getScoreColor(score),
          dir: sphericalToVec3(lat, lon),
          radiusRatio: Math.max(0.24, score / 5),
          ringIndex: idx % 2,
        });
      });
    });

    return list;
  }, [scores]);

  const pillarNodes = useMemo<WebNode3D[]>(() => {
    return result.criteriaResults.map((cr) => {
      const lon = PILLAR_LONGITUDES[cr.criterionId];
      return {
        id: cr.criterionId,
        label: cr.shortName,
        title: cr.name,
        criterionId: cr.criterionId,
        criterionColor: cr.accentColor,
        score: cr.average,
        scoreColor: cr.accentColor,
        dir: sphericalToVec3(0, lon),
        radiusRatio: Math.max(0.24, cr.average / 5),
        ringIndex: 0,
      };
    });
  }, [result.criteriaResults]);

  useEffect(() => {
    if (activeFilter !== 'all') {
      rotRef.current.targetY = -PILLAR_LONGITUDES[activeFilter];
      rotRef.current.targetX = 0.25;
    } else {
      rotRef.current.targetY = null;
      rotRef.current.targetX = null;
    }
  }, [activeFilter]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let width = 400;
    let height = 400;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = container.getBoundingClientRect();
      width = Math.max(280, Math.floor(rect.width));
      height = Math.max(320, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(container);

    const activeNodes = webMode === 'indicators' ? indicatorNodes : pillarNodes;

    const render = () => {
      const rot = rotRef.current;
      const drag = dragRef.current;

      if (!drag.isDown) {
        if (rot.targetY !== null && rot.targetX !== null) {
          let dy = rot.targetY - rot.y;
          while (dy > Math.PI) dy -= Math.PI * 2;
          while (dy < -Math.PI) dy += Math.PI * 2;
          rot.y += dy * 0.08;
          rot.x += (rot.targetX - rot.x) * 0.08;
          if (Math.abs(dy) < 0.01 && Math.abs(rot.targetX - rot.x) < 0.01) {
            rot.targetY = null;
            rot.targetX = null;
          }
        } else {
          rot.y += drag.velY;
          rot.x = Math.max(-1.1, Math.min(1.1, rot.x + drag.velX));
          drag.velY *= 0.93;
          drag.velX *= 0.93;
          if (autoRotate && Math.abs(drag.velY) < 0.0015) {
            rot.y += 0.0032;
          }
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;
      const sphereR = Math.min(width, height) * 0.36;
      const perspective = sphereR * 3.8;
      const catColor = result.categoryInfo.color;

      const project = (v: Vec3, radiusMultiplier = 1) => {
        const r = rotate3D(
          { x: v.x * radiusMultiplier, y: v.y * radiusMultiplier, z: v.z * radiusMultiplier },
          rot.y,
          rot.x
        );
        const scale = perspective / (perspective - r.z * sphereR);
        return {
          sx: cx + r.x * sphereR * scale,
          sy: cy - r.y * sphereR * scale,
          z: r.z,
          scale,
        };
      };

      // 1. Sculptural 3D Sphere Glass Body & Soft Glow
      const auraGrad = ctx.createRadialGradient(cx, cy, sphereR * 0.12, cx, cy, sphereR * 1.28);
      auraGrad.addColorStop(0, `${catColor}38`);
      auraGrad.addColorStop(0.62, 'rgba(20, 52, 78, 0.34)');
      auraGrad.addColorStop(1, 'rgba(7, 16, 28, 0)');
      ctx.fillStyle = auraGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, sphereR * 1.3, 0, Math.PI * 2);
      ctx.fill();

      const bodyGrad = ctx.createRadialGradient(
        cx - sphereR * 0.32,
        cy - sphereR * 0.32,
        sphereR * 0.08,
        cx,
        cy,
        sphereR
      );
      bodyGrad.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      bodyGrad.addColorStop(0.45, 'rgba(30, 64, 96, 0.24)');
      bodyGrad.addColorStop(0.85, 'rgba(11, 24, 41, 0.42)');
      bodyGrad.addColorStop(1, `${catColor}44`);
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, sphereR, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, sphereR, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(203, 213, 225, 0.42)';
      ctx.lineWidth = 2.4;
      ctx.stroke();

      // 2. Bold 3D Spherical Wireframe
      const latitudes = [-0.78, -0.4, 0, 0.4, 0.78];
      for (const lat of latitudes) {
        const rLat = Math.cos(lat);
        const yLat = Math.sin(lat);
        ctx.beginPath();
        const steps = 64;
        for (let s = 0; s <= steps; s++) {
          const lon = (s / steps) * Math.PI * 2;
          const pt = project({ x: rLat * Math.sin(lon), y: yLat, z: rLat * Math.cos(lon) });
          if (s === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.strokeStyle =
          lat === 0 ? 'rgba(203, 213, 225, 0.42)' : 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = lat === 0 ? 1.85 : 1.3;
        ctx.stroke();
      }

      for (let i = 0; i < 8; i++) {
        const lon = (i / 8) * Math.PI;
        ctx.beginPath();
        const steps = 48;
        for (let s = 0; s <= steps; s++) {
          const theta = (s / steps) * Math.PI * 2;
          const pt = project({
            x: Math.sin(theta) * Math.sin(lon),
            y: Math.cos(theta),
            z: Math.sin(theta) * Math.cos(lon),
          });
          if (s === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(148, 163, 184, 0.28)' : 'rgba(148, 163, 184, 0.16)';
        ctx.lineWidth = i % 2 === 0 ? 1.45 : 1.1;
        ctx.stroke();
      }

      // 3. Concentric 5-Level Spider-Web Scale Rings
      for (let lvl = 1; lvl <= 5; lvl++) {
        const frac = lvl / 5;
        ctx.beginPath();
        const spokes = webMode === 'pillars' ? 4 : 16;
        for (let s = 0; s <= spokes; s++) {
          const lon = (s / spokes) * Math.PI * 2;
          const pt = project({ x: Math.sin(lon), y: 0, z: Math.cos(lon) }, frac);
          if (s === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.strokeStyle =
          lvl === 5 ? 'rgba(226, 232, 240, 0.38)' : 'rgba(148, 163, 184, 0.22)';
        ctx.lineWidth = lvl === 5 ? 1.65 : 1.2;
        ctx.stroke();
      }

      // 4. Project all active data nodes + outer anchor spokes
      const projected: ProjectedWebNode[] = activeNodes.map((node) => {
        const p = project(node.dir, node.radiusRatio);
        const outer = project(node.dir, 1.0);
        return {
          ...node,
          sx: p.sx,
          sy: p.sy,
          z: p.z,
          scale: p.scale,
          outerSx: outer.sx,
          outerSy: outer.sy,
        };
      });

      for (const n of projected) {
        const dimmed = activeFilter !== 'all' && activeFilter !== n.criterionId;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(n.outerSx, n.outerSy);
        ctx.strokeStyle = dimmed
          ? 'rgba(148, 163, 184, 0.08)'
          : `${n.criterionColor}58`;
        ctx.lineWidth = dimmed ? 1 : 1.45;
        ctx.stroke();
      }

      // 5. Bold 3D Spider-Web Data Mesh
      const topPole = project({ x: 0, y: 1, z: 0 }, Math.max(0.28, result.compositeScore / 5));
      const botPole = project({ x: 0, y: -1, z: 0 }, Math.max(0.28, result.compositeScore / 5));

      if (webMode === 'pillars') {
        const faces: { pts: { sx: number; sy: number }[]; zAvg: number; color: string }[] = [];
        for (let i = 0; i < projected.length; i++) {
          const a = projected[i];
          const b = projected[(i + 1) % projected.length];
          faces.push({
            pts: [topPole, a, b],
            zAvg: (topPole.z + a.z + b.z) / 3,
            color: a.criterionColor,
          });
          faces.push({
            pts: [botPole, b, a],
            zAvg: (botPole.z + a.z + b.z) / 3,
            color: a.criterionColor,
          });
        }
        faces.sort((f1, f2) => f1.zAvg - f2.zAvg);

        for (const face of faces) {
          ctx.beginPath();
          ctx.moveTo(face.pts[0].sx, face.pts[0].sy);
          ctx.lineTo(face.pts[1].sx, face.pts[1].sy);
          ctx.lineTo(face.pts[2].sx, face.pts[2].sy);
          ctx.closePath();
          ctx.fillStyle = `${catColor}42`;
          ctx.fill();
          ctx.strokeStyle = `${catColor}CC`;
          ctx.lineWidth = 2.3;
          ctx.stroke();
        }
      } else {
        const upperRing = projected.filter((n) => n.ringIndex === 0);
        const lowerRing = projected.filter((n) => n.ringIndex === 1);

        const drawWebLoop = (ring: ProjectedWebNode[], pole: { sx: number; sy: number; z: number }) => {
          if (ring.length < 3) return;

          const triangles = ring.map((a, idx) => {
            const b = ring[(idx + 1) % ring.length];
            const dimmed =
              activeFilter !== 'all' &&
              activeFilter !== a.criterionId &&
              activeFilter !== b.criterionId;
            return { a, b, zAvg: (pole.z + a.z + b.z) / 3, dimmed };
          });
          triangles.sort((t1, t2) => t1.zAvg - t2.zAvg);

          for (const tri of triangles) {
            ctx.beginPath();
            ctx.moveTo(pole.sx, pole.sy);
            ctx.lineTo(tri.a.sx, tri.a.sy);
            ctx.lineTo(tri.b.sx, tri.b.sy);
            ctx.closePath();
            ctx.fillStyle = tri.dimmed ? 'rgba(148,163,184,0.04)' : `${tri.a.criterionColor}38`;
            ctx.fill();
            ctx.strokeStyle = tri.dimmed
              ? 'rgba(148,163,184,0.10)'
              : `${tri.a.criterionColor}AA`;
            ctx.lineWidth = tri.dimmed ? 1 : 1.9;
            ctx.stroke();
          }
        };

        for (let i = 0; i < projected.length; i++) {
          const a = projected[i];
          const b = projected[(i + 1) % projected.length];
          const dimmed =
            activeFilter !== 'all' &&
            activeFilter !== a.criterionId &&
            activeFilter !== b.criterionId;

          ctx.beginPath();
          ctx.moveTo(a.sx, a.sy);
          ctx.lineTo(b.sx, b.sy);
          ctx.strokeStyle = dimmed ? 'rgba(148,163,184,0.12)' : `${a.criterionColor}DD`;
          ctx.lineWidth = dimmed ? 1.1 : 2.5;
          ctx.stroke();
        }

        drawWebLoop(upperRing, topPole);
        drawWebLoop(lowerRing, botPole);
      }

      // 6. Bold Glowing Central Core Point
      const coreHalo = ctx.createRadialGradient(cx, cy, 1, cx, cy, 16);
      coreHalo.addColorStop(0, `${catColor}CC`);
      coreHalo.addColorStop(1, `${catColor}00`);
      ctx.fillStyle = coreHalo;
      ctx.beginPath();
      ctx.arc(cx, cy, 16, 0, Math.PI * 2);
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      // 7. Bold Crisp Data Vertices
      const sortedNodes = [...projected].sort((a, b) => a.z - b.z);
      projectedNodesRef.current = sortedNodes;

      for (const n of sortedNodes) {
        const isFilteredOut = activeFilter !== 'all' && activeFilter !== n.criterionId;
        const isSelected = selectedSubIndexId === n.id;
        const isHovered = hoveredId === n.id;

        const depthAlpha = Math.max(0.35, Math.min(1, (n.z + 1.15) / 1.75));
        const alpha = isSelected || isHovered ? 1 : isFilteredOut ? depthAlpha * 0.18 : depthAlpha;

        const r =
          (webMode === 'pillars' ? 8.2 : 5.2 + n.score * 0.55) *
          n.scale *
          (isSelected ? 1.4 : isHovered ? 1.25 : 1);

        ctx.save();
        ctx.globalAlpha = alpha;

        if (isSelected || isHovered) {
          ctx.beginPath();
          ctx.arc(n.sx, n.sy, r + 6.5, 0, Math.PI * 2);
          ctx.fillStyle = `${n.criterionColor}55`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.sx, n.sy, r, 0, Math.PI * 2);
        ctx.fillStyle = n.criterionColor;
        ctx.fill();
        ctx.strokeStyle = isSelected || isHovered ? '#FFFFFF' : '#0B1829';
        ctx.lineWidth = isSelected || isHovered ? 2.4 : 1.7;
        ctx.stroke();

        if (
          webMode === 'indicators' &&
          (isSelected || isHovered || (!isFilteredOut && activeFilter !== 'all' && n.z > -0.1))
        ) {
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'bottom';
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText(n.label, n.sx, n.sy - r - 4);
        }

        ctx.restore();
      }

      // 8. Floating Dimension Labels
      result.criteriaResults.forEach((cr) => {
        const lon = PILLAR_LONGITUDES[cr.criterionId];
        const anchor = project(sphericalToVec3(0.05, lon), 1.16);
        const dimmed = activeFilter !== 'all' && activeFilter !== cr.criterionId;
        const depthAlpha = Math.max(0.32, Math.min(1, (anchor.z + 1.1) / 1.7));

        ctx.save();
        ctx.globalAlpha = dimmed ? depthAlpha * 0.25 : depthAlpha;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        ctx.font = '700 11px "Outfit", sans-serif';
        ctx.fillStyle = '#F8FAFC';
        ctx.fillText(cr.shortName, anchor.sx, anchor.sy - 6);

        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillStyle = cr.accentColor;
        ctx.fillText(cr.average.toFixed(1), anchor.sx, anchor.sy + 7);
        ctx.restore();
      });

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      ro.disconnect();
    };
  }, [indicatorNodes, pillarNodes, webMode, result, activeFilter, selectedSubIndexId, hoveredId, autoRotate]);

  const hitTest = (clientX: number, clientY: number): ProjectedWebNode | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const list = projectedNodesRef.current;
    for (let i = list.length - 1; i >= 0; i--) {
      const n = list[i];
      if (activeFilter !== 'all' && n.criterionId !== activeFilter) continue;
      const dx = x - n.sx;
      const dy = y - n.sy;
      if (dx * dx + dy * dy <= 16 * 16) return n;
    }
    return null;
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    rotRef.current.targetY = null;
    rotRef.current.targetX = null;
    dragRef.current = {
      isDown: true,
      moved: false,
      lastX: e.clientX,
      lastY: e.clientY,
      velY: 0,
      velX: 0,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (drag.isDown) {
      const dx = e.clientX - drag.lastX;
      const dy = e.clientY - drag.lastY;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) drag.moved = true;
      rotRef.current.y += dx * 0.0085;
      rotRef.current.x = Math.max(-1.1, Math.min(1.1, rotRef.current.x + dy * 0.0085));
      drag.velY = dx * 0.0045;
      drag.velX = dy * 0.0045;
      drag.lastX = e.clientX;
      drag.lastY = e.clientY;
    } else {
      const hit = hitTest(e.clientX, e.clientY);
      setHoveredId(hit ? hit.id : null);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.moved) {
      const hit = hitTest(e.clientX, e.clientY);
      if (hit) {
        if (webMode === 'pillars') {
          onFilterChange(activeFilter === hit.criterionId ? 'all' : hit.criterionId);
        } else {
          onSelectSubIndex(hit.id === selectedSubIndexId ? null : hit.id);
        }
      }
    }
    dragRef.current.isDown = false;
  };

  const handleReset = () => {
    onFilterChange('all');
    onSelectSubIndex(null);
    rotRef.current = { y: 0.55, x: 0.34, targetY: null, targetX: null };
    setAutoRotate(true);
  };

  return (
    <div className="flex flex-col">
      <div
        ref={containerRef}
        className="relative h-[360px] w-full overflow-hidden rounded-2xl border border-white/10 bg-[radial-gradient(circle_at_50%_45%,#132B42_0%,#0B1829_62%,#07101C_100%)] sm:h-[420px]"
      >
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerLeave={() => {
            dragRef.current.isDown = false;
            setHoveredId(null);
          }}
          className={`h-full w-full touch-none ${hoveredId ? 'cursor-pointer' : 'cursor-grab active:cursor-grabbing'
            }`}
        />

        <div className="pointer-events-none absolute bottom-3.5 left-3.5 rounded-2xl border border-white/12 bg-[#07101C]/75 px-3.5 py-2 backdrop-blur-md">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            Skor Gabungan
          </div>
          <div className="flex items-baseline gap-2">
            <span className="font-display text-2xl font-extrabold text-white">
              {result.compositeScore.toFixed(2)}
            </span>
            <span
              className="rounded-full px-2 py-0.5 text-[11px] font-bold"
              style={{
                backgroundColor: `${result.categoryInfo.color}28`,
                color: result.categoryInfo.color,
              }}
            >
              {result.categoryInfo.category}
            </span>
          </div>
        </div>

        <div className="absolute right-3 top-3 flex items-center gap-1.5 no-print">
          <div className="flex rounded-lg border border-white/15 bg-[#07101C]/75 p-0.5 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setWebMode('indicators')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${webMode === 'indicators'
                  ? 'bg-white text-[#0F2537]'
                  : 'text-slate-300 hover:text-white'
                }`}
            >
              23 Indikator
            </button>
            <button
              type="button"
              onClick={() => setWebMode('pillars')}
              className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors ${webMode === 'pillars'
                  ? 'bg-white text-[#0F2537]'
                  : 'text-slate-300 hover:text-white'
                }`}
            >
              4 Aspek
            </button>
          </div>

          <button
            type="button"
            onClick={() => setAutoRotate((v) => !v)}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-[#07101C]/75 text-slate-200 backdrop-blur-md transition-colors hover:bg-white/15"
            aria-label={autoRotate ? 'Jeda rotasi' : 'Putar otomatis'}
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-[#07101C]/75 text-slate-200 backdrop-blur-md transition-colors hover:bg-white/15"
            aria-label="Reset posisi bola"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="pointer-events-none absolute bottom-3.5 right-3.5 hidden rounded-lg bg-[#07101C]/65 px-2.5 py-1 text-[11px] text-slate-300 backdrop-blur-xs sm:block no-print">
          Geser untuk putar · Klik simpul untuk detail
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-1.5 no-print">
        <button
          type="button"
          onClick={() => onFilterChange('all')}
          className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${activeFilter === 'all'
              ? 'bg-white text-[#0F2537] shadow-xs'
              : 'bg-white/10 text-slate-300 hover:bg-white/15 hover:text-white'
            }`}
        >
          Semua
        </button>
        {result.criteriaResults.map((cr) => {
          const active = activeFilter === cr.criterionId;
          return (
            <button
              key={cr.criterionId}
              type="button"
              onClick={() => onFilterChange(active ? 'all' : cr.criterionId)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all ${active
                  ? 'bg-white text-[#0F2537] shadow-xs'
                  : 'bg-white/10 text-slate-300 hover:bg-white/15 hover:text-white'
                }`}
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: cr.accentColor }} />
              {cr.shortName}
            </button>
          );
        })}
      </div>
    </div>
  );
};
