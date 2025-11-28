import React from 'react';
import { TrackerStatus, LocationData } from '../types';
import { Radio, Wifi, Navigation, Car } from 'lucide-react';

interface StatusCardProps {
  status: TrackerStatus;
  lastLocation: LocationData | null;
  lastSentTime: Date | null;
  licensePlate: string;
}

const StatusCard: React.FC<StatusCardProps> = ({ status, lastLocation, lastSentTime, licensePlate }) => {
  const isTracking = status === TrackerStatus.TRACKING;

  const getStatusText = (s: TrackerStatus) => {
    switch(s) {
      case TrackerStatus.TRACKING: return 'RASTREAMENTO ATIVO';
      case TrackerStatus.IDLE: return 'PARADO';
      case TrackerStatus.ERROR: return 'ERRO';
      default: return s;
    }
  };

  return (
    <div className="bg-slate-800 rounded-xl p-6 border border-slate-700 shadow-xl mb-6 relative overflow-hidden">
      {isTracking && (
        <div className="absolute top-0 right-0 p-4">
            <span className="relative flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
            </span>
        </div>
      )}

      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <div className={`w-2 h-8 rounded-full ${isTracking ? 'bg-green-500' : 'bg-slate-600'}`}></div>
          <h2 className="text-lg font-semibold text-slate-200">
            Status: <span className={isTracking ? 'text-green-400' : 'text-slate-400'}>{getStatusText(status)}</span>
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-2">
           {/* Placa Display */}
           <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50 col-span-2">
            <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider mb-1">
              <Car className="w-3 h-3" />
              Veículo
            </div>
            <div className="text-slate-200 font-mono text-lg font-bold tracking-widest">
              {licensePlate || 'NÃO DEFINIDA'}
            </div>
          </div>

          <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
            <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider mb-1">
              <Navigation className="w-3 h-3" />
              Coords
            </div>
            <div className="text-slate-200 font-mono text-sm truncate">
              {lastLocation ? `${lastLocation.latitude.toFixed(5)}, ${lastLocation.longitude.toFixed(5)}` : '--, --'}
            </div>
          </div>
          
          <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50">
            <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider mb-1">
              <Radio className="w-3 h-3" />
              Precisão
            </div>
            <div className="text-slate-200 font-mono text-sm">
              {lastLocation ? `±${Math.round(lastLocation.accuracy)}m` : '--'}
            </div>
          </div>

          <div className="bg-slate-900/50 p-3 rounded-lg border border-slate-700/50 col-span-2">
            <div className="flex items-center gap-2 text-slate-400 text-xs uppercase tracking-wider mb-1">
              <Wifi className="w-3 h-3" />
              Último Envio
            </div>
            <div className="text-slate-200 font-mono text-sm">
              {lastSentTime ? lastSentTime.toLocaleTimeString() : 'Nunca'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatusCard;