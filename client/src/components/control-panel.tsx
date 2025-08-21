import { BB84State } from '@/lib/bb84-protocol';
import { Play, RotateCcw, PlayCircle } from 'lucide-react';

interface ControlPanelProps {
  state: BB84State;
  onStart: () => void;
  onReset: () => void;
}

export default function ControlPanel({ state, onStart, onReset }: ControlPanelProps) {
  const getCurrentStepName = () => {
    if (!state.isRunning) return 'Idle';
    const currentStep = state.steps[state.currentStep - 1];
    return currentStep ? currentStep.name : 'Complete';
  };

  const getProtocolStatus = () => {
    if (!state.isRunning && state.finalKey.length === 0) return 'Ready';
    if (state.isRunning) return 'Running';
    if (state.steps.some(s => s.status === 'aborted')) return 'Aborted';
    return 'Complete';
  };

  return (
    <div className="mb-8">
      <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900 flex items-center">
            <PlayCircle className="text-blue-600 mr-2" size={24} />
            Protocol Control
          </h2>
          <div className="flex space-x-3">
            <button
              data-testid="button-start-protocol"
              onClick={onStart}
              disabled={state.isRunning}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Play className="inline mr-2" size={16} />
              Start Simulation
            </button>
            <button
              data-testid="button-reset-protocol"
              onClick={onReset}
              className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium"
            >
              <RotateCcw className="inline mr-2" size={16} />
              Reset
            </button>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center p-4 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600" data-testid="text-qubits-to-send">
              1000
            </div>
            <div className="text-sm text-gray-600">Qubits to Send</div>
          </div>
          <div className="text-center p-4 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-teal-600" data-testid="text-qber-threshold">
              11%
            </div>
            <div className="text-sm text-gray-600">QBER Threshold</div>
          </div>
          <div className="text-center p-4 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600" data-testid="text-current-step">
              {getCurrentStepName()}
            </div>
            <div className="text-sm text-gray-600">Current Step</div>
          </div>
          <div className="text-center p-4 bg-slate-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600" data-testid="text-protocol-status">
              {getProtocolStatus()}
            </div>
            <div className="text-sm text-gray-600">Status</div>
          </div>
        </div>
      </div>
    </div>
  );
}
