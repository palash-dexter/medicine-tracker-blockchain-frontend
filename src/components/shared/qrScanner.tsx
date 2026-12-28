import { Html5Qrcode } from "html5-qrcode";
import { useEffect, useId, useRef, useState } from "react";

/**
 * Camera QR scanner. Mount it to start the camera, unmount it to stop.
 * Calls onScan with the raw text of the first code it reads.
 */
export default function QrScanner({
  onScan,
}: {
  onScan: (text: string) => void;
}) {
  const regionId = `qr-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const onScanRef = useRef(onScan);
  const hasScanned = useRef(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    onScanRef.current = onScan;
  });

  useEffect(() => {
    const scanner = new Html5Qrcode(regionId);
    const starting = scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (text) => {
          if (hasScanned.current) return;
          hasScanned.current = true;
          void scanner
            .stop()
            .catch(() => undefined)
            .then(() => onScanRef.current(text));
        },
        undefined,
      )
      .catch(() =>
        setError(
          "Could not open the camera. Allow camera access, or type the serial number instead.",
        ),
      );

    return () => {
      void starting
        .then(() => (scanner.isScanning ? scanner.stop() : undefined))
        .then(() => scanner.clear())
        .catch(() => {});
    };
  }, [regionId]);

  return (
    <div className="space-y-2">
      <div id={regionId} className="overflow-hidden rounded-lg bg-black" />
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
