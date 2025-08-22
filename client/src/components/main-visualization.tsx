import { useState, useEffect } from 'react';
import { BB84State } from '@/lib/bb84-protocol';
import { User, Shield, ShieldAlert, Eye, EyeOff, Lock, Unlock, Zap, AlertTriangle, Radio } from 'lucide-react';

interface MainVisualizationProps {
  state: BB84State;
}

interface DataPacket {
  id: number;
  originalData: string;
  encryptedData: string;
  position: number;
  isIntercepted: boolean;
  isCorrupted: boolean;
  stage: 'encrypting' | 'transmitting' | 'intercepted' | 'decrypting' | 'complete';
}

export default function MainVisualization({ state }: MainVisualizationProps) {
  const [dataPackets, setDataPackets] = useState<DataPacket[]>([]);
  const [currentMessage, setCurrentMessage] = useState("Secret Data");
  const [isTransmitting, setIsTransmitting] = useState(false);
  const [showQubitFlow, setShowQubitFlow] = useState(false);
  const [qubitAnimation, setQubitAnimation] = useState(0);

  // Animate qubit flow when protocol is running
  useEffect(() => {
    if (state.isRunning) {
      setShowQubitFlow(true);
      const interval = setInterval(() => {
        setQubitAnimation(prev => (prev + 1) % 100);
      }, 50);
      return () => clearInterval(interval);
    } else {
      setShowQubitFlow(false);
    }
  }, [state.isRunning]);

  const startDataTransmission = async () => {
    if (!state.finalKey.length || isTransmitting) return;
    
    setIsTransmitting(true);
    const packetId = Date.now();
    
    // Create new data packet
    const newPacket: DataPacket = {
      id: packetId,
      originalData: currentMessage,
      encryptedData: encryptWithKey(currentMessage, state.finalKey),
      position: 0,
      isIntercepted: false,
      isCorrupted: false,
      stage: 'encrypting'
    };

    setDataPackets(prev => [...prev, newPacket]);

    // Stage 1: Encryption
    await new Promise(resolve => setTimeout(resolve, 1000));
    setDataPackets(prev => prev.map(p => p.id === packetId ? { ...p, stage: 'transmitting' } : p));

    // Stage 2: Transmission with animation
    for (let pos = 0; pos <= 100; pos += 2) {
      await new Promise(resolve => setTimeout(resolve, 30));
      setDataPackets(prev => prev.map(p => p.id === packetId ? { ...p, position: pos } : p));
      
      // Eve intercepts at 50% position
      if (pos === 50 && state.eveActive) {
        setDataPackets(prev => prev.map(p => 
          p.id === packetId ? { ...p, stage: 'intercepted', isIntercepted: true } : p
        ));
        await new Promise(resolve => setTimeout(resolve, 800));
        
        // Eve corrupts the data
        if (Math.random() < 0.7) {
          setDataPackets(prev => prev.map(p => 
            p.id === packetId ? { ...p, isCorrupted: true } : p
          ));
        }
        
        setDataPackets(prev => prev.map(p => p.id === packetId ? { ...p, stage: 'transmitting' } : p));
      }
    }

    // Stage 3: Decryption
    setDataPackets(prev => prev.map(p => p.id === packetId ? { ...p, stage: 'decrypting' } : p));
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    setDataPackets(prev => prev.map(p => p.id === packetId ? { ...p, stage: 'complete' } : p));
    
    // Auto-cleanup after 3 seconds to prevent visual clutter
    setTimeout(() => {
      setDataPackets(prev => prev.filter(p => p.id !== packetId));
    }, 3000);
    
    setIsTransmitting(false);
  };

  const encryptWithKey = (data: string, key: number[]): string => {
    if (!key.length) return data;
    let result = '';
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      const keyBit = key[i % key.length];
      const encrypted = char ^ (keyBit ? 255 : 0);
      result += encrypted.toString(16).padStart(2, '0');
    }
    return result;
  };

  const decryptWithKey = (encryptedData: string, key: number[], isCorrupted: boolean): string => {
    if (!key.length) return "No key";
    try {
      let result = '';
      for (let i = 0; i < encryptedData.length; i += 2) {
        const hexPair = encryptedData.substr(i, 2);
        const encrypted = parseInt(hexPair, 16);
        const keyIndex = (i / 2) % key.length;
        let keyBit = key[keyIndex];
        
        // Simulate corruption
        if (isCorrupted && Math.random() < 0.4) {
          keyBit = 1 - keyBit;
        }
        
        const decrypted = encrypted ^ (keyBit ? 255 : 0);
        result += String.fromCharCode(decrypted);
      }
      return result;
    } catch {
      return "Decryption failed";
    }
  };

  const clearTransmissions = () => {
    setDataPackets([]);
  };

  // Auto-cleanup old completed packets to prevent clutter
  useEffect(() => {
    const cleanup = setInterval(() => {
      setDataPackets(prev => {
        const cutoff = Date.now() - 10000; // Remove packets older than 10 seconds
        return prev.filter(packet => packet.id > cutoff);
      });
    }, 5000);

    return () => clearInterval(cleanup);
  }, []);

  return (
    <div className="bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 rounded-2xl shadow-2xl p-8 text-white mb-8">
      {/* Title */}
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
          Quantum Cryptography in Action
        </h2>
        <p className="text-blue-200">
          Watch how data gets encrypted, transmitted, and potentially intercepted by Eve
        </p>
      </div>

      {/* Main Visualization Area */}
      <div className="relative h-96 bg-black/20 rounded-xl border border-blue-500/30 mb-6 overflow-hidden">
        {/* Background Grid */}
        <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
        
        {/* Alice (Sender) */}
        <div className="absolute left-8 top-1/2 transform -translate-y-1/2 z-20">
          <div className="flex flex-col items-center space-y-2">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center shadow-2xl border-4 border-blue-300">
              <User className="text-white" size={24} />
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-blue-300">Alice</div>
              <div className="text-xs text-blue-200">Sender</div>
            </div>
            {/* Encryption Status */}
            {dataPackets.some(p => p.stage === 'encrypting') && (
              <div className="flex items-center space-x-1 text-yellow-300 animate-pulse">
                <Lock size={12} />
                <span className="text-xs">Encrypting...</span>
              </div>
            )}
          </div>
        </div>

        {/* Bob (Receiver) */}
        <div className="absolute right-8 top-1/2 transform -translate-y-1/2 z-20">
          <div className="flex flex-col items-center space-y-2">
            <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center shadow-2xl border-4 border-green-300">
              <User className="text-white" size={24} />
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-green-300">Bob</div>
              <div className="text-xs text-green-200">Receiver</div>
            </div>
            {/* Decryption Status - positioned to avoid collision */}
            {dataPackets.some(p => p.stage === 'decrypting') && (
              <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 flex items-center space-x-1 text-yellow-300 animate-pulse bg-black/70 px-2 py-1 rounded">
                <Unlock size={12} />
                <span className="text-xs whitespace-nowrap">Decrypting...</span>
              </div>
            )}
          </div>
        </div>

        {/* Eve (Eavesdropper) - Conditional */}
        {state.eveActive && (
          <div className="absolute left-1/2 top-8 transform -translate-x-1/2 z-30">
            <div className="flex flex-col items-center space-y-2">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-red-600 rounded-full flex items-center justify-center shadow-2xl border-4 border-red-300 animate-pulse">
                <Eye className="text-white" size={16} />
              </div>
              <div className="text-center">
                <div className="text-sm font-bold text-red-300">Eve</div>
                <div className="text-xs text-red-200">Eavesdropper</div>
              </div>
              {/* Interception Status */}
              {dataPackets.some(p => p.stage === 'intercepted') && (
                <div className="flex items-center space-x-1 text-red-300 animate-bounce">
                  <AlertTriangle size={12} />
                  <span className="text-xs">Intercepting!</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Quantum Channel */}
        <div className="absolute left-24 right-24 top-1/2 transform -translate-y-1/2 h-2 z-10">
          <div className={`h-full rounded-full transition-all duration-300 ${
            state.eveActive 
              ? 'bg-gradient-to-r from-blue-400 via-red-400 to-green-400 animate-pulse' 
              : 'bg-gradient-to-r from-blue-400 to-green-400'
          }`}>
            {/* Qubit Flow Animation */}
            {showQubitFlow && (
              <div className="relative h-full overflow-hidden">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-3 h-3 bg-white rounded-full animate-pulse"
                    style={{
                      left: `${((qubitAnimation + i * 20) % 100)}%`,
                      top: '-2px',
                      animationDelay: `${i * 0.2}s`
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Data Packets in Transit */}
        {dataPackets.map(packet => {
          // Keep packets on the channel line, but stop before Bob
          let leftPercentage;
          
          if (packet.stage === 'encrypting') {
            // Stay near Alice during encryption
            leftPercentage = 12;
          } else if (packet.stage === 'decrypting' || packet.stage === 'complete') {
            // Position near Bob but not overlapping (80% max)
            leftPercentage = 80;
          } else {
            // Normal transmission - smooth movement along channel
            const maxPosition = 80; // Stop at 80% to avoid collision with Bob
            leftPercentage = 12 + (Math.min(packet.position, 100) / 100) * (maxPosition - 12);
          }
          
          return (
            <div
              key={packet.id}
              className="absolute top-1/2 z-30 transition-all duration-100"
              style={{ 
                left: `${leftPercentage}%`,
                transform: 'translate(-50%, -50%)'
              }}
            >
              <div className={`flex flex-col items-center space-y-1 ${
                packet.isIntercepted ? 'animate-bounce' : ''
              }`}>
                {/* Data Packet Visual */}
                <div className={`w-8 h-6 rounded-lg border-2 flex items-center justify-center ${
                  packet.isCorrupted 
                    ? 'bg-red-500 border-red-300 animate-pulse'
                    : packet.stage === 'encrypting' || packet.stage === 'decrypting'
                    ? 'bg-yellow-500 border-yellow-300 animate-pulse'
                    : 'bg-blue-500 border-blue-300'
                }`}>
                  {packet.stage === 'encrypting' && <Lock className="text-white" size={12} />}
                  {packet.stage === 'transmitting' && <Radio className="text-white" size={12} />}
                  {packet.stage === 'intercepted' && <AlertTriangle className="text-white" size={12} />}
                  {packet.stage === 'decrypting' && <Unlock className="text-white" size={12} />}
                  {packet.stage === 'complete' && (
                    packet.isCorrupted ? <ShieldAlert className="text-white" size={12} /> : <Shield className="text-white" size={12} />
                  )}
                </div>
                {/* Status text positioned above packet to avoid collision with channel */}
                {(packet.stage === 'encrypting' || packet.stage === 'decrypting' || packet.stage === 'intercepted') && (
                  <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-xs bg-black/80 px-2 py-1 rounded border border-white/20 whitespace-nowrap">
                    {packet.stage === 'encrypting' && 'Encrypting'}
                    {packet.stage === 'decrypting' && 'Decrypting'} 
                    {packet.stage === 'intercepted' && 'Intercepted!'}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Warning Overlay when Eve is Active */}
        {state.eveActive && (
          <div className="absolute top-4 left-4 right-4 bg-red-900/80 border border-red-400 rounded-lg p-3 backdrop-blur-sm">
            <div className="flex items-center space-x-2 text-red-200">
              <AlertTriangle className="text-red-400 animate-pulse" size={20} />
              <div>
                <div className="font-bold">SECURITY BREACH DETECTED</div>
                <div className="text-xs">Eve is actively eavesdropping on the quantum channel</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Control Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Message Input */}
        <div className="bg-blue-900/50 rounded-xl p-6 border border-blue-500/30">
          <h3 className="text-xl font-bold text-blue-300 mb-4 flex items-center">
            <Lock className="mr-2" size={20} />
            Send Encrypted Message
          </h3>
          <div className="space-y-3">
            <input
              type="text"
              value={currentMessage}
              onChange={(e) => setCurrentMessage(e.target.value)}
              placeholder="Enter your secret message..."
              className="w-full px-4 py-3 bg-blue-800/50 border border-blue-500/50 rounded-lg text-white placeholder-blue-300 focus:outline-none focus:border-blue-400"
              disabled={!state.finalKey.length || isTransmitting}
              data-testid="input-secret-message"
            />
            <button
              onClick={startDataTransmission}
              disabled={!currentMessage || !state.finalKey.length || isTransmitting}
              className="w-full py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:from-gray-600 disabled:to-gray-600 disabled:cursor-not-allowed rounded-lg font-bold transition-all duration-200 transform hover:scale-105"
              data-testid="button-transmit-data"
            >
              {isTransmitting ? 'Transmitting...' : 'Transmit Data'}
            </button>
            <div className="text-sm text-blue-200">
              Key Status: {state.finalKey.length ? `${state.finalKey.length} bits ready` : 'Generate quantum key first'}
            </div>
          </div>
        </div>

        {/* Transmission Results */}
        <div className="bg-purple-900/50 rounded-xl p-6 border border-purple-500/30">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-purple-300 flex items-center">
              <Shield className="mr-2" size={20} />
              Transmission Log
            </h3>
            <button
              onClick={clearTransmissions}
              className="text-xs text-purple-300 hover:text-purple-200 underline"
              data-testid="button-clear-log"
            >
              Clear
            </button>
          </div>
          <div className="space-y-3 max-h-40 overflow-y-auto">
            {dataPackets.slice(-3).map(packet => (
              <div
                key={packet.id}
                className={`p-3 rounded-lg border ${
                  packet.isCorrupted 
                    ? 'bg-red-900/50 border-red-500/50' 
                    : 'bg-green-900/50 border-green-500/50'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-sm font-medium">
                    Original: <span className="font-mono text-xs">{packet.originalData}</span>
                  </span>
                  <span className={`text-xs px-2 py-1 rounded ${
                    packet.isCorrupted ? 'bg-red-600 text-white' : 'bg-green-600 text-white'
                  }`}>
                    {packet.isCorrupted ? 'CORRUPTED' : 'SECURE'}
                  </span>
                </div>
                <div className="text-xs text-gray-300">
                  Received: <span className="font-mono">
                    {packet.stage === 'complete' 
                      ? decryptWithKey(packet.encryptedData, state.finalKey, packet.isCorrupted)
                      : 'Processing...'}
                  </span>
                </div>
              </div>
            ))}
            {dataPackets.length === 0 && (
              <div className="text-center text-purple-300/60 py-8">
                No transmissions yet. Send a message to see encryption in action!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Bar */}
      <div className="mt-6 flex justify-center">
        <div className="bg-black/30 rounded-full px-6 py-3 border border-white/20">
          <div className="flex items-center space-x-6 text-sm">
            <div className="flex items-center space-x-2">
              <div className={`w-3 h-3 rounded-full ${state.isRunning ? 'bg-green-400 animate-pulse' : 'bg-gray-400'}`}></div>
              <span>{state.isRunning ? 'Protocol Active' : 'Protocol Inactive'}</span>
            </div>
            <div className="flex items-center space-x-2">
              {state.eveActive ? <Eye className="text-red-400" size={16} /> : <EyeOff className="text-green-400" size={16} />}
              <span>{state.eveActive ? 'Eve Listening' : 'Secure Channel'}</span>
            </div>
            <div className="flex items-center space-x-2">
              <Zap className="text-yellow-400" size={16} />
              <span>QBER: {state.qber.toFixed(1)}%</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}