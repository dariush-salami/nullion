export const COLORS: Record<'paper' | 'ink' | 'signal' | 'lite' | 'dark', string>;
export type RingState = Partial<{ zoom: number; x: number; y: number; split: number; slide: number; yaw: number; pitch: number; roll: number; spin: number; wire: number; aa: number; shade: number; tile: [number, number]; bg: string; cut: string; lite: string; dark: string; ink: string; seed: number }>;
export function createRing(canvas: HTMLCanvasElement, o?: { preserve?: boolean }): { draw(s: RingState): void } | null;
