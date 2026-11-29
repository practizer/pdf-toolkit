/**
 * Performance instrumentation utility for PDF Toolkit operations.
 * Measures stage durations locally using performance.now() with zero external tracking.
 */

const isDev = typeof window !== 'undefined' && (
  window.location.hostname === 'localhost' || 
  window.location.hostname === '127.0.0.1' ||
  window.__PDF_TOOLKIT_DEBUG__
);

class PerformanceTracker {
  constructor(operationName = 'PDF Operation') {
    this.operationName = operationName;
    this.startTime = performance.now();
    this.marks = new Map();
    this.lastMarkTime = this.startTime;
  }

  mark(stageName) {
    const now = performance.now();
    const durationFromStart = now - this.startTime;
    const durationFromLast = now - this.lastMarkTime;
    this.marks.set(stageName, {
      durationFromLast: Math.round(durationFromLast * 10) / 10,
      totalDuration: Math.round(durationFromStart * 10) / 10
    });
    this.lastMarkTime = now;
  }

  end() {
    const totalTime = Math.round((performance.now() - this.startTime) * 10) / 10;
    if (isDev) {
      console.groupCollapsed(`⏱️ [Perf] ${this.operationName} completed in ${totalTime} ms`);
      console.table(Object.fromEntries(this.marks));
      console.groupEnd();
    }
    return {
      operation: this.operationName,
      totalTime,
      stages: Object.fromEntries(this.marks)
    };
  }
}

export function startPerfTracker(operationName) {
  return new PerformanceTracker(operationName);
}
