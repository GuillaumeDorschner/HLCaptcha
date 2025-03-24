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
  onResult = () => {},
}: CaptchaProps) => {
  const [isOpen, setIsOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<number | null>(null);
  const [task, setTask] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);
  const [annotationData, setAnnotationData] = useState<any>(null);

  const DOMAIN = process.env.DOMAIN || 'localhost'; // FIX: don't use env in the front (next public?)
  const PORT = process.env.MITM_PORT || 3000; // FIX: don't use env in the front (next public?)
  const WS_PORT = process.env.WS_PORT || 4000; // FIX: don't use env in the front (next public?)

  const handleSuccess = (status: 'success' | 'error') => {
    onResult(status);
    setIsOpen(false);
  };

  useEffect(() => {
    const script = document.createElement('script');
    script.src = '/main.js';
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      // if user device (table or phone) close the captcha
      const userAgent = navigator.userAgent || navigator.vendor || (window as any).opera; // TODO: make it optional if in the futur the captcha is need to find bots
      const isMobileDevice = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(userAgent.toLowerCase());

      if (isMobileDevice) {
        handleSuccess('success');
      }

      const lsfConfig = {
        config: `
          <View>
            <Image name="img" value="$image"></Image>
            <RectangleLabels name="tag" toName="img" fillOpacity="0.5" strokeWidth="5">
              <Label value="cat"></Label>
              <Label value="dogs" background="blue"></Label>
            </RectangleLabels>
          </View>
        `,
        description: 'descrition',
        interfaces: [
          'panel',
          'update',
          'submit',
          'controls',
          'infobar',
          'topbar',
          'instruction',
          'side-column',
          'ground-truth',
          'auto-annotation',
          'edit-history',
        ],
        task: {
          annotations: [
            {
              result: [],
            },
          ],
          predictions: [],
          id: 1,
          data: JSON.stringify({
            image: 'https://picsum.photos/1800/900',
          }),
        },
      };

      if (window.LabelStudio) {
        const ls = new window.LabelStudio('label-studio', lsfConfig);

        ls.on('storageInitialized', (store) => {
          ls.on('updateAnnotation', (_, annotation) => {
            const serialized = annotation.serializeAnnotation();
            setAnnotationData(serialized);
          });
        });
      } else {
        console.error('LabelStudio is not available. Check the script loading.');
      }
    };

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  useEffect(() => {
    if (annotationData) {
      console.log(annotationData);
    }
  }, [annotationData]);

  return (
    <>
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
            <p>{description}</p>
          </DialogHeader>
          <h1 className="block sm:hidden text-red-500 text-center text-lg">
            You devices isn't currently supported, increase window size.
          </h1>
          <div id="ls-container" className="hidden sm:block mx-auto h-fit w-fit">
            <div id="label-studio" className="w-full"></div>
          </div>
        </DialogContent>
      </Dialog>

      <link rel="stylesheet" href="/main.css" />
      <style>
        {`
          body {
            height: 100vh;
          }
          #label-studio {
            height: calc(70vh);
            width: calc(80vw);
          }
        `}
      </style>
    </>
  );
};

export default Captcha;
