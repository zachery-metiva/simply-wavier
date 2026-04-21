import { useRef } from "react";
import { useSignaturePad, type SignaturePadHandle } from "../../hooks/useSignaturePad";

interface Props {
  label: string;
  error?: string;
  onSign: (dataUrl: string) => void;
}

export default function SignatureCanvas({ label, error, onSign }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pad = useSignaturePad(canvasRef);

  function handleClear() {
    pad.clear();
    onSign("");
  }

  function handleEnd() {
    if (!pad.isEmpty()) {
      onSign(pad.toDataURL());
    }
  }

  return (
    <div className="field">
      <label>{label}</label>
      <div className={`signature-wrapper${error ? " error" : ""}`} style={error ? { borderColor: "var(--color-error)" } : {}}>
        <canvas
          ref={canvasRef}
          onMouseUp={handleEnd}
          onTouchEnd={handleEnd}
          aria-label={label}
        />
        <button type="button" className="signature-clear" onClick={handleClear}>
          Clear
        </button>
      </div>
      {error && <div className="field-error">{error}</div>}
      <div className="signature-hint">Sign above using your finger or mouse</div>
    </div>
  );
}

export type { SignaturePadHandle };
