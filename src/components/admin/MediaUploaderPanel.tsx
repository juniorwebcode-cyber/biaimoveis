import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  Star,
  Trash2,
  Upload,
  Video,
} from 'lucide-react';
import type { MediaItem } from '../../types';
import { formatBytes } from '../../utils/imageCompression';
import { uploadMediaFile } from '../../utils/uploadMedia';
import type { WatermarkPosition } from '../../utils/watermark';
import { getSafeHref } from '../../utils/formatters';

interface UploadTask {
  id: string;
  name: string;
  progress: number;
  status: 'uploading' | 'done' | 'error';
  summary?: string;
  error?: string;
}

export function MultiMediaUploader({
  label,
  folder,
  items,
  onChange,
  adminToken,
  blobConfigured,
  accept = 'image/*',
  isVideo = false,
  maxDimension = 1920,
  watermarkDefault,
  brandName,
  logoUrl,
}: {
  label: string;
  folder: 'imoveis' | 'empreendimentos' | 'plantas' | 'videos' | 'blog';
  items: MediaItem[];
  onChange: (next: MediaItem[]) => void;
  adminToken: string;
  blobConfigured: boolean;
  accept?: string;
  isVideo?: boolean;
  maxDimension?: number;
  watermarkDefault?: boolean;
  brandName?: string;
  logoUrl?: string;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [tasks, setTasks] = useState<UploadTask[]>([]);
  const [applyWatermark, setApplyWatermark] = useState<boolean>(
    watermarkDefault ?? (!isVideo && (folder === 'imoveis' || folder === 'empreendimentos'))
  );
  const [watermarkPosition, setWatermarkPosition] = useState<WatermarkPosition>('corner');

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const files = Array.from(fileList);
    const updatedItems = [...items];

    for (const file of files) {
      const taskId = `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setTasks((prev) => [
        ...prev,
        { id: taskId, name: file.name, progress: 0, status: 'uploading' },
      ]);

      try {
        const result = await uploadMediaFile({
          file,
          folder,
          adminToken,
          blobConfigured,
          compression: isVideo ? undefined : { maxDimension, quality: 0.85 },
          watermark:
            !isVideo && applyWatermark
              ? {
                  enabled: true,
                  position: watermarkPosition,
                  brandName,
                  logoUrl,
                }
              : undefined,
          onProgress: (info) => {
            setTasks((prev) =>
              prev.map((t) => (t.id === taskId ? { ...t, progress: info.percentage } : t))
            );
          },
        });

        const baseSizeSummary =
          result.savingsPercent > 0
            ? `${formatBytes(result.originalSize)} → ${formatBytes(result.uploadedSize)} (-${result.savingsPercent}%)`
            : formatBytes(result.uploadedSize);
        const summary = result.watermarked
          ? `${baseSizeSummary} · Logo aplicada`
          : baseSizeSummary;

        setTasks((prev) =>
          prev.map((t) =>
            t.id === taskId ? { ...t, progress: 100, status: 'done', summary } : t
          )
        );

        updatedItems.push({
          url: result.url,
          alt: file.name.replace(/\.[^.]+$/, ''),
          isCover: updatedItems.length === 0,
          order: updatedItems.length,
        });
        onChange([...updatedItems]);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Falha no envio.';
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? { ...t, status: 'error', error: msg } : t))
        );
      }
    }

    if (inputRef.current) inputRef.current.value = '';
  };

  const setCover = (index: number) => {
    onChange(
      items.map((item, idx) => ({
        ...item,
        isCover: idx === index,
      }))
    );
  };

  const moveItem = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    onChange(copy.map((item, idx) => ({ ...item, order: idx })));
  };

  const removeItem = (index: number) => {
    const remaining = items.filter((_, idx) => idx !== index);
    if (remaining.length > 0 && !remaining.some((i) => i.isCover)) {
      remaining[0] = { ...remaining[0], isCover: true };
    }
    onChange(remaining.map((item, idx) => ({ ...item, order: idx })));
  };

  const updateAlt = (index: number, alt: string) => {
    onChange(items.map((item, idx) => (idx === index ? { ...item, alt } : item)));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="text-xs uppercase tracking-[0.16em] text-[#5E6066] font-medium">
          {label}
        </label>
        <input
          ref={inputRef}
          type="file"
          multiple
          accept={accept}
          onChange={(e) => void handleFiles(e.target.files)}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="min-h-[42px] px-5 py-2 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.14em] inline-flex items-center gap-2 hover:bg-[#9A7B4F] transition-colors cursor-pointer"
        >
          {isVideo ? <Video className="w-4 h-4" /> : <ImagePlus className="w-4 h-4" />}
          <span>{isVideo ? 'Enviar vídeos' : 'Enviar arquivos'}</span>
        </button>
      </div>

      {!isVideo && (
        <div className="rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <label className="inline-flex items-center gap-2.5 text-xs font-medium text-[#141517] cursor-pointer">
              <input
                type="checkbox"
                checked={applyWatermark}
                onChange={(e) => setApplyWatermark(e.target.checked)}
                className="w-4 h-4 accent-[#9A7B4F] cursor-pointer"
              />
              <span>Aplicar marca d&apos;água com a logo automaticamente</span>
            </label>
            <p className="text-[11px] text-[#5E6066] pl-6.5">
              {applyWatermark
                ? 'A logo transparente da marca é gravada automaticamente em alta definição junto à compressão WebP.'
                : 'Compressão automática WebP em alta definição sem marca d\u2019água.'}
            </p>
          </div>

          {applyWatermark && (
            <select
              aria-label="Posição da marca d'água"
              value={watermarkPosition}
              onChange={(e) => setWatermarkPosition(e.target.value as WatermarkPosition)}
              className="h-9 px-3.5 rounded-full bg-white border border-[#E5E2DA] text-xs text-[#141517] outline-none focus:border-[#9A7B4F]"
            >
              <option value="corner">Canto inferior direito (Padrão)</option>
              <option value="both">Canto + selo central sutil</option>
              <option value="center">Centro translúcido</option>
            </select>
          )}
        </div>
      )}

      {/* Active / Recent Upload Progress Tasks */}
      {tasks.length > 0 && (
        <div className="space-y-2">
          {tasks.slice(-4).map((task) => (
            <div
              key={task.id}
              className="border border-[#E5E2DA] bg-[#F9F8F6] p-3 text-xs space-y-1.5"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="truncate font-medium text-[#141517]">{task.name}</span>
                <span className="tabular-nums text-[#5E6066] shrink-0">
                  {task.status === 'error'
                    ? 'Erro'
                    : task.status === 'done'
                    ? task.summary || 'Concluído'
                    : `${task.progress}%`}
                </span>
              </div>
              {task.status === 'uploading' && (
                <div className="w-full h-1.5 bg-[#E5E2DA] overflow-hidden">
                  <div
                    className="h-full bg-[#9A7B4F] transition-all duration-200"
                    style={{ width: `${task.progress}%` }}
                  />
                </div>
              )}
              {task.error && <p className="text-red-700">{task.error}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Uploaded Items Grid */}
      {items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, idx) => (
            <div key={`${item.url}-${idx}`} className="rounded-2xl border border-[#E5E2DA] bg-white p-3 space-y-2.5">
              <div className="relative aspect-[4/3] rounded-xl bg-[#141517] overflow-hidden">
                {isVideo ? (
                  <video
                    src={getSafeHref(item.url)}
                    controls
                    preload="metadata"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={getSafeHref(item.url)}
                    alt={item.alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                )}
                {!isVideo && item.isCover && (
                  <span className="absolute top-2 left-2 rounded-full bg-[#141517]/90 text-[#C5A572] text-[10px] uppercase tracking-[0.16em] px-2.5 py-1">
                    Capa
                  </span>
                )}
              </div>

              <input
                type="text"
                value={item.alt}
                maxLength={240}
                onChange={(e) => updateAlt(idx, e.target.value)}
                placeholder={isVideo ? 'Título do vídeo' : 'Texto alternativo (SEO)'}
                className="w-full h-9 px-3 rounded-xl bg-[#F8F7F4] border border-[#E5E2DA] text-xs text-[#141517]"
              />

              <div className="flex items-center justify-between gap-1 pt-1">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="Mover para trás"
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="w-8 h-8 rounded-full border border-[#E5E2DA] flex items-center justify-center disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Mover para frente"
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="w-8 h-8 rounded-full border border-[#E5E2DA] flex items-center justify-center disabled:opacity-35 cursor-pointer"
                  >
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  {!isVideo && (
                    <button
                      type="button"
                      onClick={() => setCover(idx)}
                      className={`h-8 px-3 rounded-full border text-[11px] inline-flex items-center gap-1 cursor-pointer ${
                        item.isCover
                          ? 'border-[#9A7B4F] bg-[#9A7B4F]/10 text-[#9A7B4F]'
                          : 'border-[#E5E2DA] text-[#5E6066] hover:text-[#141517]'
                      }`}
                    >
                      <Star className="w-3 h-3" />
                      <span>Capa</span>
                    </button>
                  )}
                  <button
                    type="button"
                    aria-label="Remover item"
                    onClick={() => removeItem(idx)}
                    className="w-8 h-8 rounded-full border border-[#E5E2DA] text-red-700 hover:bg-red-50 flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function SingleMediaUploader({
  label,
  folder,
  value,
  onChange,
  adminToken,
  blobConfigured,
  accept = 'image/*',
  isVideo = false,
  maxDimension = 1920,
}: {
  label: string;
  folder: 'imoveis' | 'empreendimentos' | 'videos' | 'config';
  value: string;
  onChange: (url: string) => void;
  adminToken: string;
  blobConfigured: boolean;
  accept?: string;
  isVideo?: boolean;
  maxDimension?: number;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [infoText, setInfoText] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setInfoText(null);
    setProgress(0);

    try {
      const result = await uploadMediaFile({
        file,
        folder,
        adminToken,
        blobConfigured,
        compression: isVideo ? undefined : { maxDimension, quality: 0.86 },
        onProgress: (p) => setProgress(p.percentage),
      });
      onChange(result.url);
      setInfoText(
        result.savingsPercent > 0
          ? `Comprimido: ${formatBytes(result.originalSize)} → ${formatBytes(result.uploadedSize)} (-${result.savingsPercent}%)`
          : `Enviado: ${formatBytes(result.uploadedSize)}`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao enviar arquivo.');
    } finally {
      setProgress(null);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2.5">
      <label className="block text-xs uppercase tracking-[0.16em] text-[#5E6066] font-medium">
        {label}
      </label>

      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="URL do arquivo ou envie pelo botão ao lado"
          className="flex-1 h-11 px-3.5 rounded-2xl bg-[#F8F7F4] border border-[#E5E2DA] text-sm text-[#141517]"
        />
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={(e) => void handleFile(e.target.files?.[0])}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="min-h-[44px] px-5 rounded-full bg-[#141517] text-white text-xs uppercase tracking-[0.14em] inline-flex items-center justify-center gap-2 hover:bg-[#9A7B4F] transition-colors cursor-pointer shrink-0"
        >
          <Upload className="w-4 h-4" />
          <span>{isVideo ? 'Enviar vídeo' : 'Enviar imagem'}</span>
        </button>
        {value && (
          <button
            type="button"
            onClick={() => onChange('')}
            className="min-h-[44px] px-4 rounded-full border border-[#E5E2DA] text-xs text-red-700 hover:bg-red-50 cursor-pointer shrink-0"
          >
            Remover
          </button>
        )}
      </div>

      {progress !== null && (
        <div className="space-y-1">
          <div className="flex justify-between text-xs text-[#5E6066] tabular-nums">
            <span>Enviando...</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full h-1.5 bg-[#E5E2DA] overflow-hidden">
            <div className="h-full bg-[#9A7B4F]" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      {infoText && <p className="text-xs text-[#9A7B4F]">{infoText}</p>}
      {error && <p className="text-xs text-red-700">{error}</p>}

      {value && !isVideo && (
        <div className="w-44 aspect-[16/10] border border-[#E5E2DA] bg-[#141517] overflow-hidden">
          <img
            src={getSafeHref(value)}
            alt={label}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {value && isVideo && (
        <video
          src={getSafeHref(value)}
          controls
          preload="metadata"
          className="w-full max-w-md aspect-video bg-black border border-[#E5E2DA]"
        />
      )}
    </div>
  );
}
