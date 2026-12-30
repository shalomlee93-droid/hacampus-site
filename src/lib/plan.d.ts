export type Goal = 'ba' | 'teaching' | 'certificate';
export interface PlanAnswers { name: string; goal?: Goal; degree?: boolean; bagrut?: 'full' | 'partial'; service?: boolean; age?: 0 | 1 | 2 }
export const GOALS: Goal[];
export const PLAN_STORE: string;
export function cleanAnswers(raw: unknown): PlanAnswers;
export function missingAnswers(a: PlanAnswers): ('goal' | 'degree' | 'bagrut')[];
export function recommend(a: PlanAnswers): { main: string; alt: string; why: string[] } | null;
