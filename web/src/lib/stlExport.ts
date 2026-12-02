import * as THREE from "three";
import { STLExporter } from "three/examples/jsm/exporters/STLExporter.js";

export function exportObjectToBinarySTL(object3D: THREE.Object3D): ArrayBuffer {
  const exporter = new STLExporter();
  const clone = object3D.clone(true);
  clone.position.set(0, 0, 0);
  clone.updateMatrixWorld(true);
  const view = exporter.parse(clone, { binary: true }) as DataView;
  const copy = new Uint8Array(view.byteLength);
  copy.set(new Uint8Array(view.buffer, view.byteOffset, view.byteLength));
  return copy.buffer;
}

export function triggerBinaryDownload(buffer: ArrayBuffer, filename: string): void {
  const blob = new Blob([buffer], { type: "application/octet-stream" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".stl") ? filename : `${filename}.stl`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
