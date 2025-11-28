import React from 'react';
import { LogEntry } from '../types';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { DATE_FORMAT_OPTIONS } from '../constants';

interface LogsListProps {
  logs: LogEntry[];
  onClear: () => void;
}

const LogsList: React.FC<LogsListProps> = ({ logs, onClear }) => {
  return (
    <div className="flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-slate-300 font-semibold">Histórico de Atividades</h3>
        {logs.length > 0 && (
            <button 
                onClick={onClear}
                className="text-xs text-slate-500 hover:text-red-400 transition-colors"
            >
                Limpar Histórico
            </button>
        )}
      </div>
      
      <div className="flex-1 overflow-y-auto min-h-[200px] max-h-[400px] bg-slate-900 rounded-xl border border-slate-800 p-2 space-y-2">
        {logs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-600 space-y-2">
            <Clock className="w-8 h-8 opacity-50" />
            <span className="text-sm">Nenhuma atividade ainda</span>
          </div>
        ) : (
          logs.map((log) => (
            <div key={log.id} className="flex items-start gap-3 p-3 rounded-lg bg-slate-800/50 border border-slate-700/30">
              <div className="mt-1">
                {log.status === 'success' && <CheckCircle className="w-4 h-4 text-green-500" />}
                {log.status === 'error' && <XCircle className="w-4 h-4 text-red-500" />}
                {log.status === 'pending' && <div className="w-4 h-4 rounded-full border-2 border-slate-500 border-t-transparent animate-spin" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex justify-between items-start">
                  <p className={`text-sm font-medium truncate ${log.status === 'error' ? 'text-red-400' : 'text-slate-300'}`}>
                    {log.message}
                  </p>
                  <span className="text-xs text-slate-500 whitespace-nowrap ml-2">
                    {log.timestamp.toLocaleTimeString(undefined, DATE_FORMAT_OPTIONS)}
                  </span>
                </div>
                {log.coordinates && (
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    loc: {log.coordinates}
                  </p>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LogsList;