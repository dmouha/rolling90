export function download(name: string, data: BlobPart, type: string) {
  const url = URL.createObjectURL(new Blob([data], { type })), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
/** The share menu on a phone when the browser allows it (HTTPS only), a download otherwise. */
export async function shareOrDownload(name: string, blob: Blob) {
  const file = new File([blob], name, { type: blob.type });
  if (window.matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return }
    catch (e) { if ((e as Error).name === 'AbortError') return }
  }
  download(name, blob, blob.type);
}
