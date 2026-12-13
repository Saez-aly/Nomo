// Shrinks a photo on the device before it is sent (D-013): phone photos are
// often 3–10 MB; this makes them about 100–300 KB. Also drops the photo's hidden
// details (EXIF: location, camera), because only the drawn pixels are kept.
// [NOMO-CONFIG] Size and quality.
const MAX_SIDE = 1280;
const QUALITY = 0.82;

async function decode(file: Blob): Promise<{ img: CanvasImageSource; w: number; h: number; done: () => void }> {
  if ('createImageBitmap' in window) {
    try {
      // Upright as the camera meant it. ('from-image' is newer than TS 4.9's types.)
      const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' as ImageOrientation });
      return { img: bmp, w: bmp.width, h: bmp.height, done: () => bmp.close() };
    } catch { /* fall back to <img> below */ }
  }
  const url = URL.createObjectURL(file);
  try {
    const el = new Image();
    el.src = url;
    await el.decode();
    return { img: el, w: el.naturalWidth, h: el.naturalHeight, done: () => URL.revokeObjectURL(url) };
  } catch (e) {
    URL.revokeObjectURL(url);
    throw e;
  }
}

/** @throws Error with a message fit to show the user */
export async function shrinkImage(file: Blob): Promise<Blob> {
  let pic;
  try { pic = await decode(file); } catch { throw new Error("That file couldn't be opened as a picture."); }
  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(pic.w, pic.h));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(pic.w * scale));
    canvas.height = Math.max(1, Math.round(pic.h * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error("Couldn't prepare the picture.");
    ctx.fillStyle = '#fff'; // transparent PNGs get a white background in JPEG
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(pic.img, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, 'image/jpeg', QUALITY));
    if (!blob) throw new Error("Couldn't prepare the picture.");
    return blob;
  } finally {
    pic.done();
  }
}
