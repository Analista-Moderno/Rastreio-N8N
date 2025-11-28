import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import StatusCard from './components/StatusCard';
import LogsList from './components/LogsList';
import { TrackerStatus, LocationData, LogEntry } from './types';
import { getCurrentLocation } from './services/locationService';
import { sendLocationToWebhook } from './services/webhookService';
import { TRACKING_INTERVAL_MS } from './constants';
import { Play, Square, AlertTriangle, Car } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<TrackerStatus>(TrackerStatus.IDLE);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [lastLocation, setLastLocation] = useState<LocationData | null>(null);
  const [lastSentTime, setLastSentTime] = useState<Date | null>(null);
  const [wakeLock, setWakeLock] = useState<WakeLockSentinel | null>(null);
  const [licensePlate, setLicensePlate] = useState<string>('');
  
  const timerRef = useRef<number | null>(null);

  // Carregar placa salva ao iniciar
  useEffect(() => {
    const savedPlate = localStorage.getItem('licensePlate');
    if (savedPlate) {
      setLicensePlate(savedPlate);
    }
  }, []);

  const handlePlateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.toUpperCase();
    setLicensePlate(val);
    localStorage.setItem('licensePlate', val);
  };

  const addLog = (message: string, status: LogEntry['status'], coordinates?: string) => {
    setLogs(prev => [{
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date(),
      status,
      message,
      coordinates
    }, ...prev].slice(0, 50)); // Keep last 50 logs
  };

  const requestWakeLock = async () => {
    if ('wakeLock' in navigator) {
      try {
        const lock = await (navigator as any).wakeLock.request('screen');
        setWakeLock(lock);
        addLog("Tela mantida ativa (Wake Lock)", 'success');
      } catch (err: any) {
        addLog(`Falha no Wake Lock: ${err.name}`, 'error');
      }
    }
  };

  const releaseWakeLock = async () => {
    if (wakeLock) {
      await wakeLock.release();
      setWakeLock(null);
    }
  };

  const executeTrackingCycle = useCallback(async () => {
    // Usar o valor do ref ou state atualizado
    // Como estamos dentro de um callback que é chamado pelo setInterval, precisamos garantir acesso ao estado atual
    // Porem o licensePlate não muda durante o rastreamento teoricamente.
    // Vamos passá-lo como argumento ou usar ref se necessário. 
    // Como licensePlate é dependência do useCallback, o setInterval precisa ser reiniciado se ele mudar?
    // Melhor usar um ref para o valor atual da placa dentro do ciclo se fosse mudar, 
    // mas o usuário não deve mudar a placa enquanto rastreia.
    
    try {
      addLog("Buscando localização...", 'pending');
      const location = await getCurrentLocation();
      
      setLastLocation(location);
      const coordsStr = `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;

      addLog("Enviando para N8N...", 'pending', coordsStr);
      // Aqui usamos o licensePlate do escopo do componente (closure)
      // Nota: Se licensePlate mudar durante tracking, o próximo ciclo pegará o novo valor
      // pois a função é recriada ou acessa o state.
      // Para garantir, vamos checar se está vazio.
      
      await sendLocationToWebhook(location, licensePlate);
      
      setLastSentTime(new Date());
      addLog("Dados enviados com sucesso", 'success', coordsStr);
      setStatus(TrackerStatus.TRACKING);

    } catch (error: any) {
      console.error(error);
      addLog(error.message || "Operação falhou", 'error');
      // Não mudar para ERROR totalmente, continuar tentando
    }
  }, [licensePlate]); // Depende da placa

  // Como executeTrackingCycle depende de licensePlate, precisamos usar um ref para a função
  // ou garantir que o intervalo chame a versão mais recente.
  // Uma abordagem melhor é usar um ref para o licensePlate dentro do intervalo.
  const plateRef = useRef(licensePlate);
  useEffect(() => { plateRef.current = licensePlate; }, [licensePlate]);

  const executeCycleWithRef = async () => {
     try {
      const currentPlate = plateRef.current;
      if (!currentPlate) {
          addLog("Placa não definida. Ciclo abortado.", 'error');
          return;
      }

      addLog("Buscando localização...", 'pending');
      const location = await getCurrentLocation();
      
      setLastLocation(location);
      const coordsStr = `${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`;

      addLog("Enviando para N8N...", 'pending', coordsStr);
      await sendLocationToWebhook(location, currentPlate);
      
      setLastSentTime(new Date());
      addLog("Dados enviados com sucesso", 'success', coordsStr);
      setStatus(TrackerStatus.TRACKING);

    } catch (error: any) {
      console.error(error);
      addLog(error.message || "Operação falhou", 'error');
    }
  };

  const startTracking = async () => {
    if (!licensePlate.trim()) {
        addLog("Erro: Digite a placa do veículo", 'error');
        return;
    }

    setStatus(TrackerStatus.TRACKING);
    addLog("Rastreamento iniciado", 'success');
    await requestWakeLock();
    
    // Executar imediatamente uma vez
    await executeCycleWithRef();

    // Configurar intervalo
    if (timerRef.current) window.clearInterval(timerRef.current);
    timerRef.current = window.setInterval(() => {
        executeCycleWithRef();
    }, TRACKING_INTERVAL_MS);
  };

  const stopTracking = useCallback(async () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    await releaseWakeLock();
    setStatus(TrackerStatus.IDLE);
    addLog("Rastreamento parado", 'success');
  }, [wakeLock]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (wakeLock) wakeLock.release();
    };
  }, [wakeLock]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 font-sans selection:bg-blue-500/30">
      <Header />
      
      <main className="container mx-auto max-w-lg p-4 pb-24">
        
        {/* Warning about Background Usage */}
        <div className="bg-amber-900/20 border border-amber-900/50 p-3 rounded-lg flex gap-3 mb-6">
          <AlertTriangle className="text-amber-500 w-5 h-5 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-200/80 leading-relaxed">
            <strong>Mantenha esta aba aberta.</strong> Navegadores móveis podem parar o envio se a tela desligar ou a aba for minimizada. Este app usa "Wake Lock" para manter sua tela ligada e garantir o envio.
          </p>
        </div>

        <StatusCard 
          status={status} 
          lastLocation={lastLocation}
          lastSentTime={lastSentTime}
          licensePlate={licensePlate}
        />

        {/* Input da Placa */}
        <div className="mb-6">
            <label htmlFor="plate" className="block text-sm font-medium text-slate-400 mb-2">Placa do Veículo</label>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Car className="h-5 w-5 text-slate-500" />
                </div>
                <input
                    type="text"
                    id="plate"
                    value={licensePlate}
                    onChange={handlePlateChange}
                    disabled={status === TrackerStatus.TRACKING}
                    placeholder="ABC-1234"
                    className={`block w-full pl-10 pr-3 py-3 rounded-xl border ${status === TrackerStatus.TRACKING ? 'bg-slate-900 border-slate-800 text-slate-500 cursor-not-allowed' : 'bg-slate-800 border-slate-700 text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500'} placeholder-slate-600 transition-all uppercase tracking-widest font-mono`}
                />
            </div>
        </div>

        <div className="grid grid-cols-1 gap-4 mb-8">
          {status === TrackerStatus.IDLE ? (
            <button
              onClick={startTracking}
              disabled={!licensePlate.trim()}
              className={`group relative flex items-center justify-center gap-3 font-bold py-4 px-6 rounded-xl transition-all shadow-lg active:translate-y-0.5 ${!licensePlate.trim() ? 'bg-slate-800 text-slate-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white hover:shadow-blue-500/25'}`}
            >
              <Play className="w-5 h-5 fill-current" />
              Iniciar Rastreamento
              {!licensePlate.trim() ? null : (
                  <div className="absolute inset-0 rounded-xl ring-2 ring-white/10 group-hover:ring-white/20 transition-all" />
              )}
            </button>
          ) : (
            <button
              onClick={stopTracking}
              className="group relative flex items-center justify-center gap-3 bg-rose-600 hover:bg-rose-500 active:bg-rose-700 text-white font-bold py-4 px-6 rounded-xl transition-all shadow-lg hover:shadow-rose-500/25 active:translate-y-0.5"
            >
              <Square className="w-5 h-5 fill-current" />
              Parar Rastreamento
              <div className="absolute inset-0 rounded-xl ring-2 ring-white/10 group-hover:ring-white/20 transition-all" />
            </button>
          )}
        </div>

        <LogsList logs={logs} onClear={() => setLogs([])} />
      </main>
    </div>
  );
};

export default App;