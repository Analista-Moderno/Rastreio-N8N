import React from 'react';
import { MapPin } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 p-4 sticky top-0 z-10 shadow-lg">
      <div className="container mx-auto flex items-center gap-3">
        <div className="bg-blue-600 p-2 rounded-lg">
          <MapPin className="text-white w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white leading-tight">Rastreador N8N</h1>
          <p className="text-slate-400 text-xs">Cliente Webhook</p>
        </div>
      </div>
    </header>
  );
};

export default Header;