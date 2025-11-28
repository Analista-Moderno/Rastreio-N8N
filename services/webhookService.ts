import { LocationData } from '../types';
import { WEBHOOK_URL } from '../constants';

export const sendLocationToWebhook = async (data: LocationData, licensePlate: string): Promise<void> => {
  try {
    const response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...data,
        licensePlate: licensePlate,
        deviceUserAgent: navigator.userAgent,
        clientTime: new Date().toISOString()
      }),
    });

    if (!response.ok) {
      throw new Error(`Servidor respondeu com status ${response.status}`);
    }
  } catch (error: any) {
    throw new Error(error.message || "Falha ao conectar com o webhook");
  }
};