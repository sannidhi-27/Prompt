import React, { useState, useEffect, useRef } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { 
  QrCode, 
  X, 
  Camera, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles,
  MapPin
} from 'lucide-react';
import { useNavStore } from '../../store/useNavStore';
import { nodes, roomsList } from '../../data/building';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({ isOpen, onClose }) => {
  const { setStartNodeId, setSelectedFloor } = useNavStore();
  const [cameraActive, setCameraActive] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [scannedResult, setScannedResult] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setScannedResult(null);
      setErrorMsg(null);
    }
  }, [isOpen]);

  const startCamera = async () => {
    setErrorMsg(null);
    try {
      const html5QrCode = new Html5Qrcode('qr-reader');
      scannerRef.current = html5QrCode;
      setCameraActive(true);

      await html5QrCode.start(
        { facingMode: 'environment' },
        {
          fps: 10,
          qrbox: { width: 250, height: 250 },
        },
        (decodedText) => {
          handleQrResult(decodedText);
        },
        () => {}
      );
    } catch (err: any) {
      console.warn('QR camera error:', err);
      setErrorMsg('Camera access was blocked or is unavailable. You can use the Quick Test Codes below.');
      setCameraActive(false);
    }
  };

  const stopCamera = async () => {
    if (scannerRef.current && scannerRef.current.isScanning) {
      try {
        await scannerRef.current.stop();
        scannerRef.current.clear();
      } catch (e) {
        console.warn('Error stopping scanner:', e);
      }
    }
    setCameraActive(false);
  };

  const handleQrResult = (rawText: string) => {
    // Format: "campusnav:<nodeId>"
    let nodeId = rawText.trim();
    if (nodeId.startsWith('campusnav:')) {
      nodeId = nodeId.replace('campusnav:', '');
    }

    const matchedNode = nodes[nodeId];
    if (matchedNode) {
      const room = roomsList.find((r) => r.doorNodeId === nodeId);
      setStartNodeId(nodeId, room ? room.number : matchedNode.name);
      setSelectedFloor(matchedNode.floor);
      setScannedResult(`Verified: ${room ? `Room ${room.number}` : matchedNode.name} (Floor ${matchedNode.floor})`);
      stopCamera();
      setTimeout(() => {
        onClose();
      }, 1200);
    } else {
      setErrorMsg(`Unrecognized door node code: "${nodeId}"`);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md animate-in fade-in">
      <div className="blueprint-card rounded-2xl p-6 border border-cyan/40 shadow-2xl max-w-md w-full space-y-4">
        <div className="flex items-center justify-between border-b border-cyan/20 pb-3">
          <div className="flex items-center gap-2">
            <QrCode className="w-5 h-5 text-cyan animate-pulse" />
            <h2 className="font-heading font-bold text-slate-100 text-base">
              Scan Door QR Code
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-cyan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs text-slate-400 font-mono">
          Scan the QR placard placed outside any classroom door or exit to set your current location.
        </p>

        {/* Video stream container */}
        <div className="relative aspect-square w-full rounded-xl bg-navy-950 border border-slate-800 overflow-hidden flex flex-col items-center justify-center">
          <div id="qr-reader" className="w-full h-full" />

          {!cameraActive && !scannedResult && (
            <div className="text-center p-6 space-y-3">
              <Camera className="w-10 h-10 text-cyan/70 mx-auto" />
              <button
                onClick={startCamera}
                className="px-4 py-2 rounded-xl bg-cyan text-navy-950 font-bold text-xs shadow-lg shadow-cyan/25 hover:bg-cyan-300 transition-colors"
              >
                Launch Device Camera
              </button>
            </div>
          )}

          {scannedResult && (
            <div className="absolute inset-0 bg-navy-950/95 flex flex-col items-center justify-center p-4 text-center space-y-2 animate-in zoom-in-95">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 animate-bounce" />
              <div className="text-sm font-heading font-bold text-slate-100">
                Location Calibrated!
              </div>
              <div className="text-xs font-mono text-emerald-300">
                {scannedResult}
              </div>
            </div>
          )}
        </div>

        {errorMsg && (
          <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/30 text-xs font-mono text-amber-300 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Quick Testing Codes (Instant simulator for non-camera testers) */}
        <div className="pt-2 border-t border-cyan/15 space-y-2">
          <div className="text-[11px] font-mono text-slate-400 flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-cyan" />
            <span>OR TEST WITH SIMULATED DOOR QR:</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5 text-xs font-mono">
            {[
              { label: 'Room 001', code: 'campusnav:door_room_001_f0_0' },
              { label: 'Room 101', code: 'campusnav:door_room_101_f1_2_col' },
              { label: 'Room 201', code: 'campusnav:door_room_201_f2_2_col' },
              { label: 'Room 224', code: 'campusnav:door_room_224_f2_3_col' },
              { label: 'Room 301', code: 'campusnav:door_room_301_f3_3_col' },
              { label: 'Seminar 6', code: 'campusnav:door_room_seminar-hall_f6_0_col' },
            ].map((testItem) => (
              <button
                key={testItem.code}
                onClick={() => handleQrResult(testItem.code)}
                className="py-1 px-2 rounded bg-navy-800 hover:bg-cyan/20 text-slate-300 hover:text-cyan border border-slate-700 text-[10px]"
              >
                {testItem.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
