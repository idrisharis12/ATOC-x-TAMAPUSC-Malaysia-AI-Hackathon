/** Capture a three.js WebGL canvas into a downloadable .webm video. */

export interface ManualVideoRecorder {
  start: () => boolean;
  stop: () => void;
  isRecording: () => boolean;
  isSupported: () => boolean;
}

export function createManualVideoRecorder(
  getCanvas: () => HTMLCanvasElement | null,
  onSaved: (filename: string) => void,
  onError: (message: string) => void,
  videoBaseName: string
): ManualVideoRecorder {
  let mediaRecorder: MediaRecorder | null = null;
  let chunks: Blob[] = [];
  let active = false;

  const pickMimeType = (): string | null => {
    if (typeof MediaRecorder === "undefined") return null;
    for (const type of [
      "video/webm;codecs=vp9",
      "video/webm;codecs=vp8",
      "video/webm",
    ]) {
      if (MediaRecorder.isTypeSupported(type)) return type;
    }
    return null;
  };

  return {
    isSupported: () => pickMimeType() !== null,
    isRecording: () => active,
    start: () => {
      const canvas = getCanvas();
      const mimeType = pickMimeType();
      if (!canvas || !mimeType) {
        onError("unsupported");
        return false;
      }
      if (active) return true;

      const stream = canvas.captureStream(30);
      mediaRecorder = new MediaRecorder(stream, { mimeType, videoBitsPerSecond: 4_000_000 });
      chunks = [];
      mediaRecorder.ondataavailable = (e: BlobEvent) => {
        if (e.data && e.data.size > 0) chunks.push(e.data);
      };
      mediaRecorder.onstop = () => {
        active = false;
        const blob = new Blob(chunks, { type: "video/webm" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${videoBaseName}-manual-3d.webm`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        onSaved(a.download);
      };
      mediaRecorder.start(250);
      active = true;
      return true;
    },
    stop: () => {
      if (mediaRecorder && active) {
        mediaRecorder.stop();
      }
    },
  };
}
