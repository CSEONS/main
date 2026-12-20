import type { Point, Volume } from "../shared/types.js";

export const WORLD_SIZE = 16;
export const HEARING_RADIUS: Record<Volume, number> = {
  whisper: 2,
  normal: 6,
  shout: 12,
};

export function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function inside(point: Point): boolean {
  return point.x >= 0 && point.y >= 0 && point.x < WORLD_SIZE && point.y < WORLD_SIZE;
}

export function findPath(start: Point, goal: Point, blocked: Set<string>): Point[] {
  if (!inside(goal) || (blocked.has(key(goal)) && key(start) !== key(goal))) return [];
  if (key(start) === key(goal)) return [];

  const frontier: Array<Point & { score: number }> = [{ ...start, score: 0 }];
  const cameFrom = new Map<string, string>();
  const cost = new Map<string, number>([[key(start), 0]]);
  const points = new Map<string, Point>([[key(start), start]]);

  while (frontier.length > 0) {
    frontier.sort((a, b) => a.score - b.score);
    const current = frontier.shift()!;
    if (key(current) === key(goal)) break;

    for (const delta of [{ x: 1, y: 0 }, { x: -1, y: 0 }, { x: 0, y: 1 }, { x: 0, y: -1 }]) {
      const next = { x: current.x + delta.x, y: current.y + delta.y };
      if (!inside(next) || (blocked.has(key(next)) && key(next) !== key(goal))) continue;
      const nextCost = cost.get(key(current))! + 1;
      if (nextCost >= (cost.get(key(next)) ?? Infinity)) continue;
      cost.set(key(next), nextCost);
      cameFrom.set(key(next), key(current));
      points.set(key(next), next);
      frontier.push({ ...next, score: nextCost + Math.abs(goal.x - next.x) + Math.abs(goal.y - next.y) });
    }
  }

  if (!cameFrom.has(key(goal))) return [];
  const path: Point[] = [];
  let cursor = key(goal);
  while (cursor !== key(start)) {
    path.push(points.get(cursor)!);
    cursor = cameFrom.get(cursor)!;
  }
  return path.reverse();
}

export function key(point: Point): string {
  return `${point.x},${point.y}`;
}

export function quadraticCurve(start: Point, control: Point, end: Point): Point[] {
  const cells = new Map<string, Point>();
  for (let step = 0; step <= 100; step += 1) {
    const t = step / 100;
    const inverse = 1 - t;
    const point = {
      x: Math.round(inverse * inverse * start.x + 2 * inverse * t * control.x + t * t * end.x),
      y: Math.round(inverse * inverse * start.y + 2 * inverse * t * control.y + t * t * end.y),
    };
    cells.set(key(point), point);
  }
  return [...cells.values()];
}
