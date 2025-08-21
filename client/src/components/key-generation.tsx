import { BB84State } from '@/lib/bb84-protocol';
import { Key, Copy } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface KeyGenerationProps {
  state: BB84State;
}

export default function KeyGeneration({ state }: KeyGenerationProps) {
  const { toast } = useToast();
  
  const protocolProgress = state.isRunning ? 
    ((state.currentStep - 1) / state.steps.length) * 100 : 
    (state.finalKey.length > 0 ? 100 : 0);

  const getCurrentStepDescription = () => {
    if (!state.isRunning && state.finalKey.length === 0) return 'Ready to start protocol...';
    if (!state.isRunning && state.finalKey.length > 0) return 'Protocol completed successfully';
    
    const currentStep = state.steps[state.currentStep - 1];
    return currentStep ? `${currentStep.description}...` : 'Processing...';
  };

  const getKeyStatus = () => {
    if (state.finalKey.length === 0) return 'Pending';
    if (state.steps.some(s => s.status === 'aborted')) return '✗ Compromised';
    return '✓ Secure';
  };

  const handleCopyKey = async () => {
    if (state.finalKey.length === 0) return;
    
    const keyString = state.finalKey.join('');
    try {
      await navigator.clipboard.writeText(keyString);
      toast({
        title: "Key copied to clipboard",
        description: `${keyString.length} bits copied successfully`,
      });
    } catch (error) {
      toast({
        title: "Failed to copy key",
        description: "Please try again",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 mb-6">
      <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
        <Key className="text-yellow-600 mr-2" size={20} />
        Shared Key Generation
      </h2>

      {/* Protocol Progress */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Protocol Progress</span>
          <span className="text-sm font-semibold text-blue-600" data-testid="text-protocol-progress">
            {protocolProgress.toFixed(0)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className="bg-gradient-to-r from-blue-600 to-teal-600 h-3 rounded-full progress-animate" 
            style={{ width: `${protocolProgress}%` }}
          />
        </div>
        <div className="mt-2 text-xs text-gray-600 text-center" data-testid="text-current-step-description">
          {getCurrentStepDescription()}
        </div>
      </div>

      {/* Error Rates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="p-4 bg-red-50 rounded-lg border border-red-200">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">QBER (Error Rate)</span>
            <span className="text-lg font-bold text-red-600" data-testid="text-qber">
              {state.qber.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-red-200 rounded-full h-2">
            <div 
              className="bg-red-500 h-2 rounded-full progress-animate" 
              style={{ width: `${Math.min(state.qber, 25)}%` }}
            />
          </div>
          <div className="mt-1 text-xs text-gray-600">Threshold: 11%</div>
        </div>
        
        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700">Success Rate</span>
            <span className="text-lg font-bold text-green-600" data-testid="text-success-rate">
              {state.successRate.toFixed(1)}%
            </span>
          </div>
          <div className="w-full bg-green-200 rounded-full h-2">
            <div 
              className="bg-green-500 h-2 rounded-full progress-animate" 
              style={{ width: `${state.successRate}%` }}
            />
          </div>
          <div className="mt-1 text-xs text-gray-600">Above 89% target</div>
        </div>
      </div>

      {/* Generated Key Display */}
      <div className="bg-slate-50 rounded-lg p-4 border border-gray-200">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold text-gray-700">Generated Shared Key</h3>
          <div className="flex items-center space-x-2">
            <span 
              className={`text-xs px-2 py-1 rounded-full ${
                getKeyStatus().includes('Secure') 
                  ? 'text-green-600 bg-green-100' 
                  : getKeyStatus().includes('Compromised')
                  ? 'text-red-600 bg-red-100'
                  : 'text-gray-600 bg-gray-100'
              }`}
              data-testid="text-key-status"
            >
              {getKeyStatus()}
            </span>
            <span className="text-xs text-gray-600" data-testid="text-key-length">
              {state.finalKey.length} bits
            </span>
          </div>
        </div>
        
        <div className="bg-white p-3 rounded border font-mono text-xs leading-relaxed break-all text-gray-800 min-h-[100px]" data-testid="text-shared-key">
          {state.finalKey.length > 0 ? (
            state.finalKey.join('').match(/.{1,60}/g)?.join('\n') || state.finalKey.join('')
          ) : (
            <span className="text-gray-400 italic">Key will appear here after protocol completion...</span>
          )}
        </div>
        
        <div className="flex justify-between items-center mt-3 pt-3 border-t border-gray-200">
          <span className="text-xs text-gray-600">
            Final Error Rate: <span className="font-semibold text-green-600">0.0%</span>
          </span>
          <button
            data-testid="button-copy-key"
            onClick={handleCopyKey}
            disabled={state.finalKey.length === 0}
            className="text-xs text-blue-600 hover:text-blue-700 font-medium disabled:text-gray-400 disabled:cursor-not-allowed"
          >
            <Copy className="inline mr-1" size={12} />
            Copy Key
          </button>
        </div>
      </div>
    </div>
  );
}
