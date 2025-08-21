import { BB84State } from '@/lib/bb84-protocol';
import { BarChart3 } from 'lucide-react';

interface SessionStatsProps {
  state: BB84State;
}

export default function SessionStats({ state }: SessionStatsProps) {
  const basisMatchRate = state.qubitsSent > 0 ? (state.basisMatches / state.qubitsSent) * 100 : 0;
  const keyEfficiency = state.qubitsSent > 0 ? (state.finalKey.length / state.qubitsSent) * 100 : 0;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
        <BarChart3 className="text-green-600 mr-2" size={20} />
        Session Statistics
      </h2>
      
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="text-2xl font-bold text-blue-600" data-testid="text-qubits-sent">
              {state.qubitsSent}
            </div>
            <div className="text-xs text-gray-600">Qubits Sent</div>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg border border-purple-200">
            <div className="text-2xl font-bold text-purple-600" data-testid="text-measurements">
              {state.qubitsSent}
            </div>
            <div className="text-xs text-gray-600">Measurements</div>
          </div>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="text-center p-3 bg-teal-50 rounded-lg border border-teal-200">
            <div className="text-2xl font-bold text-teal-600" data-testid="text-basis-matches">
              {state.basisMatches}
            </div>
            <div className="text-xs text-gray-600">Basis Matches</div>
          </div>
          <div className="text-center p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="text-2xl font-bold text-green-600" data-testid="text-final-key-length">
              {state.finalKey.length}
            </div>
            <div className="text-xs text-gray-600">Final Key Length</div>
          </div>
        </div>

        <div className="pt-4 border-t border-gray-200">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Basis Match Rate</span>
            <span className="text-sm font-semibold text-teal-600" data-testid="text-basis-match-rate">
              {basisMatchRate.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-teal-600 h-2 rounded-full progress-animate" 
              style={{ width: `${basisMatchRate}%` }}
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Key Efficiency</span>
            <span className="text-sm font-semibold text-green-600" data-testid="text-key-efficiency">
              {keyEfficiency.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div 
              className="bg-green-500 h-2 rounded-full progress-animate" 
              style={{ width: `${keyEfficiency}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
