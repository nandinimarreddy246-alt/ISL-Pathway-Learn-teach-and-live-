import { useEffect, useState } from 'react';
import { AlertCircle, ExternalLink, Video } from 'lucide-react';
import type { IslrtcVideoSlot } from '../../types/isl';

interface LessonVideoCardProps {
  video: IslrtcVideoSlot;
  headingId?: string;
}

export const STANDARD_VIDEO_ATTRIBUTION =
  'Educational video source: Indian Sign Language Research and Training Centre (ISLRTC), Government of India, and NCERT, as applicable.';

export function LessonVideoCard({ video, headingId }: LessonVideoCardProps) {
  const [embedUnavailable, setEmbedUnavailable] = useState(false);

  useEffect(() => {
    setEmbedUnavailable(false);
  }, [video.embedUrl]);

  if (video.status !== 'verified' || !video.embedUrl) {
    return (
      <section
        aria-labelledby={headingId}
        className="rounded-2xl border border-dashed border-[#C7B8EA] bg-[#FAF9FC] p-6"
      >
        <div className="flex items-start gap-3 mb-3">
          <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center shrink-0">
            <Video className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-medium text-[#6D28D9]">
              Official ISL Video Slot · Placeholder
            </p>
            <h4
              id={headingId}
              className="text-base font-semibold text-[#1E1B2E] mt-0.5"
            >
              {video.title}
            </h4>
          </div>
        </div>

        <div className="aspect-video w-full rounded-xl bg-[#2E1065]/5 border border-[#EAE6F3] flex flex-col items-center justify-center p-6 text-center">
          <Video className="w-8 h-8 text-[#6D28D9] mb-2.5" aria-hidden="true" />
          <p className="text-sm font-medium text-[#1E1B2E] max-w-md">
            {video.expectedSource}
          </p>
          <p className="text-xs text-[#5B5470] mt-1.5 max-w-md leading-relaxed">
            {video.referenceNote}
          </p>
        </div>
      </section>
    );
  }

  const isSupplementary = video.coverage === 'supplementary';

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-2xl border border-[#EAE6F3] bg-[#FAF9FC] p-5 sm:p-6 space-y-3.5"
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6D28D9] flex items-center justify-center shrink-0">
            <Video className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <p
              className={`text-xs font-medium ${
                isSupplementary ? 'text-amber-700' : 'text-[#6D28D9]'
              }`}
            >
              {isSupplementary
                ? 'Supplementary Material · Official ISL Video'
                : 'Official ISL Video Lesson'}
            </p>
            <h4
              id={headingId}
              className="text-base font-semibold text-[#1E1B2E] mt-0.5"
            >
              {video.title}
            </h4>
          </div>
        </div>

        {video.watchUrl && (
          <a
            href={video.watchUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#DDD6EB] bg-white hover:bg-[#F5F3FA] text-xs font-medium text-[#1E1B2E] transition-colors whitespace-nowrap shrink-0 self-start min-h-[38px]"
          >
            <span>Watch on YouTube</span>
            <ExternalLink className="w-3.5 h-3.5 text-[#6D28D9]" aria-hidden="true" />
          </a>
        )}
      </div>

      {video.referenceNote && (
        <p className="text-xs text-[#5B5470] leading-relaxed">
          {video.referenceNote}
        </p>
      )}

      {!embedUnavailable ? (
        <div className="aspect-video w-full rounded-xl overflow-hidden border border-[#EAE6F3] bg-black">
          <iframe
            src={video.embedUrl}
            title={video.title}
            className="w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            onError={() => setEmbedUnavailable(true)}
          />
        </div>
      ) : (
        <div
          role="region"
          aria-label="Video playback fallback"
          className="aspect-video w-full rounded-xl border border-[#DDD6EB] bg-white flex flex-col items-center justify-center p-6 text-center"
        >
          <AlertCircle className="w-8 h-8 text-[#6D28D9] mb-2.5" aria-hidden="true" />
          <p className="text-sm font-semibold text-[#1E1B2E]">
            Embedded video playback is currently unavailable
          </p>
          <p className="text-xs text-[#5B5470] mt-1 max-w-md leading-relaxed">
            Your network or browser privacy settings may restrict embedded YouTube playback. You can watch this official lesson directly on YouTube.
          </p>
          {video.watchUrl && (
            <a
              href={video.watchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              <span>Watch on YouTube</span>
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <p className="text-xs text-[#5B5470] leading-relaxed">
          {video.attribution ?? STANDARD_VIDEO_ATTRIBUTION}
        </p>
        {!embedUnavailable && video.watchUrl && (
          <button
            type="button"
            onClick={() => setEmbedUnavailable(true)}
            className="text-xs text-[#6D28D9] hover:text-[#5B21B6] underline underline-offset-2 whitespace-nowrap shrink-0"
          >
            Player unavailable? Open fallback
          </button>
        )}
      </div>
    </section>
  );
}
