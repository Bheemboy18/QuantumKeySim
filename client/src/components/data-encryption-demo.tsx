import { useState, useEffect } from 'react';
import { BB84State } from '@/lib/bb84-protocol';
import { Shield, ShieldAlert, Lock, Unlock, Eye, EyeOff, ArrowRight } from 'lucide-react';

interface DataEncryptionDemoProps {
  state: BB84State;
}

interface EncryptionStep {
  step: number;
  name: string;
  originalData: string;
  encryptedData: string;
  decryptedData: string;
  isCompromised: boolean;
  status: 'pending' | 'encrypting' | 'transmitting' | 'decrypting' | 'complete';
}

export default function DataEncryptionDemo({ state }: DataEncryptionDemoProps) {
  const [currentMessage, setCurrentMessage] = useState("Hello, this is a secret message!");
  const [encryptionSteps, setEncryptionSteps] = useState<EncryptionStep[]>([]);
  const [activeStep, setActiveStep] = useState<number | null>(null);

  // XOR encryption using the generated key
  const encryptData = (data: string, key: number[]): string => {
    if (key.length === 0) return data;
    
    let encrypted = '';
    for (let i = 0; i < data.length; i++) {
      const charCode = data.charCodeAt(i);
      const keyBit = key[i % key.length];
      const encryptedChar = charCode ^ (keyBit ? 255 : 0);
      encrypted += encryptedChar.toString(16).padStart(2, '0');
    }
    return encrypted;
  };

  const decryptData = (encryptedData: string, key: number[], compromised: boolean = false): string => {
    if (key.length === 0) return "Key not available";
    
    try {
      let decrypted = '';
      // Parse hex pairs
      for (let i = 0; i < encryptedData.length; i += 2) {
        const hexPair = encryptedData.substr(i, 2);
        const encryptedChar = parseInt(hexPair, 16);
        const keyIndex = (i / 2) % key.length;
        const keyBit = key[keyIndex];
        
        // If compromised (Eve interfering), introduce errors
        let actualKeyBit = keyBit;
        if (compromised && Math.random() < 0.3) {
          actualKeyBit = 1 - keyBit; // Flip the key bit
        }
        
        const decryptedChar = encryptedChar ^ (actualKeyBit ? 255 : 0);
        decrypted += String.fromCharCode(decryptedChar);
      }
      return decrypted;
    } catch {
      return "Decryption failed";
    }
  };

  const simulateTransmission = async (message: string) => {
    if (state.finalKey.length === 0) return;

    const newStep: EncryptionStep = {
      step: encryptionSteps.length + 1,
      name: `Message ${encryptionSteps.length + 1}`,
      originalData: message,
      encryptedData: '',
      decryptedData: '',
      isCompromised: state.eveActive,
      status: 'pending'
    };

    setEncryptionSteps(prev => [...prev, newStep]);
    setActiveStep(newStep.step);

    // Simulate encryption process
    await new Promise(resolve => setTimeout(resolve, 500));
    const encrypted = encryptData(message, state.finalKey);
    
    setEncryptionSteps(prev => prev.map(step => 
      step.step === newStep.step 
        ? { ...step, encryptedData: encrypted, status: 'encrypting' }
        : step
    ));

    // Simulate transmission
    await new Promise(resolve => setTimeout(resolve, 800));
    setEncryptionSteps(prev => prev.map(step => 
      step.step === newStep.step 
        ? { ...step, status: 'transmitting' }
        : step
    ));

    // Simulate decryption
    await new Promise(resolve => setTimeout(resolve, 600));
    const decrypted = decryptData(encrypted, state.finalKey, state.eveActive);
    
    setEncryptionSteps(prev => prev.map(step => 
      step.step === newStep.step 
        ? { ...step, decryptedData: decrypted, status: 'decrypting' }
        : step
    ));

    // Complete
    await new Promise(resolve => setTimeout(resolve, 400));
    setEncryptionSteps(prev => prev.map(step => 
      step.step === newStep.step 
        ? { ...step, status: 'complete' }
        : step
    ));

    setActiveStep(null);
  };

  const handleSendMessage = () => {
    if (currentMessage.trim() && state.finalKey.length > 0) {
      simulateTransmission(currentMessage.trim());
      setCurrentMessage("");
    }
  };

  const clearHistory = () => {
    setEncryptionSteps([]);
    setActiveStep(null);
  };

  const getStatusIcon = (status: string, isCompromised: boolean) => {
    switch (status) {
      case 'pending':
        return <Lock className="text-blue-500" size={16} />;
      case 'encrypting':
        return <Shield className="text-yellow-500 animate-pulse" size={16} />;
      case 'transmitting':
        return isCompromised ? <ShieldAlert className="text-red-500 animate-bounce" size={16} /> : <ArrowRight className="text-green-500 animate-pulse" size={16} />;
      case 'decrypting':
        return <Unlock className="text-purple-500 animate-pulse" size={16} />;
      case 'complete':
        return isCompromised ? <ShieldAlert className="text-red-500" size={16} /> : <Shield className="text-green-500" size={16} />;
      default:
        return <Lock className="text-gray-400" size={16} />;
    }
  };

  const getDataVisualization = (data: string, type: 'original' | 'encrypted' | 'decrypted', isCompromised: boolean = false) => {
    if (type === 'encrypted') {
      return (
        <div className="font-mono text-xs break-all p-2 bg-gray-100 rounded border">
          {data ? data : "No data"}
        </div>
      );
    }

    if (type === 'decrypted' && isCompromised) {
      return (
        <div className={`font-mono text-xs break-all p-2 rounded border ${
          data === 'Key not available' || data === 'Decryption failed' 
            ? 'bg-red-100 border-red-300 text-red-700'
            : 'bg-red-50 border-red-200 text-red-600'
        }`}>
          {data || "No data"}
        </div>
      );
    }

    return (
      <div className="text-sm break-all p-2 bg-green-50 rounded border border-green-200">
        {data || "No data"}
      </div>
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900 flex items-center">
          <Lock className="text-blue-600 mr-2" size={20} />
          Data Encryption & Transmission
        </h2>
        <div className="flex items-center space-x-2">
          {state.eveActive ? (
            <div className="flex items-center text-red-600 text-sm">
              <Eye className="mr-1" size={16} />
              Eve is listening!
            </div>
          ) : (
            <div className="flex items-center text-green-600 text-sm">
              <EyeOff className="mr-1" size={16} />
              Secure channel
            </div>
          )}
        </div>
      </div>

      {/* Message Input */}
      <div className="mb-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <div className="flex items-center space-x-2 mb-2">
          <input
            type="text"
            value={currentMessage}
            onChange={(e) => setCurrentMessage(e.target.value)}
            placeholder="Enter message to encrypt and send..."
            className="flex-1 px-3 py-2 border border-blue-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={state.finalKey.length === 0}
            data-testid="input-message"
          />
          <button
            onClick={handleSendMessage}
            disabled={!currentMessage.trim() || state.finalKey.length === 0 || activeStep !== null}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
            data-testid="button-send-message"
          >
            Send
          </button>
        </div>
        <div className="text-xs text-blue-600">
          Key Status: {state.finalKey.length > 0 ? `${state.finalKey.length} bits available` : 'No key generated yet'}
        </div>
      </div>

      {/* Transmission History */}
      {encryptionSteps.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-800">Transmission Log</h3>
            <button
              onClick={clearHistory}
              className="text-xs text-gray-500 hover:text-gray-700 underline"
              data-testid="button-clear-history"
            >
              Clear History
            </button>
          </div>

          <div className="space-y-4 max-h-96 overflow-y-auto">
            {encryptionSteps.map((step) => (
              <div
                key={step.step}
                className={`border rounded-lg p-4 transition-all ${
                  step.isCompromised
                    ? 'border-red-200 bg-red-50'
                    : 'border-green-200 bg-green-50'
                } ${activeStep === step.step ? 'ring-2 ring-blue-400' : ''}`}
                data-testid={`transmission-step-${step.step}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(step.status, step.isCompromised)}
                    <span className="font-medium text-gray-800">{step.name}</span>
                    <span className="text-xs text-gray-500 capitalize">({step.status})</span>
                  </div>
                  {step.isCompromised && (
                    <span className="text-xs text-red-600 font-medium bg-red-100 px-2 py-1 rounded">
                      COMPROMISED
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Original Data */}
                  <div>
                    <div className="text-xs font-medium text-gray-600 mb-1">Original Message</div>
                    {getDataVisualization(step.originalData, 'original')}
                  </div>

                  {/* Encrypted Data */}
                  <div>
                    <div className="text-xs font-medium text-gray-600 mb-1">Encrypted (in transit)</div>
                    {getDataVisualization(step.encryptedData, 'encrypted')}
                  </div>

                  {/* Decrypted Data */}
                  <div>
                    <div className="text-xs font-medium text-gray-600 mb-1">Received Message</div>
                    {getDataVisualization(step.decryptedData, 'decrypted', step.isCompromised)}
                  </div>
                </div>

                {/* Data Integrity Check */}
                {step.status === 'complete' && (
                  <div className="mt-3 pt-3 border-t border-gray-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-600">Data Integrity:</span>
                      <span className={`text-xs font-medium ${
                        step.originalData === step.decryptedData
                          ? 'text-green-600'
                          : 'text-red-600'
                      }`}>
                        {step.originalData === step.decryptedData ? '✓ Intact' : '✗ Corrupted'}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Panel */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg border border-gray-200">
        <h4 className="font-medium text-gray-800 mb-2">How it works:</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <p>• Messages are encrypted using XOR cipher with the quantum-generated key</p>
          <p>• When Eve is active, she introduces errors during transmission</p>
          <p>• Corrupted keys lead to incorrect decryption and data corruption</p>
          <p>• The QBER threshold detects eavesdropping and aborts key generation if needed</p>
        </div>
      </div>
    </div>
  );
}