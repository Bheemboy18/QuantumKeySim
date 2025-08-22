import { useState, useEffect } from 'react';
import { BB84Protocol, BB84State } from '@/lib/bb84-protocol';
import ControlPanel from './control-panel';
import QubitVisualization from './qubit-visualization';
import SessionStats from './session-stats';
import KeyGeneration from './key-generation';
import ProtocolSteps from './protocol-steps';
import DataEncryptionDemo from './data-encryption-demo';
import TransmissionVisualization from './transmission-visualization';
import { Atom } from 'lucide-react';

export default function BB84Simulator() {
  const [protocol] = useState(() => new BB84Protocol());
  const [state, setState] = useState<BB84State>(protocol.getState());

  useEffect(() => {
    const unsubscribe = protocol.subscribe(setState);
    return unsubscribe;
  }, [protocol]);

  const handleStartProtocol = () => {
    protocol.startProtocol(1000);
  };

  const handleResetProtocol = () => {
    protocol.reset();
  };

  const handleToggleEve = () => {
    protocol.toggleEve();
  };

  return (
    <div className="bg-slate-50 font-sans text-gray-900 min-h-screen">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-teal-600 rounded-lg flex items-center justify-center">
                <Atom className="text-white" size={20} />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">BB84 Quantum Cryptography Simulator</h1>
                <p className="text-sm text-gray-600">Complete Encryption & Eavesdropping Demonstration</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <label className="text-sm font-medium text-gray-700">Eve (Eavesdropper)</label>
                <button
                  data-testid="toggle-eve"
                  onClick={handleToggleEve}
                  className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                    state.eveActive ? 'bg-red-500' : 'bg-gray-200'
                  }`}
                >
                  <span className="sr-only">Enable Eve</span>
                  <span
                    className={`inline-block w-4 h-4 transform bg-white rounded-full shadow transition-transform ${
                      state.eveActive ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Control Panel */}
        <ControlPanel
          state={state}
          onStart={handleStartProtocol}
          onReset={handleResetProtocol}
        />

        {/* Transmission Visualization - Full Width */}
        <TransmissionVisualization state={state} />

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Left Column: Qubit Visualization */}
          <div className="xl:col-span-1">
            <QubitVisualization state={state} />
            <SessionStats state={state} />
          </div>

          {/* Right Column: Key Generation & Protocol Steps */}
          <div className="xl:col-span-2">
            <KeyGeneration state={state} />
            <ProtocolSteps state={state} />
          </div>
        </div>

        {/* Data Encryption Demo - Full Width */}
        <DataEncryptionDemo state={state} />
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <p className="text-sm text-gray-600">
              BB84 Quantum Key Distribution Simulator • Educational Purposes
            </p>
            <div className="flex items-center space-x-4 text-xs text-gray-500">
              <span>Quantum Cryptography</span>
              <span>•</span>
              <span>Security Protocol</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
