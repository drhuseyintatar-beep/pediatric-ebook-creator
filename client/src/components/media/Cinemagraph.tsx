import { useEffect, useRef } from 'react';

interface CinemagraphProps {
  staticImageUrl: string;
  animatedRegion: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  animationUrl: string;
  title: string;
  description: string;
  className?: string;
}

export default function Cinemagraph({
  staticImageUrl,
  animatedRegion,
  animationUrl,
  title,
  description,
  className = '',
}: CinemagraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    // Create CSS for positioning the animated overlay
    const style = document.createElement('style');
    style.textContent = `
      .cinemagraph-container {
        position: relative;
        display: inline-block;
        width: 100%;
        max-width: 600px;
      }

      .cinemagraph-static {
        display: block;
        width: 100%;
        height: auto;
      }

      .cinemagraph-animated {
        position: absolute;
        top: ${animatedRegion.y}%;
        left: ${animatedRegion.x}%;
        width: ${animatedRegion.width}%;
        height: ${animatedRegion.height}%;
        background-size: cover;
        background-position: center;
        background-repeat: no-repeat;
        animation: cinemagraphLoop 2s ease-in-out infinite;
      }

      @keyframes cinemagraphLoop {
        0%, 100% {
          opacity: 1;
        }
        50% {
          opacity: 0.8;
        }
      }
    `;

    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, [animatedRegion]);

  return (
    <figure className={`my-8 ${className}`}>
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border-2 border-blue-200 shadow-lg overflow-hidden">
        <div className="flex justify-center">
          <div ref={containerRef} className="cinemagraph-container">
            <img
              src={staticImageUrl}
              alt={title}
              className="cinemagraph-static rounded-lg"
            />
            <div
              className="cinemagraph-animated"
              style={{
                backgroundImage: `url(${animationUrl})`,
              }}
            />
          </div>
        </div>
      </div>

      <figcaption className="mt-4 text-center">
        <h4 className="text-lg font-bold text-gray-900 mb-2">{title}</h4>
        <p className="text-sm text-gray-600">{description}</p>
        <p className="text-xs text-gray-500 mt-2">
          💡 Görselin belirli bölümü hareket etmektedir
        </p>
      </figcaption>
    </figure>
  );
}

/**
 * Predefined Cinemagraph examples
 */
export const CinemagraphExamples = {
  /**
   * Pulse Monitor - Heart rate wave animation
   */
  pulseMonitor: {
    staticImageUrl: 'https://example.com/monitor-frame.png',
    animatedRegion: {
      x: 10,
      y: 20,
      width: 80,
      height: 60,
    },
    animationUrl: 'https://example.com/pulse-wave.gif',
    title: 'Nabız Monitörü',
    description: 'Monitör ekranında nabız dalgası hareket etmektedir.',
  },

  /**
   * Breastfeeding Position - Baby sucking animation
   */
  breastfeedingPosition: {
    staticImageUrl: 'https://example.com/breastfeeding-position.png',
    animatedRegion: {
      x: 30,
      y: 40,
      width: 40,
      height: 30,
    },
    animationUrl: 'https://example.com/baby-sucking.gif',
    title: 'Emzirme Pozisyonu',
    description: 'Bebeğin emzirme hareketi gösterilmektedir.',
  },

  /**
   * Temperature Thermometer - Mercury rising animation
   */
  thermometer: {
    staticImageUrl: 'https://example.com/thermometer-frame.png',
    animatedRegion: {
      x: 35,
      y: 30,
      width: 30,
      height: 50,
    },
    animationUrl: 'https://example.com/mercury-rising.gif',
    title: 'Ateş Termometresi',
    description: 'Termometrenin cıvası yükseliyor. Normal vücut sıcaklığı: 36.5-37.5°C',
  },

  /**
   * Breathing Pattern - Chest movement animation
   */
  breathingPattern: {
    staticImageUrl: 'https://example.com/baby-breathing.png',
    animatedRegion: {
      x: 25,
      y: 35,
      width: 50,
      height: 40,
    },
    animationUrl: 'https://example.com/chest-movement.gif',
    title: 'Solunum Paterni',
    description: 'Bebeğin göğüs hareketi gösterilmektedir. Normal solunum hızı: 30-60 nefes/dakika',
  },
};
