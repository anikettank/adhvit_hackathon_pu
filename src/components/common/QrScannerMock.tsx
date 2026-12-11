import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CheckCircle2, QrCode, ScanLine } from 'lucide-react';
import { Button } from './Button';

interface QrScannerMockProps {
  expectedCode: string;
  isVerified: boolean;
  onVerify: () => void;
}

export const QrScannerMock: React.FC<QrScannerMockProps> = ({
  expectedCode,
  isVerified,
  onVerify,
}) => {
  const [scanning, setScanning] = useState(false);
  const [manualCode, setManualCode] = useState('');
  const [error, setError] = useState('');

  const handleSimulatedScan = () => {
    setError('');
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      onVerify();
    }, 1100);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (manualCode.trim().toUpperCase() === expectedCode.toUpperCase()) {
      setError('');
      onVerify();
    } else {
      setError(`Code mismatch. Demo code for this pickup is ${expectedCode}`);
    }
  };

  if (isVerified) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-emerald/30 bg-mint/40 p-6 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald text-white">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <h4 className="mt-3 font-heading text-base font-semibold text-forest">
          QR Pickup Verified (Simulated)
        </h4>
        <p className="mt-1 text-xs text-muted-foreground">
          Token <code className="font-mono font-semibold text-foreground">{expectedCode}</code>{' '}
          matched &amp; logged.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <QrCode className="h-5 w-5 text-forest dark:text-emerald-400" />
          <h4 className="font-heading text-sm font-semibold">QR Handover Verification (Demo)</h4>
        </div>
        <span className="rounded-md bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
          {expectedCode}
        </span>
      </div>

      <div className="relative mt-4 flex h-44 flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-emerald/40 bg-forest-950/95 text-ivory">
        <ScanLine className="h-12 w-12 text-mint/70" />
        <p className="mt-2 text-xs text-mint/80">
          {scanning ? 'Verifying handover QR token...' : 'Camera viewfinder simulation'}
        </p>
        {scanning && (
          <motion.div
            initial={{ y: -70 }}
            animate={{ y: 70 }}
            transition={{ repeat: Infinity, repeatType: 'reverse', duration: 0.7 }}
            className="absolute left-6 right-6 h-0.5 bg-emerald shadow-[0_0_12px_#15966A]"
          />
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <Button onClick={handleSimulatedScan} loading={scanning} variant="emerald" className="w-full">
          {scanning ? 'Scanning QR Code...' : 'Simulate QR Scan & Verify'}
        </Button>

        <form onSubmit={handleManualSubmit} className="flex gap-2">
          <input
            type="text"
            value={manualCode}
            onChange={(e) => setManualCode(e.target.value)}
            placeholder={`Or enter ${expectedCode}`}
            className="flex-1 rounded-lg border border-input bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-emerald"
          />
          <Button type="submit" variant="outline" size="sm">
            Verify Code
          </Button>
        </form>
        {error && <p className="text-xs text-coral-dark">{error}</p>}
      </div>
    </div>
  );
};
