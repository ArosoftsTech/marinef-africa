import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Crop, RotateCcw, X, ZoomIn } from 'lucide-react';

interface ImageCropperProps {
  file: File | null;
  onCancel: () => void;
  onConfirm: (file: File) => void;
}

const OUTPUT_WIDTH = 720;
const OUTPUT_HEIGHT = 960;
const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

interface Size {
  width: number;
  height: number;
}

/**
 * Recadrage portrait 3:4 (format de l'arche des cartes membres).
 * 100 % canvas natif, export WebP compressé, glisser + zoom.
 */
export default function ImageCropper({ file, onCancel, onConfirm }: ImageCropperProps) {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [natural, setNatural] = useState<Size | null>(null);
  const [viewport, setViewport] = useState<Size>({ width: 0, height: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isExporting, setIsExporting] = useState(false);

  const frameRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{ startX: number; startY: number; originX: number; originY: number } | null>(null);

  // Object URL du fichier sélectionné
  useEffect(() => {
    if (!file) {
      setImageUrl(null);
      return undefined;
    }
    const url = URL.createObjectURL(file);
    setImageUrl(url);
    setNatural(null);
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    return () => URL.revokeObjectURL(url);
  }, [file]);

  // Mesure du cadre (responsive)
  useEffect(() => {
    const element = frameRef.current;
    if (!element) return undefined;
    const update = () => {
      const rect = element.getBoundingClientRect();
      setViewport({ width: rect.width, height: rect.height });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => observer.disconnect();
  }, [imageUrl]);

  const geometry = useMemo(() => {
    if (!natural || viewport.width === 0 || viewport.height === 0) return null;
    const baseScale = Math.max(viewport.width / natural.width, viewport.height / natural.height);
    const scale = baseScale * zoom;
    const width = natural.width * scale;
    const height = natural.height * scale;
    const maxX = Math.max(0, (width - viewport.width) / 2);
    const maxY = Math.max(0, (height - viewport.height) / 2);
    const x = Math.min(Math.max(offset.x, -maxX), maxX);
    const y = Math.min(Math.max(offset.y, -maxY), maxY);
    return { scale, width, height, maxX, maxY, x, y };
  }, [natural, offset.x, offset.y, viewport.height, viewport.width, zoom]);

  // Échap pour annuler
  useEffect(() => {
    if (!file) return undefined;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [file, onCancel]);

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (!geometry) return;
      event.currentTarget.setPointerCapture(event.pointerId);
      dragRef.current = {
        startX: event.clientX,
        startY: event.clientY,
        originX: geometry.x,
        originY: geometry.y,
      };
    },
    [geometry],
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag) return;
      setOffset({
        x: drag.originX + (event.clientX - drag.startX),
        y: drag.originY + (event.clientY - drag.startY),
      });
    },
    [],
  );

  const endDrag = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  }, []);

  const handleConfirm = useCallback(async () => {
    if (!imageUrl || !natural || !geometry || isExporting) return;
    setIsExporting(true);
    try {
      const image = new Image();
      image.src = imageUrl;
      await image.decode();

      const canvas = document.createElement('canvas');
      canvas.width = OUTPUT_WIDTH;
      canvas.height = OUTPUT_HEIGHT;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Canvas indisponible');

      const sourceX = (geometry.width / 2 - viewport.width / 2 - geometry.x) / geometry.scale;
      const sourceY = (geometry.height / 2 - viewport.height / 2 - geometry.y) / geometry.scale;
      const sourceWidth = viewport.width / geometry.scale;
      const sourceHeight = viewport.height / geometry.scale;

      context.imageSmoothingQuality = 'high';
      context.drawImage(
        image,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        0,
        0,
        OUTPUT_WIDTH,
        OUTPUT_HEIGHT,
      );

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/webp', 0.9),
      );
      if (!blob) throw new Error('Conversion impossible');

      const baseName = (file?.name ?? 'portrait').replace(/\.[^.]+$/, '');
      onConfirm(new File([blob], `${baseName}.webp`, { type: 'image/webp' }));
    } catch {
      // Dernier recours : le fichier d'origine est téléversé tel quel.
      if (file) onConfirm(file);
    } finally {
      setIsExporting(false);
    }
  }, [file, geometry, imageUrl, isExporting, natural, onConfirm, viewport.height, viewport.width]);

  if (!file) return null;

  return (
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-[#04121E]/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="image-cropper-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-[#C9A84C]/30 bg-[#0B2537] p-5 text-white shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h3 id="image-cropper-title" className="font-heading text-lg font-semibold">
              Recadrer la photo
            </h3>
            <p className="mt-1 text-sm text-gray-300">
              Format portrait de l'arche (3:4). Glissez pour centrer, zoomez si besoin.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Fermer le recadrage"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/15 text-gray-300 transition-colors hover:border-[#C9A84C]/60 hover:text-[#E8D5A3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex justify-center">
          <div
            ref={frameRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            className="relative aspect-[3/4] w-full max-w-[280px] cursor-grab touch-none overflow-hidden rounded-t-[999px] rounded-b-xl border border-[#C9A84C]/30 bg-[#071D2F] active:cursor-grabbing"
          >
            {imageUrl && (
              <img
                src={imageUrl}
                alt="Aperçu du recadrage"
                draggable={false}
                onLoad={(event) =>
                  setNatural({
                    width: event.currentTarget.naturalWidth,
                    height: event.currentTarget.naturalHeight,
                  })
                }
                className={geometry ? '' : 'hidden'}
                style={
                  geometry
                    ? {
                        position: 'absolute',
                        maxWidth: 'none',
                        width: `${geometry.width}px`,
                        height: `${geometry.height}px`,
                        left: `${(viewport.width - geometry.width) / 2 + geometry.x}px`,
                        top: `${(viewport.height - geometry.height) / 2 + geometry.y}px`,
                        userSelect: 'none',
                      }
                    : undefined
                }
              />
            )}
            {!natural && (
              <div className="absolute inset-0 flex items-center justify-center text-xs uppercase tracking-[0.05em] text-[#C9A84C]">
                Chargement…
              </div>
            )}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-[#C9A84C]/40"
            />
          </div>
        </div>

        <div className="mt-4">
          <label
            htmlFor="image-cropper-zoom"
            className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.04em] text-gray-300"
          >
            <ZoomIn className="h-4 w-4 text-[#C9A84C]" aria-hidden="true" />
            Zoom
          </label>
          <input
            id="image-cropper-zoom"
            type="range"
            min={MIN_ZOOM}
            max={MAX_ZOOM}
            step={0.01}
            value={zoom}
            onChange={(event) => setZoom(Number(event.target.value))}
            className="mt-2 h-11 w-full accent-[#C9A84C]"
            aria-valuetext={`Zoom ${Math.round(zoom * 100)} %`}
          />
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setZoom(1);
              setOffset({ x: 0, y: 0 });
            }}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-white/15 px-3 py-2 text-xs font-semibold uppercase tracking-[0.04em] text-gray-300 transition-colors hover:border-[#C9A84C]/60 hover:text-[#E8D5A3] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Réinitialiser
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-[0.04em] text-gray-300 transition-colors hover:border-white/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C]"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={() => void handleConfirm()}
              disabled={!natural || isExporting}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-[#E8D5A3] to-[#C9A84C] px-4 py-2 text-xs font-bold uppercase tracking-[0.04em] text-[#071D2F] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A84C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0B2537] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Crop className="h-4 w-4" aria-hidden="true" />
              {isExporting ? 'Traitement…' : 'Recadrer et utiliser'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
