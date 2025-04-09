// TODO: remove the useless component
// TODO: remove radixui
// TODO: update shacdnui to shacdn
// TODO: optimise don't create new div but reuse the one in the dialog
'use client';

import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';
import Cookies from 'js-cookie';
import { DialogDescription } from '@radix-ui/react-dialog';

declare global {
  interface Window {
    LabelStudio?: any;
  }
}

interface CaptchaProps {
  title?: string;
  description?: string;
  onResult?: (status: 'success' | 'phone' | 'error') => void;
  onTaskComplete?: (data: any) => void;
}

/**
 * Captcha Component
 *
 * This React component displays a CAPTCHA-like popup using Label Studio.
 * It initializes a WebSocket connection to fetch labeling tasks and allows
 * the user to annotate them. Once completed, the result is sent back to the backend.
 *
 * - Uses Label Studio frontend (`main.js`)
 * - Communicates with backend via WebSocket
 * - Sends task completion events
 * - Designed to block users until annotation is done
 *
 * @component
 * @param {string} title - Title of the dialog
 * @param {string} description - Description text
 * @param {(status: 'success' | 'phone' | 'error') => void} onResult - Callback for captcha result
 * @param {(data: any) => void} onTaskComplete - Callback with annotation data when task is completed
 */
const Captcha = ({
  title = 'Captcha',
  description = 'Complete the captcha to continue.',
  onResult = () => {},
  onTaskComplete = () => {},
}: CaptchaProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [scriptLoading, setScriptLoading] = useState(true);
  const [project, setProject] = useState<number | null>(null);
  const [task, setTask] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [lsfConfig, setLsfConfig] = useState<any>(null);
  const [annotationData, setAnnotationData] = useState<any>(null);
  const [isDestroyed, setIsDestroyed] = useState(false);

  const DOMAIN = process.env.DOMAIN || 'localhost'; // FIXME: don't use env in the front (next public?)
  const PORT = process.env.MITM_PORT || 3000;
  const WS_PORT = process.env.WS_PORT || 4000;

  /**
   * Handles captcha result and closes the dialog
   * @param {'success' | 'phone' | 'error'} status - Result of the captcha
   */
  const handleSuccess = (status: 'success' | 'phone' | 'error') => {
    onResult(status);
    setIsOpen(false);
    setIsDestroyed(true);
  };

  /**
   * WebSocket setup: connects and listens for task & result messages
   */
  useEffect(() => {
    // if user device (table or phone) close the captcha
    const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera; // TODO: make it optional if in the futur the captcha is need to find bots
    const isMobileDevice = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase());

    if (isMobileDevice) {
      handleSuccess('phone');
      return;
    }

    const userId = 'guillaume'; // FIXME: Dev but set to Cookies.get('user_id');

    if (!userId) {
      console.error('User ID not found in cookies');
      setError('User ID not found in cookies');
      return; // TODO: return to the oauth
    }

    const wsClient = new WebSocket(`ws://${DOMAIN}:${WS_PORT}/`);
    setWs(wsClient);

    wsClient.onopen = () => {
      wsClient.send(
        JSON.stringify({
          event: 'init_captcha',
          data: { userId, mode: 'labeling' },
          userId: userId,
          mode: 'labeling',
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
          setLsfConfig(message.data.lsfConfig);
          setLoading(false);
          break;

        case 'captcha_complete':
          if (message.data.status === 'done') {
            Cookies.set('last_captcha', Date.now().toString(), { expires: 7 });
            handleSuccess('success');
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

  /**
   * Sends completed annotation to backend
   */
  useEffect(() => {
    if (annotationData && ws) {
      const data = {
        project: project,
        taskId: task,
        data: annotationData,
      };

      ws.send(
        JSON.stringify({
          event: 'task_completed',
          data,
        }),
      );

      onTaskComplete(data);
    }
  }, [annotationData]);

  /**
   * Initializes Label Studio instance when ready
   */
  useEffect(() => {
    if (!scriptLoading || !lsfConfig || !window.LabelStudio) return;

    // Destroy ls instance
    const container = document.getElementById('ls-container');
    const oldStudio = document.querySelector('.label-studio');
    if (oldStudio) {
      container?.removeChild(oldStudio);
    }

    // Create new div ls
    const newDiv = document.createElement('div');
    newDiv.id = 'label-studio';
    newDiv.className = 'label-studio w-full';
    container?.appendChild(newDiv);

    // init ls instance
    const ls = new window.LabelStudio('label-studio', lsfConfig);

    ls.on('storageInitialized', (store: any) => {
      ls.on('updateAnnotation', (_: any, annotation: any) => {
        const serialized = annotation.serializeAnnotation();
        setAnnotationData(serialized);
      });
    });
  }, [lsfConfig, scriptLoading, task]);

  /**
   * Destroys WebSocket if component is closed
   */
  useEffect(() => {
    if (isDestroyed) {
      ws?.close();
      return;
    }
  }, [isDestroyed]);

  return (
    <>
      <script src="/main.js" onLoad={() => setScriptLoading(false)} />
      {error && (
        <div className="fixed top-4 right-4 z-[51]">
          <Alert variant="destructive" className="flex items-center shadow-lg">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        </div>
      )}
      <Dialog open={isOpen}>
        <DialogContent className="w-[94%] h-[94%] max-w-none  2xl:max-w-fit min-[1635px]:h-fit">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>{description}</DialogDescription>
          </DialogHeader>

          <h1 className="block sm:hidden text-red-500 text-center text-lg">
            Your device isn't currently supported, please increase window size.
          </h1>
          <div id="ls-container" className="hidden sm:block mx-auto h-fit w-fit">
            {/* placeholder div, will be replaced dynamically */}
            <div id="label-studio" className="label-studio w-full"></div>
          </div>
        </DialogContent>
      </Dialog>

      <link rel="stylesheet" href="/main.css" />
      <style>
        {`
          body {
            height: 100vh;
          }
          .label-studio {
            height: calc(70vh);
            width: calc(80vw);
          }
        `}
      </style>
    </>
  );
};

export default Captcha;
