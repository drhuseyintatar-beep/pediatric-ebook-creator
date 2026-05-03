import { useEffect, useRef, useState } from 'react';

interface DynamicIllustrationProps {
  svgPath: string;
  title: string;
  description: string;
  interactive?: boolean;
  animationScript?: string;
  className?: string;
}

export default function DynamicIllustration({
  svgPath,
  title,
  description,
  interactive = true,
  animationScript,
  className = '',
}: DynamicIllustrationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState(true);

  useEffect(() => {
    if (!containerRef.current) return;

    // Create animation styles
    const style = document.createElement('style');
    style.textContent = `
      @keyframes float {
        0%, 100% { transform: translateY(0px); }
        50% { transform: translateY(-10px); }
      }

      @keyframes pulse {
        0%, 100% { opacity: 1; }
        50% { opacity: 0.6; }
      }

      @keyframes rotate {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }

      @keyframes slideIn {
        0% { transform: translateX(-100%); opacity: 0; }
        100% { transform: translateX(0); opacity: 1; }
      }

      .dynamic-element-float {
        animation: float 3s ease-in-out infinite;
      }

      .dynamic-element-pulse {
        animation: pulse 2s ease-in-out infinite;
      }

      .dynamic-element-rotate {
        animation: rotate 4s linear infinite;
      }

      .dynamic-element-slide {
        animation: slideIn 1s ease-out forwards;
      }

      .dynamic-illustration-paused .dynamic-element-float,
      .dynamic-illustration-paused .dynamic-element-pulse,
      .dynamic-illustration-paused .dynamic-element-rotate,
      .dynamic-illustration-paused .dynamic-element-slide {
        animation-play-state: paused;
      }
    `;

    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const toggleAnimation = () => {
    setIsPlaying(!isPlaying);
  };

  return (
    <figure className={`my-8 ${className}`}>
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-6 border-2 border-blue-200 shadow-lg">
        {/* Controls */}
        {interactive && (
          <div className="flex justify-center mb-4">
            <button
              onClick={toggleAnimation}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 text-sm"
            >
              {isPlaying ? '⏸️ Duraklat' : '▶️ Oynat'}
            </button>
          </div>
        )}

        {/* SVG Container */}
        <div
          ref={containerRef}
          className={`flex justify-center ${!isPlaying ? 'dynamic-illustration-paused' : ''}`}
          dangerouslySetInnerHTML={{
            __html: `
              <svg viewBox="0 0 800 600" class="w-full max-w-2xl h-auto" xmlns="http://www.w3.org/2000/svg">
                ${svgPath}
              </svg>
            `,
          }}
        />
      </div>

      <figcaption className="mt-4 text-center">
        <h4 className="text-lg font-bold text-gray-900 mb-2">{title}</h4>
        <p className="text-sm text-gray-600">{description}</p>
        {interactive && (
          <p className="text-xs text-gray-500 mt-2">
            💡 Animasyonu oynat/duraklat butonuyla kontrol edebilirsiniz
          </p>
        )}
      </figcaption>
    </figure>
  );
}

/**
 * Predefined Dynamic Illustration examples
 */
export const DynamicIllustrationExamples = {
  /**
   * Intestinal Peristalsis - Wave motion
   */
  intestinalPeristalsis: {
    title: 'Bağırsak Peristaltizmi',
    description: 'Sindirim sistemi, besinleri dalgalı hareketlerle ilerletir.',
    svgPath: `
      <defs>
        <linearGradient id="intestineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style="stop-color:#5AB9EA;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#0A2A43;stop-opacity:1" />
        </linearGradient>
      </defs>
      
      <rect width="800" height="600" fill="#F3F4F6"/>
      
      <text x="400" y="50" font-size="32" font-weight="bold" text-anchor="middle" fill="#0A2A43">
        Bağırsak Peristaltizmi
      </text>
      
      <!-- Intestine segments -->
      <path class="dynamic-element-slide" d="M 100 150 Q 150 100 200 150 T 300 150 T 400 150 T 500 150 T 600 150 T 700 150" 
            stroke="#5AB9EA" stroke-width="50" fill="none" stroke-linecap="round"/>
      
      <path class="dynamic-element-slide" style="animation-delay: 0.3s" 
            d="M 100 250 Q 150 200 200 250 T 300 250 T 400 250 T 500 250 T 600 250 T 700 250" 
            stroke="#5AB9EA" stroke-width="50" fill="none" stroke-linecap="round"/>
      
      <path class="dynamic-element-slide" style="animation-delay: 0.6s"
            d="M 100 350 Q 150 300 200 350 T 300 350 T 400 350 T 500 350 T 600 350 T 700 350" 
            stroke="#5AB9EA" stroke-width="50" fill="none" stroke-linecap="round"/>
      
      <!-- Food particles -->
      <circle class="dynamic-element-float" cx="150" cy="150" r="15" fill="#CFAF6E"/>
      <circle class="dynamic-element-float" style="animation-delay: 0.3s" cx="150" cy="250" r="15" fill="#CFAF6E"/>
      <circle class="dynamic-element-float" style="animation-delay: 0.6s" cx="150" cy="350" r="15" fill="#CFAF6E"/>
      
      <!-- Labels -->
      <text x="50" y="160" font-size="14" fill="#0A2A43">Başlangıç</text>
      <text x="720" y="160" font-size="14" fill="#0A2A43">Sonuç</text>
    `,
    interactive: true,
  },

  /**
   * Neural Connections - Pulsing synapses
   */
  neuralConnections: {
    title: 'Nöral Bağlantılar',
    description: 'Beyin hücreleri (nöronlar) arasındaki iletişim.',
    svgPath: `
      <rect width="800" height="600" fill="#F3F4F6"/>
      
      <text x="400" y="50" font-size="32" font-weight="bold" text-anchor="middle" fill="#0A2A43">
        Nöral Ağ
      </text>
      
      <!-- Neurons -->
      <circle cx="150" cy="150" r="30" fill="#5AB9EA" class="dynamic-element-pulse"/>
      <circle cx="650" cy="150" r="30" fill="#5AB9EA" class="dynamic-element-pulse"/>
      <circle cx="150" cy="450" r="30" fill="#5AB9EA" class="dynamic-element-pulse"/>
      <circle cx="650" cy="450" r="30" fill="#5AB9EA" class="dynamic-element-pulse"/>
      <circle cx="400" cy="300" r="35" fill="#CFAF6E" class="dynamic-element-pulse"/>
      
      <!-- Connection lines -->
      <line x1="180" y1="150" x2="370" y2="300" stroke="#0A2A43" stroke-width="2" stroke-dasharray="5,5"/>
      <line x1="620" y1="150" x2="430" y2="300" stroke="#0A2A43" stroke-width="2" stroke-dasharray="5,5"/>
      <line x1="180" y1="450" x2="370" y2="300" stroke="#0A2A43" stroke-width="2" stroke-dasharray="5,5"/>
      <line x1="620" y1="450" x2="430" y2="300" stroke="#0A2A43" stroke-width="2" stroke-dasharray="5,5"/>
      
      <!-- Synapses (pulsing dots) -->
      <circle cx="275" cy="225" r="8" fill="#DC2626" class="dynamic-element-pulse"/>
      <circle cx="525" cy="225" r="8" fill="#DC2626" class="dynamic-element-pulse" style="animation-delay: 0.3s"/>
      <circle cx="275" cy="375" r="8" fill="#DC2626" class="dynamic-element-pulse" style="animation-delay: 0.6s"/>
      <circle cx="525" cy="375" r="8" fill="#DC2626" class="dynamic-element-pulse" style="animation-delay: 0.9s"/>
      
      <!-- Labels -->
      <text x="150" y="520" font-size="12" text-anchor="middle" fill="#0A2A43">Nöron</text>
      <text x="400" y="520" font-size="12" text-anchor="middle" fill="#0A2A43">Merkez</text>
      <text x="650" y="520" font-size="12" text-anchor="middle" fill="#0A2A43">Nöron</text>
    `,
    interactive: true,
  },

  /**
   * Immune Cells - Rotating and floating
   */
  immuneCells: {
    title: 'Bağışıklık Hücreleri',
    description: 'Beyaz kan hücreleri patojenlere karşı savunma yapıyor.',
    svgPath: `
      <rect width="800" height="600" fill="#F3F4F6"/>
      
      <text x="400" y="50" font-size="32" font-weight="bold" text-anchor="middle" fill="#0A2A43">
        Bağışıklık Sistemi
      </text>
      
      <!-- Pathogen (center) -->
      <circle cx="400" cy="300" r="40" fill="#DC2626" opacity="0.7"/>
      <text x="400" y="315" font-size="32" text-anchor="middle" fill="white">🦠</text>
      
      <!-- Immune cells (rotating around pathogen) -->
      <g class="dynamic-element-rotate" style="transform-origin: 400px 300px">
        <circle cx="500" cy="300" r="25" fill="#5AB9EA"/>
        <text x="500" y="310" font-size="18" text-anchor="middle" fill="white">🛡️</text>
      </g>
      
      <g class="dynamic-element-rotate" style="transform-origin: 400px 300px; animation-direction: reverse">
        <circle cx="300" cy="300" r="25" fill="#5AB9EA"/>
        <text x="300" y="310" font-size="18" text-anchor="middle" fill="white">🛡️</text>
      </g>
      
      <g class="dynamic-element-rotate" style="transform-origin: 400px 300px; animation-delay: 1s">
        <circle cx="400" cy="200" r="25" fill="#5AB9EA"/>
        <text x="400" y="210" font-size="18" text-anchor="middle" fill="white">🛡️</text>
      </g>
      
      <g class="dynamic-element-rotate" style="transform-origin: 400px 300px; animation-delay: 1s; animation-direction: reverse">
        <circle cx="400" cy="400" r="25" fill="#5AB9EA"/>
        <text x="400" y="410" font-size="18" text-anchor="middle" fill="white">🛡️</text>
      </g>
      
      <!-- Labels -->
      <text x="400" y="550" font-size="14" text-anchor="middle" fill="#0A2A43">
        Beyaz kan hücreleri patojeni çevreliyor
      </text>
    `,
    interactive: true,
  },
};
