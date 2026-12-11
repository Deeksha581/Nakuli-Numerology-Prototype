import { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Film,
  Image as ImageIcon,
  Play,
  Plus,
  Upload,
  X,
} from 'lucide-react';
import { api } from '../api/client';
import type { GalleryMediaItem, VideoMediaItem } from '../types';

type MediaCategory = 'All' | 'Events' | 'Consultations' | 'Testimonials';

function toEmbedUrl(rawUrl: string): { url: string; sourceType: 'youtube' | 'vimeo' | 'mp4' } {
  const trimmed = rawUrl.trim();
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([A-Za-z0-9_-]{6,})/
  );
  if (ytMatch) {
    return {
      url: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1`,
      sourceType: 'youtube',
    };
  }
  const vimeoMatch = trimmed.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) {
    return {
      url: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`,
      sourceType: 'vimeo',
    };
  }
  return { url: trimmed, sourceType: 'mp4' };
}

function generateVideoThumbnail(file: File): Promise<string> {
  return new Promise((resolve) => {
    const video = document.createElement('video');
    const objectUrl = URL.createObjectURL(file);
    video.src = objectUrl;
    video.muted = true;
    video.playsInline = true;

    const cleanupAndFallback = () => {
      URL.revokeObjectURL(objectUrl);
      resolve('/media/gallery-consultation.svg');
    };

    video.addEventListener('loadeddata', () => {
      video.currentTime = Math.min(1, video.duration / 3 || 0.2);
    });

    video.addEventListener('seeked', () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = 640;
        canvas.height = 360;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
          URL.revokeObjectURL(objectUrl);
          resolve(dataUrl);
          return;
        }
      } catch {
        // Fallback below
      }
      cleanupAndFallback();
    });

    video.addEventListener('error', cleanupAndFallback);
    setTimeout(cleanupAndFallback, 3000);
  });
}

export function MediaPage() {
  const [videos, setVideos] = useState<VideoMediaItem[]>([]);
  const [gallery, setGallery] = useState<GalleryMediaItem[]>([]);
  const [filter, setFilter] = useState<MediaCategory>('All');
  const [activeVideo, setActiveVideo] = useState<VideoMediaItem | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // Add video form (YouTube/Vimeo or Native MP4 Upload)
  const [newTitle, setNewTitle] = useState('');
  const [newLink, setNewLink] = useState('');
  const [newCat, setNewCat] = useState<'Events' | 'Consultations' | 'Testimonials'>('Consultations');

  useEffect(() => {
    api
      .getMedia()
      .then((d) => {
        setVideos(d.videos);
        setGallery(d.gallery);
      })
      .catch(() => {});
  }, []);

  const filteredGallery = gallery.filter((g) => filter === 'All' || g.category === filter);
  const filteredVideos = videos.filter((v) => filter === 'All' || v.category === filter);

  const handleAddExternalVideo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newLink.trim()) return;
    const parsed = toEmbedUrl(newLink);
    const created: VideoMediaItem = {
      id: `custom-${Date.now()}`,
      title: newTitle.trim(),
      category: newCat,
      duration: 'Stream',
      sourceType: parsed.sourceType,
      videoUrl: parsed.url,
      thumbnailUrl: '/media/gallery-workshop.svg',
      description: 'Added via Media Manager (YouTube / Vimeo / Direct Stream).',
    };
    setVideos((prev) => [created, ...prev]);
    setNewTitle('');
    setNewLink('');
  };

  const handleMp4Upload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    const thumb = await generateVideoThumbnail(file);
    const created: VideoMediaItem = {
      id: `mp4-${Date.now()}`,
      title: file.name.replace(/\.[^.]+$/, ''),
      category: newCat,
      duration: 'MP4 Upload',
      sourceType: 'mp4',
      videoUrl: objectUrl,
      thumbnailUrl: thumb,
      description: `Native MP4 upload (${(file.size / (1024 * 1024)).toFixed(2)} MB) with auto-generated thumbnail.`,
    };
    setVideos((prev) => [created, ...prev]);
    setActiveVideo(created);
    e.target.value = '';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#E6C76B]">
            Media &amp; Interactive Showcase
          </span>
          <h1 className="font-display mt-2 text-4xl font-bold text-white sm:text-5xl">
            Video Streaming &amp; Visual Gallery
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300 sm:text-base">
            Watch webinars and client testimonials via embedded YouTube/Vimeo streams or test
            native MP4 uploads with automatic thumbnail generation.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {(['All', 'Events', 'Consultations', 'Testimonials'] as MediaCategory[]).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFilter(cat)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                filter === cat
                  ? 'bg-[#0F172A] text-[#E6C76B]'
                  : 'border border-slate-300 bg-white text-slate-700 hover:border-[#C59B27]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Video Streaming Section */}
      <section className="mt-12">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8F6B12]">
          <Film className="h-4 w-4" />
          <span>Video Streaming &amp; Embedded Player</span>
        </div>

        {/* Interactive Uploader / Embed Adder */}
        <div className="mt-4 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 lg:grid-cols-12">
          <form onSubmit={handleAddExternalVideo} className="grid gap-3 sm:grid-cols-4 lg:col-span-8">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Video title..."
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#C59B27] focus:outline-none"
            />
            <input
              type="url"
              value={newLink}
              onChange={(e) => setNewLink(e.target.value)}
              placeholder="YouTube or Vimeo URL..."
              className="rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-[#C59B27] focus:outline-none sm:col-span-2"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#0F172A] px-3 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Stream
            </button>
          </form>

          <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
            <select
              value={newCat}
              onChange={(e) =>
                setNewCat(e.target.value as 'Events' | 'Consultations' | 'Testimonials')
              }
              aria-label="Upload category"
              className="rounded-xl border border-slate-300 px-2.5 py-2 text-xs"
            >
              <option value="Consultations">Consultations</option>
              <option value="Events">Events</option>
              <option value="Testimonials">Testimonials</option>
            </select>

            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl bg-[#C59B27] px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-[#B2891E]">
              <Upload className="h-3.5 w-3.5" />
              <span>Upload MP4</span>
              <input
                type="file"
                accept="video/mp4,video/webm"
                onChange={handleMp4Upload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredVideos.map((vid) => (
            <div
              key={vid.id}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xs transition hover:border-[#C59B27]"
            >
              <button
                type="button"
                onClick={() => setActiveVideo(vid)}
                className="relative block aspect-video w-full overflow-hidden bg-slate-950 text-left"
              >
                <img
                  src={vid.thumbnailUrl}
                  alt={vid.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-slate-950/35 transition group-hover:bg-slate-950/50">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#C59B27] text-slate-950 shadow-xl">
                    <Play className="ml-0.5 h-6 w-6 fill-current" />
                  </span>
                </div>
                <span className="absolute bottom-3 right-3 rounded-md bg-slate-950/80 px-2 py-0.5 text-[11px] font-semibold text-white">
                  {vid.duration}
                </span>
              </button>
              <div className="p-5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#8F6B12]">
                  {vid.category} • {vid.sourceType.toUpperCase()}
                </span>
                <h2 className="font-display mt-1 text-xl font-bold text-slate-950">{vid.title}</h2>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{vid.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Photo Gallery Section */}
      <section className="mt-16">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#8F6B12]">
          <ImageIcon className="h-4 w-4" />
          <span>Gallery &amp; Visual Showcase</span>
        </div>

        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredGallery.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="group overflow-hidden rounded-3xl border border-slate-200 bg-white text-left shadow-xs transition hover:border-[#C59B27] hover:shadow-md"
            >
              <div className="aspect-[16/10] overflow-hidden bg-slate-900">
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="p-5">
                <span className="rounded-full bg-[#FAF8F5] px-2.5 py-0.5 text-[11px] font-semibold text-[#8F6B12]">
                  {item.category}
                </span>
                <h3 className="font-display mt-2 text-xl font-bold text-slate-950">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-slate-600">{item.caption}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Video Lightbox Modal */}
      {activeVideo && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-4xl overflow-hidden rounded-3xl border border-[#C59B27]/40 bg-[#0F172A] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <div className="font-display text-lg font-bold">{activeVideo.title}</div>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close Video Player"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              {activeVideo.sourceType === 'mp4' ? (
                <video
                  src={activeVideo.videoUrl}
                  poster={activeVideo.thumbnailUrl}
                  controls
                  autoPlay
                  className="h-full w-full"
                >
                  Your browser does not support HTML5 MP4 video playback.
                </video>
              ) : (
                <iframe
                  src={activeVideo.videoUrl}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full"
                />
              )}
            </div>
            <div className="px-5 py-3 text-xs text-slate-300">{activeVideo.description}</div>
          </div>
        </div>
      )}

      {/* Image Lightbox Modal */}
      {lightboxIndex !== null && filteredGallery[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4 backdrop-blur-xs"
        >
          <div className="relative w-full max-w-4xl overflow-hidden rounded-3xl border border-[#C59B27]/40 bg-[#0F172A] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-3.5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#E6C76B]">
                  {filteredGallery[lightboxIndex].category}
                </span>
                <div className="font-display text-lg font-bold">
                  {filteredGallery[lightboxIndex].title}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close Gallery Lightbox"
                className="rounded-lg p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="relative flex items-center justify-center bg-black p-4">
              <img
                src={filteredGallery[lightboxIndex].imageUrl}
                alt={filteredGallery[lightboxIndex].title}
                className="max-h-[70vh] w-auto rounded-xl object-contain"
              />
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) =>
                    prev === null
                      ? 0
                      : (prev - 1 + filteredGallery.length) % filteredGallery.length
                  )
                }
                aria-label="Previous Image"
                className="absolute left-4 rounded-full bg-slate-900/80 p-2.5 text-white hover:bg-[#C59B27] hover:text-slate-950"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) =>
                    prev === null ? 0 : (prev + 1) % filteredGallery.length
                  )
                }
                aria-label="Next Image"
                className="absolute right-4 rounded-full bg-slate-900/80 p-2.5 text-white hover:bg-[#C59B27] hover:text-slate-950"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
            <div className="px-5 py-3 text-xs text-slate-300">
              {filteredGallery[lightboxIndex].caption}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
