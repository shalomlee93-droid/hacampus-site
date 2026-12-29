export const MIN_UNITS: number;
export const BONUS_MIN_GRADE: number;
export const PASS_GRADE: number;
export const UNIT_OPTIONS: number[];
export const MATH: string; export const ENGLISH: string; export const HEBREW_EXPRESSION: string; export const HEBREW: string; export const ARABIC: string;
export const ENHANCED_25: Set<string>;
export const SECTORS: Record<'jewish' | 'arab', { mandatory: readonly string[]; reducible: string }>;
export const SUBJECTS: { he: string; ar: string }[];
export const TEMPLATES: Record<'jewish' | 'arab', [string, number][]>;
export function canonical(name: unknown): string;
export function bonusFor(name: string, units: number, grade: number): number;
export interface BagrutSubject { id: string; name: string; units: number; grade: number; bonus: number; mandatory: boolean; belowMin: boolean; status: 'in' | 'dropped' | 'reduced' }
export interface BagrutResult { average: number; totalUnits: number; complete: boolean; missingMandatory: string[]; failedMandatory: string[]; reducedId: string | null; subjects: BagrutSubject[] }
export function calculate(rows: { id: string; name: string; units: number | string; grade: number | string }[], sector?: 'jewish' | 'arab'): BagrutResult;
