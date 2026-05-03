import { useState, useRef, useEffect } from 'react';
import { ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';

interface RichMediaProps {
  type: 'image' | 'video' | 'interactive';
  source: string;
  title: string;
  caption: string;
  interactive?: {
    zoomable?: boolean;
    scrollable?: boolean;
    clickable?: boolean;
  };
  className?: string;
}

export default function RichMedia({
  type,
  source,
  title,
  caption,
  interactive = {
    zoomable: true,
    scrollable: true,
    clickable: true,
  },
  className = '',
}: RichMediaProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(prev + 0.2, 3));
  };

  const handleZoomOut = () => {
    setZoom((prev) => Math.max(prev - 0.2, 1));
  };

  const handleReset = () => {
    setZoom(1);
    setRotation(0);
  };

  const handleWheel = (e: WheelEvent) => {
    if (!interactive?.scrollable) return;
    e.preventDefault();
    if (e.deltaY > 0) {
      handleZoomOut();
    } else {
      handleZoomIn();
    }
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => container.removeEventListener('wheel', handleWheel);
  }, [interactive?.scrollable]);

  return (
    <figure className={`my-8 ${className}`}>
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border-2 border-blue-200 shadow-lg">
        {/* Controls */}
        {interactive?.zoomable && (
          <div className="flex items-center justify-center gap-2 mb-4">
            <button
              onClick={handleZoomOut}
              className="p-2 hover:bg-blue-200 rounded-lg transition-colors duration-200"
              title="Uzaklaştır"
            >
              <ZoomOut className="w-5 h-5 text-blue-900" />
            </button>
            <span className="text-sm font-medium text-blue-900 min-w-12 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              onClick={handleZoomIn}
              className="p-2 hover:bg-blue-200 rounded-lg transition-colors duration-200"
              title="Yakınlaştır"
            >
              <ZoomIn className="w-5 h-5 text-blue-900" />
            </button>
            <div className="w-px h-6 bg-blue-300" />
            <button
              onClick={handleReset}
              className="p-2 hover:bg-blue-200 rounded-lg transition-colors duration-200"
              title="Sıfırla"
            >
              <RotateCcw className="w-5 h-5 text-blue-900" />
            </button>
          </div>
        )}

        {/* Media Container */}
        <div
          ref={containerRef}
          className="flex justify-center overflow-auto max-h-96 rounded-lg bg-white"
          style={{
            cursor: interactive?.scrollable ? 'grab' : 'default',
          }}
        >
          <div
            style={{
              transform: `scale(${zoom}) rotate(${rotation}deg)`,
              transition: 'transform 0.3s ease-in-out',
              transformOrigin: 'center',
            }}
          >
            {type === 'image' && (
              <img
                src={source}
                alt={title}
                className="max-w-2xl h-auto rounded-lg"
                onClick={() => {
                  if (interactive?.clickable) {
                    handleZoomIn();
                  }
                }}
              />
            )}
            {type === 'video' && (
              <video
                src={source}
                controls
                className="max-w-2xl h-auto rounded-lg"
              />
            )}
            {type === 'interactive' && (
              <iframe
                src={source}
                className="max-w-2xl h-96 rounded-lg border-0"
                title={title}
              />
            )}
          </div>
        </div>
      </div>

      {/* Caption */}
      <figcaption className="mt-4 text-center">
        <h4 className="text-lg font-bold text-gray-900 mb-2">{title}</h4>
        <p className="text-sm text-gray-600">{caption}</p>
        {interactive?.zoomable && (
          <p className="text-xs text-gray-500 mt-2">
            💡 İpucu: Yakınlaştırmak için tekerleği kullanın veya butonları tıklayın
          </p>
        )}
      </figcaption>
    </figure>
  );
}

/**
 * Predefined Rich Media examples
 */
export const RichMediaExamples = {
  /**
   * Breastfeeding Position Interactive Guide
   */
  breastfeedingGuide: {
    type: 'interactive' as const,
    source: 'https://example.com/breastfeeding-guide',
    title: 'Emzirme Pozisyonları Rehberi',
    caption: 'Farklı emzirme pozisyonlarını keşfet. Tıkla ve kaydır.',
    interactive: {
      zoomable: true,
      scrollable: true,
      clickable: true,
    },
  },

  /**
   * Baby Development Milestone Tracker
   */
  developmentTracker: {
    type: 'interactive' as const,
    source: 'https://example.com/development-tracker',
    title: 'Gelişim Kilometre Taşları',
    caption: 'Bebeğinizin gelişimini takip edin. Her ay için beklenen gelişimleri görün.',
    interactive: {
      zoomable: true,
      scrollable: true,
      clickable: true,
    },
  },

  /**
   * Vaccination Schedule
   */
  vaccinationSchedule: {
    type: 'image' as const,
    source: 'https://example.com/vaccination-schedule.png',
    title: 'Aşı Takvimi',
    caption: 'Türkiye\'de önerilen aşı takvimi. Yakınlaştırarak detayları görebilirsiniz.',
    interactive: {
      zoomable: true,
      scrollable: true,
      clickable: false,
    },
  },

  /**
   * Baby Sleep Cycle Video
   */
  sleepCycleVideo: {
    type: 'video' as const,
    source: 'https://example.com/baby-sleep-cycle.mp4',
    title: 'Bebek Uyku Döngüsü',
    caption: 'Bebeğin uyku döngüsünün nasıl çalıştığını anlayın.',
    interactive: {
      zoomable: false,
      scrollable: false,
      clickable: false,
    },
  },
};
