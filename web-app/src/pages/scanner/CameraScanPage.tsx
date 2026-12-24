import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Copy, RefreshCw, Upload, VideoOff } from 'lucide-react';
import { Button, Card, Dialog, PageHeader, Textarea } from '../../components';
import { useAuth, useToast } from '../../hooks';
import { getApiErrorMessage, scanService } from '../../services';
import { incrementLocalStat, setSyllabusLoaded } from '../../utils';
import { extractTextFromImage } from '../../utils/ocr';

export function CameraScanPage() {
  const navigate = useNavigate();
  const { userId } = useAuth();
  const toast = useToast();

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraReady, setCameraReady] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [ocrStatus, setOcrStatus] = useState('');
  const [ocrPercent, setOcrPercent] = useState(0);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [uploading, setUploading] = useState(false);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraReady(false);
  }, []);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera API is not available in this browser. Try uploading a file instead.');
      return;
    }
    try {
      stopCamera();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraReady(true);
    } catch {
      setCameraError('Unable to access camera. Please allow camera permissions and try again.');
    }
  }, [stopCamera]);

  useEffect(() => {
    startCamera();
    return () => stopCamera();
  }, [startCamera, stopCamera]);

  async function handleCapture() {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas || !cameraReady) return;

    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    setProcessing(true);
    setOcrPercent(5);
    setOcrStatus('Preparing image...');

    try {
      const text = await extractTextFromImage(canvas, (status, percent) => {
        setOcrStatus(status);
        setOcrPercent(percent);
      });

      if (!text) {
        toast.warning('No text found in the image. Please hold steady and try again.');
        return;
      }
      setRecognizedText(text);
      setDialogOpen(true);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Text recognition failed.');
    } finally {
      setProcessing(false);
    }
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(recognizedText);
      toast.success('Copied recognized text to clipboard.');
    } catch {
      toast.warning('Could not copy automatically. Select the text and copy manually.');
    }
  }

  async function handleUpload() {
    const trimmed = recognizedText.trim();
    if (!trimmed) {
      toast.warning('Recognized text cannot be empty.');
      return;
    }
    if (!userId) return;

    setUploading(true);
    try {
      await scanService.uploadScannedText(trimmed, userId);
      incrementLocalStat(userId, 'scanCount');
      setSyllabusLoaded(true, userId);
      setDialogOpen(false);
      toast.success('Scanned text saved successfully!', 'Uploaded');
      navigate('/scan');
    } catch (err) {
      toast.error(getApiErrorMessage(err), 'Upload Failed');
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        eyebrow="Syllabus Scanner"
        title="Camera OCR Scan"
        description="Position your printed syllabus within the frame, capture, and review the extracted text."
        actions={
          <Link to="/scan">
            <Button variant="secondary" size="sm" leftIcon={<ArrowLeft className="h-4 w-4" />}>
              Back
            </Button>
          </Link>
        }
      />

      <Card padding="none" className="overflow-hidden">
        <div className="relative aspect-video w-full bg-slate-950">
          {cameraError ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-white">
              <VideoOff className="h-10 w-10 text-slate-400" />
              <p className="max-w-sm text-sm text-slate-200">{cameraError}</p>
              <div className="flex flex-wrap justify-center gap-2.5">
                <Button size="sm" leftIcon={<RefreshCw className="h-4 w-4" />} onClick={startCamera}>
                  Try Again
                </Button>
                <Link to="/scan/upload">
                  <Button variant="secondary" size="sm" leftIcon={<Upload className="h-4 w-4" />}>
                    Upload File Instead
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                playsInline
                muted
                className="h-full w-full object-cover"
              />
              {/* Framing overlay matching Android activity_camera */}
              <div className="pointer-events-none absolute inset-6 rounded-2xl border-2 border-white/50 sm:inset-10">
                <span className="absolute bottom-3 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/55 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  Position syllabus within the frame
                </span>
              </div>
            </>
          )}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        <div className="space-y-4 border-t border-line p-5 dark:border-line-dark">
          {processing && (
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-semibold text-brand-600 dark:text-brand-400">
                <span className="capitalize">{ocrStatus}</span>
                <span>{ocrPercent}%</span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-surface-muted dark:bg-surface-dark-muted">
                <div
                  className="h-full rounded-full bg-brand-600 transition-all duration-200"
                  style={{ width: `${ocrPercent}%` }}
                />
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-ink-muted dark:text-ink-dark-muted">
              OCR runs privately inside your browser using Tesseract.js.
            </p>
            <Button
              size="lg"
              leftIcon={<Camera className="h-4 w-4" />}
              disabled={!cameraReady || processing}
              loading={processing}
              onClick={handleCapture}
            >
              Capture &amp; Extract Text
            </Button>
          </div>
        </div>
      </Card>

      <Dialog
        open={dialogOpen}
        onClose={() => !uploading && setDialogOpen(false)}
        title="Review Recognized Text"
        description="Edit any OCR mistakes before uploading to your account."
        size="lg"
        footer={
          <>
            <Button
              variant="secondary"
              leftIcon={<Copy className="h-4 w-4" />}
              onClick={handleCopy}
              disabled={uploading}
            >
              Copy
            </Button>
            <Button
              variant="ghost"
              onClick={() => setDialogOpen(false)}
              disabled={uploading}
            >
              Cancel
            </Button>
            <Button onClick={handleUpload} loading={uploading}>
              Upload Scanned Text
            </Button>
          </>
        }
      >
        <Textarea
          rows={12}
          value={recognizedText}
          onChange={(e) => setRecognizedText(e.target.value)}
          className="font-mono text-xs"
        />
      </Dialog>
    </div>
  );
}
