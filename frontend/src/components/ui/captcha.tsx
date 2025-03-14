'use client';

import { use, useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import dotenv from 'dotenv';
import path from 'path';
import Cookies from 'js-cookie';

dotenv.config({ path: path.resolve(__dirname, '../../.env') }); // FIX: don't use env in the front (next public?)

interface CaptchaProps {
  title?: string;
  description?: string;
  onClose?: () => void;
  onResult?: (status: 'success' | 'error') => void;
}

const Captcha = ({
  title = 'Captcha',
  description = 'Complete the captcha to continue.',
  onClose = () => {},
  onResult = () => {},
}: CaptchaProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<number | null>(null);
  const [task, setTask] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);

  const DOMAIN = process.env.DOMAIN || 'localhost'; // FIX: don't use env in the front (next public?)
  const PORT = process.env.MITM_PORT || 3000; // FIX: don't use env in the front (next public?)
  const WS_PORT = process.env.WS_PORT || 4000; // FIX: don't use env in the front (next public?)

  useEffect(() => {
    const userId = Cookies.get('user_id');

    if (!userId) {
      console.error('User ID not found');
      setError('User ID not found');
      return; // TODO: return error type user not auth
    }

    const wsClient = new WebSocket(`ws://${DOMAIN}:${WS_PORT}/`);
    setWs(wsClient);

    wsClient.onopen = () => {
      console.log('WebSocket connected');

      wsClient.send(
        JSON.stringify({
          event: 'init_captcha',
          data: {
            userId: userId,
            mode: 'labeling',
          },
        }),
      );
    };

    wsClient.onmessage = (event) => {
      const message = JSON.parse(event.data);

      switch (message.event) {
        case 'task_assigned':
          console.log('Task assigned:', message.data);
          setProject(Number(message.data.project));
          setTask(Number(message.data.taskId));
          setLoading(false);
          setIsOpen(true);
          break;

        case 'captcha_complete':
          if (message.data.status === 'done') {
            Cookies.set('last_captcha', Date.now().toString(), { expires: 7 });
            setIsOpen(false);
            onResult('success');
          } else {
            setError(message.data.message || 'CAPTCHA failed');
            onResult('error');
          }
          break;
      }
    };

    wsClient.onerror = (err) => {
      console.error('WebSocket error:', err); //TODO: make reconnection
      setError('WebSocket connection failed');
    };

    return () => {
      wsClient.close();
    };
  }, []);

  return (
    <>
      {error && (
        <div className="fixed top-4 right-4 z-[51]">
          <Alert variant="destructive" className="flex items-center space-x-2 shadow-lg">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      )}
      <Dialog open={isOpen}>
        <DialogContent className="max-w-fit">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <p>{description}</p>
          </DialogHeader>
          <div className="relative w-[1500px] h-[850px] overflow-hidden rounded-md border">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-center">Loading...</p>
              </div>
            ) : (
              <iframe
                src={`http://${DOMAIN}:${PORT}/projects/${project}/data?tab=1&task=${task}`} // FIX: use deprecated front or put firewall into the backend
                className="w-full h-full rounded-md border"
                style={{ width: '1500px', height: '900px', top: '-50px', position: 'absolute' }}
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Captcha;
