export type CalculationType = 'square' | 'cube' | 'calculator';
export type AppSection = 'math' | 'chemistry' | 'units' | 'scientists';

export interface Calculation {
  id: string;
  input: string | number;
  result: number | string;
  type: CalculationType;
  timestamp: Date;
  aiFact?: string;
}

export interface ScienceFormula {
  name: string;
  formula: string;
  category: string;
}

export interface ChemicalFormula extends ScienceFormula {}
export interface MathFormula extends ScienceFormula {}

export interface Scientist {
  id: string;
  name: string;
  period: string;
  discovery: string;
  formula: string;
  description: string;
  avatar: string;
  fullBiography?: string;
  majorWorks?: string[];
  legacy?: string;
}

export type UnitCategory = 'Length' | 'Weight' | 'Temperature';
export interface UnitValue {
  value: number;
  unit: string;
}