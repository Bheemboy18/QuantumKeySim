import { BB84State } from '@/lib/bb84-protocol';
import { Eye } from 'lucide-react';

interface QubitVisualizationProps {
  state: BB84State;
}

export default function QubitVisualization({ state }: QubitVisualizationProps) {
  const currentQubit = state.currentQubit;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 mb-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
        <Eye className="text-purple-600 mr-2" size={20} />
        Qubit State Visualization
      </h2>
      
      {/* Bloch Sphere Representation */}
      <div className="bloch-sphere rounded-xl p-6 mb-6 border-2 border-dashed border-blue-400/30">
        <div className="text-center mb-4">
          <div className="text-sm text-gray-600 mb-2">Current Qubit State</div>
          <div className="relative w-32 h-32 mx-auto">
            {/* Simplified Bloch Sphere */}
            <div className="absolute inset-0 rounded-full border-2 border-blue-400/40 bg-gradient-to-br from-blue-50 to-teal-50"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div 
                className="w-4 h-4 bg-purple-600 rounded-full animate-pulse-slow quantum-glow transition-all duration-300" 
                data-testid="qubit-state-indicator"
              />
            </div>
            {/* Axis lines */}
            <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gray-300 transform -translate-y-0.5"></div>
            <div className="absolute left-1/2 top-0 w-0.5 h-full bg-gray-300 transform -translate-x-0.5"></div>
          </div>
        </div>
        
        {/* State Labels */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="text-center p-2 bg-blue-50 rounded border">|0⟩ (Z-basis)</div>
          <div className="text-center p-2 bg-blue-50 rounded border">|1⟩ (Z-basis)</div>
          <div className="text-center p-2 bg-purple-50 rounded border">|+⟩ (X-basis)</div>
          <div className="text-center p-2 bg-purple-50 rounded border">|-⟩ (X-basis)</div>
        </div>
      </div>

      {/* Current State Display */}
      <div className="space-y-3">
        <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
          <span className="text-sm font-medium text-gray-700">Alice's Bit:</span>
          <span className="font-mono text-lg text-blue-600" data-testid="text-alice-bit">
            {currentQubit?.alice.bit ?? '-'}
          </span>
        </div>
        <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
          <span className="text-sm font-medium text-gray-700">Alice's Basis:</span>
          <span className="font-mono text-lg text-purple-600" data-testid="text-alice-basis">
            {currentQubit?.alice.basis ?? '-'}
          </span>
        </div>
        <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
          <span className="text-sm font-medium text-gray-700">Bob's Basis:</span>
          <span className="font-mono text-lg text-teal-600" data-testid="text-bob-basis">
            {currentQubit?.bob.basis ?? '-'}
          </span>
        </div>
        <div className="flex justify-between items-center p-3 bg-slate-50 rounded-lg">
          <span className="text-sm font-medium text-gray-700">Bob's Result:</span>
          <span className="font-mono text-lg text-green-600" data-testid="text-bob-result">
            {currentQubit?.bob.result ?? '-'}
          </span>
        </div>
      </div>
    </div>
  );
}
