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
  const [isOpen, setIsOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [project, setProject] = useState<number | null>(null);
  const [task, setTask] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ws, setWs] = useState<WebSocket | null>(null);

  const DOMAIN = process.env.DOMAIN || 'localhost'; // FIX: don't use env in the front (next public?)
  const PORT = process.env.MITM_PORT || 3000; // FIX: don't use env in the front (next public?)
  const WS_PORT = process.env.WS_PORT || 4000; // FIX: don't use env in the front (next public?)

  useEffect(() => {
    const script = document.createElement('script');
    script.src = '/main.js';
    script.defer = true;
    document.body.appendChild(script);

    script.onload = () => {
      if (window.DISABLE_DEFAULT_LSF_INIT) {
        console.log('Default initialization prevented');
        return;
      }

      const task = {
        annotations: [],
        predictions: [],
        id: 1,
        data: {
          image:
            'https://htx-pub.s3.us-east-1.amazonaws.com/examples/images/nick-owuor-astro-nic-visuals-wDifg5xc9Z4-unsplash.jpg',
        },
      };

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
        description: 'Descrsfsfsdfsdfsdfs',
        interfaces: [
          'panel',
          'update',
          'submit',
          // 'skip',
          'controls',
          //"review",
          'infobar',
          'topbar',
          'instruction',
          'side-column',
          'ground-truth',
          // 'annotations:tabs',
          // 'annotations:menu',
          // 'annotations:current',
          // 'annotations:add-new',
          // 'annotations:delete',
          // 'annotations:view-all',
          // 'predictions:tabs',
          // 'predictions:menu',
          'auto-annotation',
          'edit-history',
          //"topbar:prevnext",
        ],
        task: {
          annotations: [
            {
              id: 1,
              lead_time: 0,
              result: [],
            },
          ],
          predictions: [],
          id: 1,
          data: JSON.stringify({
            image: 'https://picsum.photos/600/400',
          }),
        },
      };

      if (window.LabelStudio) {
        const ls = new window.LabelStudio('label-studio', lsfConfig);

        ls.on('storageInitialized', (store) => {
          ls.on('selectAnnotation', (next) => {
            if (next.type === 'annotation') {
              store.setHistory(annotationHistory);
            }
          });
          ls.on('updateAnnotation', (_, annotation) => {
            console.log(annotation.serializeAnnotation());
          });
          ls.on('regionFinishedDrawing', (region, list) => {
            console.log('Finish drawing', { region, list });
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
          <div id="ls-container w-[1500]">
            <div id="label-studio"></div>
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
            height: calc(100vh - 200px);
            width: calc(100vw - 400px);
          }
        `}
      </style>
    </>
  );
};

export default Captcha;
