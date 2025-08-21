import { BB84State, ProtocolStep } from '@/lib/bb84-protocol';
import { List, CheckCircle, Clock, AlertTriangle, Hourglass } from 'lucide-react';

interface ProtocolStepsProps {
  state: BB84State;
}

export default function ProtocolSteps({ state }: ProtocolStepsProps) {
  const getStepIcon = (step: ProtocolStep) => {
    switch (step.status) {
      case 'completed':
        return <CheckCircle className="text-green-500" size={16} />;
      case 'in-progress':
        return <Clock className="text-yellow-500 animate-spin" size={16} />;
      case 'aborted':
        return <AlertTriangle className="text-red-500" size={16} />;
      default:
        return <Hourglass className="text-gray-500" size={16} />;
    }
  };

  const getStepStatusText = (step: ProtocolStep) => {
    switch (step.status) {
      case 'completed':
        return 'Completed';
      case 'in-progress':
        return 'In Progress';
      case 'aborted':
        return 'Aborted';
      default:
        return 'Waiting';
    }
  };

  const getStepStatusColor = (step: ProtocolStep) => {
    switch (step.status) {
      case 'completed':
        return 'text-green-600';
      case 'in-progress':
        return 'text-yellow-600';
      case 'aborted':
        return 'text-red-600';
      default:
        return 'text-gray-500';
    }
  };

  const getStepBorderColor = (step: ProtocolStep) => {
    switch (step.status) {
      case 'completed':
        return 'border-blue-600 bg-blue-50';
      case 'in-progress':
        return 'border-yellow-400 bg-yellow-50';
      case 'aborted':
        return 'border-red-500 bg-red-50';
      default:
        return 'border-gray-400 bg-gray-100';
    }
  };

  const getStepBadgeColor = (step: ProtocolStep) => {
    switch (step.status) {
      case 'completed':
        return 'bg-blue-600 text-white';
      case 'in-progress':
        return 'bg-yellow-500 text-white';
      case 'aborted':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-400 text-white';
    }
  };

  const isEveDetected = state.qber > 11 && !state.isRunning && state.currentStep >= 4;

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 border border-gray-200">
      <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
        <List className="text-indigo-600 mr-2" size={20} />
        BB84 Protocol Steps
      </h2>

      <div className="space-y-4">
        {state.steps.map((step, index) => (
          <div
            key={step.id}
            className={`flex items-start space-x-3 p-3 rounded-lg border-l-4 ${getStepBorderColor(step)}`}
            data-testid={`protocol-step-${step.id}`}
          >
            <div className="flex-shrink-0">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold ${getStepBadgeColor(step)}`}>
                {step.status === 'in-progress' ? (
                  <Clock className="animate-spin" size={14} />
                ) : (
                  step.id
                )}
              </div>
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-gray-900" data-testid={`step-${step.id}-name`}>
                {step.name}
              </h4>
              <p className="text-sm text-gray-600 mt-1" data-testid={`step-${step.id}-description`}>
                {step.description}
              </p>
              <div className="flex items-center mt-2 space-x-2">
                {getStepIcon(step)}
                <span className={`text-xs font-medium ${getStepStatusColor(step)}`} data-testid={`step-${step.id}-status`}>
                  {getStepStatusText(step)}
                </span>
                {step.duration && (
                  <span className="text-xs text-gray-500">• Duration: {step.duration.toFixed(1)}s</span>
                )}
                {step.metadata && (
                  <span className="text-xs text-gray-500">
                    • {Object.values(step.metadata)[0]}
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Eve Detection Alert */}
      {isEveDetected && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-lg" data-testid="eve-detection-alert">
          <div className="flex items-center">
            <AlertTriangle className="text-red-500 mr-2" size={20} />
            <h4 className="font-medium text-red-800">Eavesdropping Detected!</h4>
          </div>
          <p className="text-sm text-red-700 mt-1">
            QBER exceeds threshold ({state.qber.toFixed(1)}% &gt; 11%). Protocol aborted for security.
          </p>
        </div>
      )}
    </div>
  );
}
