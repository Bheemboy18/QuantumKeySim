import { useState, useEffect } from 'react';
import { BB84State } from '@/lib/bb84-protocol';
import { Radio, AlertTriangle, CheckCircle, User, Wifi, WifiOff } from 'lucide-react';

interface TransmissionVisualizationProps {
  state: BB84State;
}

interface QubitTransmission {
  id: number;
  aliceBit: number;
  aliceBasis: string;
  bobBasis: string;
  bobResult: number;
  eveInterfered: boolean;
  position: number;
  isActive: boolean;
}

export default function TransmissionVisualization({ state }: TransmissionVisualizationProps) {
  const [transmissions, setTransmissions] = useState<QubitTransmission[]>([]);
  const [activeTransmissionId, setActiveTransmissionId] = useState<number | null>(null);

  useEffect(() => {
    if (state.isRunning && state.currentQubit) {
      const newTransmission: QubitTransmission = {
        id: Date.now(),
        aliceBit: state.currentQubit.alice.bit,
        aliceBasis: state.currentQubit.alice.basis,
        bobBasis: state.currentQubit.bob.basis,
        bobResult: state.currentQubit.bob.result,
        eveInterfered: state.eveActive && Math.random() < 0.3,
        position: 0,
        isActive: true
      };

      setActiveTransmissionId(newTransmission.id);
      setTransmissions(prev => [...prev.slice(-9), newTransmission]);

      // Animate transmission
      const animateTransmission = (id: number) => {
        let position = 0;
        const interval = setInterval(() => {
          position += 2;
          setTransmissions(prev => 
            prev.map(t => t.id === id ? { ...t, position } : t)
          );

          if (position >= 100) {
            clearInterval(interval);
            setTimeout(() => {
              setTransmissions(prev => 
                prev.map(t => t.id === id ? { ...t, isActive: false } : t)
              );
              setActiveTransmissionId(null);
            }, 500);
          }
        }, 50);
      };

      setTimeout(() => animateTransmission(newTransmission.id), 100);
    }
  }, [state.currentQubit, state.isRunning]);

  const getQubitStateIcon = (bit: number, basis: string) => {
    const baseClasses = "w-3 h-3 rounded-full border-2";
    if (basis === 'Z') {
      return (
        <div 
          className={`${baseClasses} ${
            bit === 0 
              ? 'bg-blue-500 border-blue-600' 
              : 'bg-blue-200 border-blue-300'
          }`}
          title={`${bit} in Z-basis`}
        />
      );
    } else {
      return (
        <div 
          className={`${baseClasses} ${
            bit === 0 
              ? 'bg-purple-500 border-purple-600' 
              : 'bg-purple-200 border-purple-300'
          }`}
          title={`${bit} in X-basis`}
        />
      );
    }
  };

  const clearTransmissions = () => {
    setTransmissions([]);
    setActiveTransmissionId(null);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <Radio className="text-indigo-600 mr-2" size={20} />
          Quantum Channel Visualization
        </h2>
        <button
          onClick={clearTransmissions}
          className="text-xs text-gray-500 hover:text-gray-700 underline"
          data-testid="button-clear-transmissions"
        >
          Clear
        </button>
      </div>

      {/* Channel Overview */}
      <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg border border-blue-200">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <User className="text-blue-600" size={16} />
              <span className="text-sm font-medium text-blue-800">Alice (Sender)</span>
            </div>
            <div className="flex-1 flex items-center">
              {state.eveActive ? (
                <div className="flex items-center space-x-2">
                  <Wifi className="text-red-500 animate-pulse" size={16} />
                  <span className="text-xs text-red-600 font-medium">Channel Compromised</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Wifi className="text-green-500" size={16} />
                  <span className="text-xs text-green-600 font-medium">Secure Channel</span>
                </div>
              )}
            </div>
            <div className="flex items-center space-x-2">
              <User className="text-green-600" size={16} />
              <span className="text-sm font-medium text-green-800">Bob (Receiver)</span>
            </div>
          </div>
        </div>

        {/* Transmission Channel */}
        <div className="relative h-16 bg-white rounded-lg border border-gray-300 overflow-hidden">
          {/* Channel background */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-100 via-gray-50 to-green-100"></div>
          
          {/* Alice and Bob positions */}
          <div className="absolute left-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
            <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
              <User className="text-white" size={14} />
            </div>
            <span className="text-xs text-blue-800 font-medium">A</span>
          </div>
          
          <div className="absolute right-2 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
            <span className="text-xs text-green-800 font-medium">B</span>
            <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center">
              <User className="text-white" size={14} />
            </div>
          </div>

          {/* Eve indicator */}
          {state.eveActive && (
            <div className="absolute left-1/2 top-1/2 transform -translate-x-1/2 -translate-y-1/2 flex flex-col items-center">
              <div className="w-6 h-6 bg-red-500 rounded-full flex items-center justify-center animate-pulse">
                <AlertTriangle className="text-white" size={12} />
              </div>
              <span className="text-xs text-red-600 font-medium mt-1">Eve</span>
            </div>
          )}

          {/* Active transmissions */}
          {transmissions.filter(t => t.isActive).map(transmission => (
            <div
              key={transmission.id}
              className="absolute top-1/2 transform -translate-y-1/2 transition-all duration-50 ease-linear"
              style={{ left: `${10 + (transmission.position * 0.8)}%` }}
              data-testid={`transmission-${transmission.id}`}
            >
              <div className="flex flex-col items-center">
                {getQubitStateIcon(transmission.aliceBit, transmission.aliceBasis)}
                {transmission.eveInterfered && (
                  <div className="w-1 h-1 bg-red-500 rounded-full mt-1 animate-pulse"></div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Current Transmission Details */}
      {state.currentQubit && state.isRunning && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-4 h-4 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">A</span>
              </div>
              <span className="text-sm font-medium text-blue-800">Alice's Qubit</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">Bit:</span>
                <span className="font-mono text-blue-700" data-testid="text-alice-current-bit">
                  {state.currentQubit.alice.bit}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">Basis:</span>
                <span className="font-mono text-blue-700" data-testid="text-alice-current-basis">
                  {state.currentQubit.alice.basis}
                </span>
              </div>
            </div>
          </div>

          {state.eveActive && (
            <div className="p-3 bg-red-50 rounded-lg border border-red-200">
              <div className="flex items-center space-x-2 mb-2">
                <AlertTriangle className="text-red-500" size={16} />
                <span className="text-sm font-medium text-red-800">Eve's Interference</span>
              </div>
              <div className="text-xs text-red-700">
                <p>• Measuring in random basis</p>
                <p>• Introducing {(25).toFixed(0)}% error rate</p>
                <p>• Forwarding modified qubits</p>
              </div>
            </div>
          )}

          <div className="p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center space-x-2 mb-2">
              <div className="w-4 h-4 bg-green-600 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">B</span>
              </div>
              <span className="text-sm font-medium text-green-800">Bob's Measurement</span>
            </div>
            <div className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">Basis:</span>
                <span className="font-mono text-green-700" data-testid="text-bob-current-basis">
                  {state.currentQubit.bob.basis}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">Result:</span>
                <span className="font-mono text-green-700" data-testid="text-bob-current-result">
                  {state.currentQubit.bob.result}
                </span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-gray-600">Match:</span>
                <span className={`font-mono ${
                  state.currentQubit.alice.basis === state.currentQubit.bob.basis
                    ? 'text-green-700'
                    : 'text-gray-500'
                }`}>
                  {state.currentQubit.alice.basis === state.currentQubit.bob.basis ? '✓' : '✗'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="text-center p-3 bg-blue-50 rounded-lg border border-blue-200">
          <div className="text-lg font-bold text-blue-600" data-testid="text-total-qubits">
            {state.qubitsSent}
          </div>
          <div className="text-xs text-gray-600">Qubits Sent</div>
        </div>
        <div className="text-center p-3 bg-teal-50 rounded-lg border border-teal-200">
          <div className="text-lg font-bold text-teal-600" data-testid="text-basis-matches-viz">
            {state.basisMatches}
          </div>
          <div className="text-xs text-gray-600">Basis Matches</div>
        </div>
        <div className={`text-center p-3 rounded-lg border ${
          state.qber > 11 
            ? 'bg-red-50 border-red-200' 
            : 'bg-green-50 border-green-200'
        }`}>
          <div className={`text-lg font-bold ${
            state.qber > 11 ? 'text-red-600' : 'text-green-600'
          }`} data-testid="text-qber-viz">
            {state.qber.toFixed(1)}%
          </div>
          <div className="text-xs text-gray-600">QBER</div>
        </div>
        <div className="text-center p-3 bg-purple-50 rounded-lg border border-purple-200">
          <div className="text-lg font-bold text-purple-600" data-testid="text-final-key-viz">
            {state.finalKey.length}
          </div>
          <div className="text-xs text-gray-600">Final Key Bits</div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-4 p-3 bg-gray-50 rounded-lg border border-gray-200">
        <div className="text-xs font-medium text-gray-700 mb-2">Legend:</div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-xs text-gray-600">
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span>Z-basis (0)</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-blue-200 rounded-full"></div>
            <span>Z-basis (1)</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
            <span>X-basis (0)</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 bg-purple-200 rounded-full"></div>
            <span>X-basis (1)</span>
          </div>
        </div>
      </div>
    </div>
  );
}