import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, Camera, CheckCircle2, Loader2, QrCode, ScanLine } from 'lucide-react';
import { Button } from './Button';

interface QrScannerMockProps {
  expectedCode: string;
  isVerified: boolean;
  onVerify: () => void;
  label?: string;
}

export const QrScannerMock: React.FC<QrScannerMockProps> = ({
  expectedCode,
  isVerified,
  onVerify,
  label = 'QR Handover Verification (Simulated Demo)',
}) => {
  const [cameraGranted, setCameraGranted] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [error, setError] = useState('');

  const handleSimulatedScan = () => {
    setError('');
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setVerifying(true);
      setTimeout(() => {
        setVerifying(false);
        onVerify();
      }, 650);
    }, 1050);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualCode.trim()) {
      setError('Please enter a QR token to verify.');
      return;
    }
    setError('');
    setVerifying(true);
    setTimeout(() => {
      setVerifying(false);
      if (manualCode.trim().toUpperCase() === expectedCode.toUpperCase()) {
        onVerify();
      } else {
        setError(`Invalid QR token. Expected demo token: ${expectedCode}`);
      }
    }, 450);
  };

  if (isVerified) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center justify-center rounded-2xl border border-emerald/35 bg-mint/45 p-6 text-center dark:bg-emerald/15"
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald text-white">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h4 className="mt-3 font-heading text-base font-semibold text-forest dark:text-mint">
          Pickup Verified (Simulated Demo)
        </h4>
        <p className="mt-1 text-xs text-muted-foreground">
          Token <code className="font-mono font-semibold text-foreground">{expectedCode}</code>{' '}
          matched &amp; logged in local demo state.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5 shadow-subtle">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <QrCode className="h-5 w-5 text-forest dark:text-emerald-400" />
          <h4 className="font-heading text-sm font-semibold">{label}</h4>
        </div>
        <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
          Demo Token: {expectedCode}
        </span>
      </div>

      {/* Scanner Frame */}
      <div className="relative mt-4 flex h-48 flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-emerald/45 bg-forest-950/95 px-4 text-center text-ivory">
        {!cameraGranted ? (
          <div className="space-y-3">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-forest-800 text-mint">
              <Camera className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-semibold text-ivory">Camera Permission Required (Demo)</p>
              <p className="mt-0.5 text-[11px] text-mint/70">
                Enable simulated viewfinder to scan kitchen handover QR
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="emerald"
              onClick={() => setCameraGranted(true)}
            >
              Allow Camera Preview
            </Button>
          </div>
        ) : verifying ? (
          <div className="space-y-2">
            <Loader2 className="mx-auto h-9 w-9 animate-spin text-emerald" />
            <p className="text-xs font-medium text-mint">Verifying QR token...</p>
          </div>
        ) : (
          <>
            <ScanLine className="h-12 w-12 text-mint/75" />
            <p className="mt-2 text-xs text-mint/85">
              {scanning ? 'Aligning QR code in frame...' : 'Simulated camera viewfinder active'}
            </p>
            {scanning && (
              <motion.div
                initial={{ y: -72 }}
                animate={{ y: 72 }}
                transition={{ repeat: Infinity, repeatType: 'reverse', duration: 0.7 }}
                className="absolute left-6 right-6 h-0.5 bg-emerald shadow-[0_0_12px_#15966A]"
              />
            )}
          </>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <Button
          onClick={() => {
            if (!cameraGranted) setCameraGranted(true);
            handleSimulatedScan();
          }}
          loading={scanning || verifying}
          variant="emerald"
          className="w-full"
        >
          {scanning
            ? 'Scanning QR Code...'
            : verifying
            ? 'Verifying Token...'
            : 'Simulate QR Scan & Verify'}
        </Button>

        <form onSubmit={handleManualSubmit} className="flex gap-2">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => {
              setManualCode(e.target.value);
              setError('');
            }}
            placeholder={`Or enter ${expectedCode}`}
            className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald"
          />
          <Button type="submit" variant="outline" size="sm" disabled={verifying}>
            Verify Code
          </Button>
        </form>

        {error && (
          <div className="flex items-center gap-2 rounded-lg border border-coral/35 bg-coral-soft px-3 py-2 text-xs text-coral-dark">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <p className="text-[11px] text-muted-foreground">
          Note: Frontend-only simulated QR verification for prototype demonstration.
        </p>
      </div>
    </div>
  );
};
