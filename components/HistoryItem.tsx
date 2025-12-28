import React from 'react';
import { Calculation } from '../types';

interface HistoryItemProps {
  calc: Calculation;
}

export const HistoryItem: React.FC<HistoryItemProps> = ({ calc }) => {
  const isSquare = calc.type === 'square';
  const isCube = calc.type === 'cube';

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200 hover:border-gray-400 transition-all mb-3 group">
      <div className="flex justify-between items-center mb-2">
        <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
          {calc.timestamp.toLocaleTimeString()}
        </span>
        <span className="text-[10px] px-2 py-0.5 rounded border border-gray-300 font-bold bg-gray-50 text-gray-600 uppercase">
          {isSquare ? 'Kvadrat' : isCube ? 'Kub' : 'Kalkulyator'}
        </span>
      </div>
      <div className="flex items-baseline space-x-2">
        <span className="text-lg font-bold text-gray-900">
          {isSquare ? <>{calc.input}<sup>2</sup></> : 
           isCube ? <>{calc.input}<sup>3</sup></> : 
           calc.input}
        </span>
        <span className="text-gray-300 font-light">=</span>
        <span className="text-xl font-black text-black">{calc.result}</span>
      </div>
      {calc.aiFact && (
        <p className="mt-3 text-sm text-gray-500 italic border-l-2 border-black pl-3 leading-relaxed">
          {calc.aiFact}
        </p>
      )}
    </div>
  );
};