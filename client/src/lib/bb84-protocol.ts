export type Basis = 'Z' | 'X';
export type Bit = 0 | 1;

export interface Qubit {
  bit: Bit;
  basis: Basis;
}

export interface Measurement {
  result: Bit;
  basis: Basis;
}

export interface ProtocolStep {
  id: number;
  name: string;
  description: string;
  status: 'waiting' | 'in-progress' | 'completed' | 'aborted';
  duration?: number;
  metadata?: Record<string, any>;
}

export interface BB84State {
  // Protocol control
  isRunning: boolean;
  currentStep: number;
  eveActive: boolean;
  
  // Quantum data
  aliceQubits: Qubit[];
  bobMeasurements: Measurement[];
  siftedKey: Bit[];
  finalKey: Bit[];
  
  // Statistics
  qubitsSent: number;
  basisMatches: number;
  qber: number;
  successRate: number;
  
  // Current state for visualization
  currentQubit?: {
    alice: Qubit;
    bob: Measurement;
  };
  
  // Protocol steps
  steps: ProtocolStep[];
}

export class BB84Protocol {
  private state: BB84State;
  private callbacks: Array<(state: BB84State) => void> = [];
  private animationId?: number;
  
  constructor() {
    this.state = this.getInitialState();
  }

  private getInitialState(): BB84State {
    return {
      isRunning: false,
      currentStep: 0,
      eveActive: false,
      aliceQubits: [],
      bobMeasurements: [],
      siftedKey: [],
      finalKey: [],
      qubitsSent: 0,
      basisMatches: 0,
      qber: 0,
      successRate: 0,
      steps: [
        {
          id: 1,
          name: "Alice generates random qubits",
          description: "Creating qubits with random bits in random bases (Z or X basis)",
          status: 'waiting'
        },
        {
          id: 2,
          name: "Bob measures in random bases",
          description: "Bob randomly chooses measurement basis for each received qubit",
          status: 'waiting'
        },
        {
          id: 3,
          name: "Basis comparison & sifting",
          description: "Keep only qubits where Alice and Bob used the same basis",
          status: 'waiting'
        },
        {
          id: 4,
          name: "Error rate estimation (QBER)",
          description: "Sampling subset of sifted key to estimate quantum bit error rate",
          status: 'waiting'
        },
        {
          id: 5,
          name: "Key reconciliation & privacy amplification",
          description: "Final key generation with error correction and privacy amplification",
          status: 'waiting'
        }
      ]
    };
  }

  subscribe(callback: (state: BB84State) => void): () => void {
    this.callbacks.push(callback);
    return () => {
      const index = this.callbacks.indexOf(callback);
      if (index > -1) {
        this.callbacks.splice(index, 1);
      }
    };
  }

  private notify(): void {
    this.callbacks.forEach(callback => callback({...this.state}));
  }

  private updateStep(stepId: number, updates: Partial<ProtocolStep>): void {
    this.state.steps = this.state.steps.map(step => 
      step.id === stepId ? {...step, ...updates} : step
    );
    this.notify();
  }

  private generateRandomBit(): Bit {
    return Math.random() < 0.5 ? 0 : 1;
  }

  private generateRandomBasis(): Basis {
    return Math.random() < 0.5 ? 'Z' : 'X';
  }

  private simulateQuantumMeasurement(qubit: Qubit, measurementBasis: Basis, evePresent: boolean = false): Bit {
    // Base error rate for quantum noise
    const baseErrorRate = 0.01;
    
    // Eve's interference increases error rate significantly
    const eveErrorRate = 0.25;
    
    const totalErrorRate = baseErrorRate + (evePresent ? eveErrorRate : 0);
    
    if (qubit.basis === measurementBasis) {
      // Same basis - should get correct result most of the time
      return Math.random() < totalErrorRate ? (1 - qubit.bit) as Bit : qubit.bit;
    } else {
      // Different basis - random result
      return this.generateRandomBit();
    }
  }

  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async startProtocol(numQubits: number = 1000): Promise<void> {
    if (this.state.isRunning) return;

    this.state = {...this.getInitialState(), eveActive: this.state.eveActive};
    this.state.isRunning = true;
    this.state.currentStep = 1;
    this.notify();

    try {
      // Step 1: Alice generates qubits
      await this.step1_AliceGeneratesQubits(numQubits);
      
      // Step 2: Bob measures
      await this.step2_BobMeasures();
      
      // Step 3: Basis comparison and sifting
      await this.step3_BasisSifting();
      
      // Step 4: Error rate estimation
      await this.step4_ErrorEstimation();
      
      // Step 5: Key reconciliation
      await this.step5_KeyReconciliation();

    } catch (error) {
      console.error('Protocol error:', error);
      this.state.isRunning = false;
      this.notify();
    }
  }

  private async step1_AliceGeneratesQubits(numQubits: number): Promise<void> {
    this.updateStep(1, { status: 'in-progress' });
    
    const startTime = Date.now();
    this.state.aliceQubits = [];
    
    for (let i = 0; i < numQubits; i++) {
      const qubit: Qubit = {
        bit: this.generateRandomBit(),
        basis: this.generateRandomBasis()
      };
      
      this.state.aliceQubits.push(qubit);
      this.state.qubitsSent = i + 1;
      
      // Update current qubit for visualization
      this.state.currentQubit = {
        alice: qubit,
        bob: { result: 0, basis: 'Z' }
      };
      
      // Periodic updates for smooth animation
      if (i % 10 === 0) {
        this.notify();
        await this.delay(2);
      }
    }
    
    const duration = (Date.now() - startTime) / 1000;
    this.updateStep(1, { status: 'completed', duration });
    await this.delay(500);
  }

  private async step2_BobMeasures(): Promise<void> {
    this.state.currentStep = 2;
    this.updateStep(2, { status: 'in-progress' });
    
    const startTime = Date.now();
    this.state.bobMeasurements = [];
    
    for (let i = 0; i < this.state.aliceQubits.length; i++) {
      const qubit = this.state.aliceQubits[i];
      const measurementBasis = this.generateRandomBasis();
      const result = this.simulateQuantumMeasurement(qubit, measurementBasis, this.state.eveActive);
      
      const measurement: Measurement = {
        result,
        basis: measurementBasis
      };
      
      this.state.bobMeasurements.push(measurement);
      
      // Update current state for visualization
      this.state.currentQubit = {
        alice: qubit,
        bob: measurement
      };
      
      if (i % 10 === 0) {
        this.notify();
        await this.delay(1);
      }
    }
    
    const duration = (Date.now() - startTime) / 1000;
    this.updateStep(2, { status: 'completed', duration });
    await this.delay(500);
  }

  private async step3_BasisSifting(): Promise<void> {
    this.state.currentStep = 3;
    this.updateStep(3, { status: 'in-progress' });
    
    const startTime = Date.now();
    this.state.siftedKey = [];
    this.state.basisMatches = 0;
    
    for (let i = 0; i < this.state.aliceQubits.length; i++) {
      const aliceQubit = this.state.aliceQubits[i];
      const bobMeasurement = this.state.bobMeasurements[i];
      
      if (aliceQubit.basis === bobMeasurement.basis) {
        this.state.siftedKey.push(aliceQubit.bit);
        this.state.basisMatches++;
      }
    }
    
    const duration = (Date.now() - startTime) / 1000;
    this.updateStep(3, { 
      status: 'completed', 
      duration,
      metadata: { kept: `${this.state.basisMatches}/${this.state.qubitsSent} qubits` }
    });
    await this.delay(500);
  }

  private async step4_ErrorEstimation(): Promise<void> {
    this.state.currentStep = 4;
    this.updateStep(4, { status: 'in-progress' });
    
    const startTime = Date.now();
    
    // Sample a subset for error estimation (typically 10-20%)
    const sampleSize = Math.floor(this.state.siftedKey.length * 0.15);
    let errors = 0;
    
    for (let i = 0; i < sampleSize; i++) {
      const sampleIndex = Math.floor(Math.random() * this.state.siftedKey.length);
      const aliceQubit = this.state.aliceQubits.find((_, idx) => {
        let siftedIdx = 0;
        for (let j = 0; j <= idx; j++) {
          if (this.state.aliceQubits[j].basis === this.state.bobMeasurements[j].basis) {
            if (siftedIdx === sampleIndex) return j === idx;
            siftedIdx++;
          }
        }
        return false;
      });
      
      if (aliceQubit) {
        const correspondingBobResult = this.state.bobMeasurements.find((_, idx) => 
          this.state.aliceQubits[idx] === aliceQubit
        );
        
        if (correspondingBobResult && aliceQubit.bit !== correspondingBobResult.result) {
          errors++;
        }
      }
      
      // Update progress
      this.state.qber = (errors / Math.max(i + 1, 1)) * 100;
      
      if (i % 5 === 0) {
        this.notify();
        await this.delay(10);
      }
    }
    
    this.state.qber = (errors / Math.max(sampleSize, 1)) * 100;
    this.state.successRate = 100 - this.state.qber;
    
    const duration = (Date.now() - startTime) / 1000;
    this.updateStep(4, { 
      status: 'completed', 
      duration,
      metadata: { qber: `${this.state.qber.toFixed(1)}%` }
    });
    
    await this.delay(500);
    
    // Check if QBER exceeds threshold
    if (this.state.qber > 11) {
      this.updateStep(5, { 
        status: 'aborted',
        metadata: { reason: 'QBER exceeds threshold' }
      });
      this.state.isRunning = false;
      this.notify();
      return;
    }
  }

  private async step5_KeyReconciliation(): Promise<void> {
    this.state.currentStep = 5;
    this.updateStep(5, { status: 'in-progress' });
    
    const startTime = Date.now();
    
    // Remove sampled bits and perform error correction
    // In real BB84, this would involve complex error correction codes
    // For simulation, we'll just ensure Alice and Bob have matching keys
    
    const finalKeyLength = Math.floor(this.state.siftedKey.length * 0.8); // Privacy amplification
    this.state.finalKey = this.state.siftedKey.slice(0, finalKeyLength);
    
    // Simulate reconciliation process
    for (let i = 0; i < 20; i++) {
      await this.delay(50);
      this.notify();
    }
    
    const duration = (Date.now() - startTime) / 1000;
    this.updateStep(5, { 
      status: 'completed', 
      duration,
      metadata: { finalLength: `${this.state.finalKey.length} bits` }
    });
    
    this.state.isRunning = false;
    this.notify();
  }

  reset(): void {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
    this.state = this.getInitialState();
    this.notify();
  }

  toggleEve(): void {
    this.state.eveActive = !this.state.eveActive;
    this.notify();
  }

  getState(): BB84State {
    return {...this.state};
  }
}
