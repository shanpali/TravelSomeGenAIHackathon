interface LogEntry {
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  service: string;
  action: string;
  requestId: string;
  data: any;
  metadata?: any;
}

interface AIRequestLog {
  requestId: string;
  timestamp: string;
  service: 'GoogleCloudAI' | 'GeminiService' | 'Chatbot';
  action: string;
  request: {
    destination?: string;
    dates?: { start: string; end: string };
    budget?: number;
    preferences?: any;
    userMessage?: string;
    [key: string]: any;
  };
  response?: {
    success: boolean;
    data?: any;
    error?: string;
    processingTime?: number;
  };
  metadata?: {
    userId?: string;
    sessionId?: string;
    userAgent?: string;
    ipAddress?: string;
    [key: string]: any;
  };
}

class LoggingService {
  private static instance: LoggingService;
  private logs: LogEntry[] = [];
  private aiLogs: AIRequestLog[] = [];
  private maxLogs = 1000; // Keep last 1000 logs in memory

  private constructor() {
    // Initialize logging service
    this.log('INFO', 'LoggingService', 'Initialized', 'Logging service started');
  }

  static getInstance(): LoggingService {
    if (!LoggingService.instance) {
      LoggingService.instance = new LoggingService();
    }
    return LoggingService.instance;
  }

  private log(level: LogEntry['level'], service: string, action: string, data: any, metadata?: any): void {
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      level,
      service,
      action,
      requestId: this.generateRequestId(),
      data,
      metadata
    };

    this.logs.push(logEntry);
    
    // Keep only last maxLogs entries
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // In a real backend, this would be sent to a logging service
    this.writeToBackendLog(logEntry);
  }

  private writeToBackendLog(logEntry: LogEntry): void {
    // Simulate backend logging - in real app, this would send to backend API
    const logMessage = `[${logEntry.timestamp}] ${logEntry.level} [${logEntry.service}] ${logEntry.action} - ${JSON.stringify(logEntry.data)}`;
    
    // In development, we'll use console for now, but this should be sent to backend
    if (process.env.NODE_ENV === 'development') {
      console.log(`🔍 BACKEND LOG: ${logMessage}`);
    }
    
    // In production, this would be sent to your backend logging endpoint
    // Example: fetch('/api/logs', { method: 'POST', body: JSON.stringify(logEntry) });
  }

  private generateRequestId(): string {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  // AI Request/Response Logging
  logAIRequest(service: 'GoogleCloudAI' | 'GeminiService' | 'Chatbot', action: string, request: any, metadata?: any): string {
    const requestId = this.generateRequestId();
    const aiLog: AIRequestLog = {
      requestId,
      timestamp: new Date().toISOString(),
      service,
      action,
      request,
      metadata
    };

    this.aiLogs.push(aiLog);
    
    // Keep only last 500 AI logs
    if (this.aiLogs.length > 500) {
      this.aiLogs = this.aiLogs.slice(-500);
    }

    this.log('INFO', service, `${action}_REQUEST`, request, { requestId, ...metadata });
    return requestId;
  }

  logAIResponse(requestId: string, success: boolean, data?: any, error?: string, processingTime?: number): void {
    const aiLog = this.aiLogs.find(log => log.requestId === requestId);
    if (aiLog) {
      aiLog.response = {
        success,
        data,
        error,
        processingTime
      };

      const level = success ? 'INFO' : 'ERROR';
      this.log(level, aiLog.service, `${aiLog.action}_RESPONSE`, {
        requestId,
        success,
        data: success ? data : undefined,
        error: success ? undefined : error,
        processingTime
      });
    }
  }

  // General logging methods
  info(service: string, action: string, data: any, metadata?: any): void {
    this.log('INFO', service, action, data, metadata);
  }

  warn(service: string, action: string, data: any, metadata?: any): void {
    this.log('WARN', service, action, data, metadata);
  }

  error(service: string, action: string, data: any, metadata?: any): void {
    this.log('ERROR', service, action, data, metadata);
  }

  debug(service: string, action: string, data: any, metadata?: any): void {
    this.log('DEBUG', service, action, data, metadata);
  }

  // Get logs for debugging
  getLogs(service?: string, level?: LogEntry['level']): LogEntry[] {
    let filteredLogs = this.logs;
    
    if (service) {
      filteredLogs = filteredLogs.filter(log => log.service === service);
    }
    
    if (level) {
      filteredLogs = filteredLogs.filter(log => log.level === level);
    }
    
    return filteredLogs;
  }

  getAILogs(service?: string): AIRequestLog[] {
    if (service) {
      return this.aiLogs.filter(log => log.service === service);
    }
    return this.aiLogs;
  }

  // Clear logs
  clearLogs(): void {
    this.logs = [];
    this.aiLogs = [];
    this.info('LoggingService', 'LogsCleared', 'All logs cleared');
  }

  // Export logs (for debugging)
  exportLogs(): { logs: LogEntry[]; aiLogs: AIRequestLog[] } {
    return {
      logs: this.logs,
      aiLogs: this.aiLogs
    };
  }
}

// Export singleton instance
export const loggingService = LoggingService.getInstance();

// Helper function to create request metadata
export const createRequestMetadata = (userId?: string, sessionId?: string): any => {
  return {
    userId: userId || 'anonymous',
    sessionId: sessionId || `session_${Date.now()}`,
    userAgent: navigator.userAgent,
    timestamp: new Date().toISOString()
  };
};
