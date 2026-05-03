import { useEffect, useRef } from 'react';

interface AnimationConfig {
  duration: number;
  loop: boolean;
  delay: number;
  easing: string;
}

interface InfographicProps {
  title: string;
  description: string;
  svgContent: string;
  animationType: 'sequence' | 'loop' | 'interactive';
  animationConfig?: AnimationConfig;
  className?: string;
}

export default function Infographic({
  title,
  description,
  svgContent,
  animationType,
  animationConfig,
  className = '',
}: InfographicProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const style = document.createElement('style');
    const duration = animationConfig?.duration || 1000;
    const easing = animationConfig?.easing || 'ease-in-out';
    const delay = animationConfig?.delay || 0;

    // Create animation based on type
    if (animationType === 'sequence') {
      style.textContent = `
        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .infographic-element {
          animation: fadeInUp ${duration}ms ${easing} forwards;
        }
        
        .infographic-element:nth-child(1) { animation-delay: ${delay}ms; }
        .infographic-element:nth-child(2) { animation-delay: ${delay + 500}ms; }
        .infographic-element:nth-child(3) { animation-delay: ${delay + 1000}ms; }
        .infographic-element:nth-child(4) { animation-delay: ${delay + 1500}ms; }
        .infographic-element:nth-child(5) { animation-delay: ${delay + 2000}ms; }
      `;
    } else if (animationType === 'loop') {
      style.textContent = `
        @keyframes pulse {
          0%, 100% {
            opacity: 1;
          }
          50% {
            opacity: 0.6;
          }
        }
        
        .infographic-svg {
          animation: pulse ${duration}ms ${easing} infinite;
        }
      `;
    }

    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, [animationType, animationConfig]);

  return (
    <figure className={`my-8 ${className}`}>
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl p-8 border-2 border-blue-200 shadow-lg">
        <div
          ref={containerRef}
          className="flex justify-center"
          dangerouslySetInnerHTML={{
            __html: `<svg class="infographic-svg w-full max-w-2xl h-auto" viewBox="0 0 800 600">${svgContent}</svg>`,
          }}
        />
      </div>
      <figcaption className="mt-4 text-center">
        <h4 className="text-lg font-bold text-gray-900 mb-2">{title}</h4>
        <p className="text-sm text-gray-600">{description}</p>
      </figcaption>
    </figure>
  );
}

/**
 * Predefined infographic examples
 */
export const InfographicExamples = {
  /**
   * Peristalsis (Bağırsak Hareketi) - Sequence Animation
   */
  peristalsis: {
    title: 'Peristaltik Hareket (Bağırsak Hareketi)',
    description: 'Sindirim sistemi, besinleri ağızdan anusa kadar taşır.',
    svgContent: `
      <defs>
        <linearGradient id="grad1" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style="stop-color:#5AB9EA;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#0A2A43;stop-opacity:1" />
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="#F3F4F6"/>
      <text x="400" y="50" font-size="32" font-weight="bold" text-anchor="middle" fill="#0A2A43">
        Peristaltik Hareket
      </text>
      
      <!-- Intestine waves -->
      <path class="infographic-element" d="M 100 200 Q 200 150 300 200 T 500 200 T 700 200" 
            stroke="#5AB9EA" stroke-width="40" fill="none" stroke-linecap="round"/>
      <path class="infographic-element" d="M 100 300 Q 200 250 300 300 T 500 300 T 700 300" 
            stroke="#5AB9EA" stroke-width="40" fill="none" stroke-linecap="round"/>
      <path class="infographic-element" d="M 100 400 Q 200 350 300 400 T 500 400 T 700 400" 
            stroke="#5AB9EA" stroke-width="40" fill="none" stroke-linecap="round"/>
      
      <!-- Food particles -->
      <circle class="infographic-element" cx="150" cy="200" r="15" fill="#CFAF6E"/>
      <circle class="infographic-element" cx="150" cy="300" r="15" fill="#CFAF6E"/>
      <circle class="infographic-element" cx="150" cy="400" r="15" fill="#CFAF6E"/>
      
      <!-- Labels -->
      <text x="50" y="210" font-size="14" fill="#0A2A43">Başlangıç</text>
      <text x="720" y="210" font-size="14" fill="#0A2A43">Sonuç</text>
    `,
    animationType: 'sequence' as const,
    animationConfig: {
      duration: 800,
      loop: false,
      delay: 0,
      easing: 'ease-in-out',
    },
  },

  /**
   * Immune Response - Loop Animation
   */
  immuneResponse: {
    title: 'Bağışıklık Sistemi Yanıtı',
    description: 'Vücudun patojenlere karşı savunma mekanizması.',
    svgContent: `
      <defs>
        <radialGradient id="cellGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" style="stop-color:#5AB9EA;stop-opacity:1" />
          <stop offset="100%" style="stop-color:#0A2A43;stop-opacity:1" />
        </radialGradient>
      </defs>
      <rect width="800" height="600" fill="#F3F4F6"/>
      <text x="400" y="50" font-size="32" font-weight="bold" text-anchor="middle" fill="#0A2A43">
        Bağışıklık Hücreleri
      </text>
      
      <!-- Pathogen -->
      <circle cx="400" cy="300" r="30" fill="#DC2626" opacity="0.7"/>
      <text x="400" y="310" font-size="20" text-anchor="middle" fill="white">🦠</text>
      
      <!-- Immune cells -->
      <circle class="infographic-element" cx="200" cy="150" r="25" fill="url(#cellGrad)"/>
      <text x="200" y="160" font-size="16" text-anchor="middle" fill="white">🛡️</text>
      
      <circle class="infographic-element" cx="600" cy="150" r="25" fill="url(#cellGrad)"/>
      <text x="600" y="160" font-size="16" text-anchor="middle" fill="white">🛡️</text>
      
      <circle class="infographic-element" cx="200" cy="450" r="25" fill="url(#cellGrad)"/>
      <text x="200" y="460" font-size="16" text-anchor="middle" fill="white">🛡️</text>
      
      <circle class="infographic-element" cx="600" cy="450" r="25" fill="url(#cellGrad)"/>
      <text x="600" y="460" font-size="16" text-anchor="middle" fill="white">🛡️</text>
      
      <!-- Connection lines -->
      <line x1="225" y1="175" x2="370" y2="280" stroke="#5AB9EA" stroke-width="2" stroke-dasharray="5,5"/>
      <line x1="575" y1="175" x2="430" y2="280" stroke="#5AB9EA" stroke-width="2" stroke-dasharray="5,5"/>
      <line x1="225" y1="425" x2="370" y2="320" stroke="#5AB9EA" stroke-width="2" stroke-dasharray="5,5"/>
      <line x1="575" y1="425" x2="430" y2="320" stroke="#5AB9EA" stroke-width="2" stroke-dasharray="5,5"/>
    `,
    animationType: 'loop' as const,
    animationConfig: {
      duration: 2000,
      loop: true,
      delay: 0,
      easing: 'ease-in-out',
    },
  },

  /**
   * Heart Rate Monitor - Sequence Animation
   */
  heartRate: {
    title: 'Kalp Atışı Monitörü',
    description: 'Normal kalp atış hızı: 60-100 atış/dakika.',
    svgContent: `
      <rect width="800" height="600" fill="#F3F4F6"/>
      <text x="400" y="50" font-size="32" font-weight="bold" text-anchor="middle" fill="#0A2A43">
        Kalp Atış Hızı
      </text>
      
      <!-- Monitor frame -->
      <rect x="100" y="150" width="600" height="350" fill="white" stroke="#0A2A43" stroke-width="3" rx="10"/>
      
      <!-- Grid -->
      <g stroke="#E5E7EB" stroke-width="1">
        <line x1="110" y1="160" x2="110" y2="490" stroke-dasharray="5,5"/>
        <line x1="130" y1="160" x2="130" y2="490" stroke-dasharray="5,5"/>
        <line x1="150" y1="160" x2="150" y2="490" stroke-dasharray="5,5"/>
        <line x1="170" y1="160" x2="170" y2="490" stroke-dasharray="5,5"/>
        <line x1="190" y1="160" x2="190" y2="490" stroke-dasharray="5,5"/>
        <line x1="210" y1="160" x2="210" y2="490" stroke-dasharray="5,5"/>
        <line x1="230" y1="160" x2="230" y2="490" stroke-dasharray="5,5"/>
        <line x1="250" y1="160" x2="250" y2="490" stroke-dasharray="5,5"/>
        <line x1="270" y1="160" x2="270" y2="490" stroke-dasharray="5,5"/>
        <line x1="290" y1="160" x2="290" y2="490" stroke-dasharray="5,5"/>
        <line x1="310" y1="160" x2="310" y2="490" stroke-dasharray="5,5"/>
        <line x1="330" y1="160" x2="330" y2="490" stroke-dasharray="5,5"/>
        <line x1="350" y1="160" x2="350" y2="490" stroke-dasharray="5,5"/>
        <line x1="370" y1="160" x2="370" y2="490" stroke-dasharray="5,5"/>
        <line x1="390" y1="160" x2="390" y2="490" stroke-dasharray="5,5"/>
        <line x1="410" y1="160" x2="410" y2="490" stroke-dasharray="5,5"/>
        <line x1="430" y1="160" x2="430" y2="490" stroke-dasharray="5,5"/>
        <line x1="450" y1="160" x2="450" y2="490" stroke-dasharray="5,5"/>
        <line x1="470" y1="160" x2="470" y2="490" stroke-dasharray="5,5"/>
        <line x1="490" y1="160" x2="490" y2="490" stroke-dasharray="5,5"/>
        <line x1="510" y1="160" x2="510" y2="490" stroke-dasharray="5,5"/>
        <line x1="530" y1="160" x2="530" y2="490" stroke-dasharray="5,5"/>
        <line x1="550" y1="160" x2="550" y2="490" stroke-dasharray="5,5"/>
        <line x1="570" y1="160" x2="570" y2="490" stroke-dasharray="5,5"/>
        <line x1="590" y1="160" x2="590" y2="490" stroke-dasharray="5,5"/>
        <line x1="610" y1="160" x2="610" y2="490" stroke-dasharray="5,5"/>
        <line x1="630" y1="160" x2="630" y2="490" stroke-dasharray="5,5"/>
        <line x1="650" y1="160" x2="650" y2="490" stroke-dasharray="5,5"/>
        <line x1="670" y1="160" x2="670" y2="490" stroke-dasharray="5,5"/>
        <line x1="690" y1="160" x2="690" y2="490" stroke-dasharray="5,5"/>
      </g>
      
      <!-- Heart rate line -->
      <polyline class="infographic-element" points="110,320 130,320 150,280 170,240 190,200 210,240 230,280 250,320 270,320 290,300 310,260 330,200 350,180 370,200 390,260 410,300 430,320 450,320 470,310 490,270 510,220 530,180 550,220 570,270 590,310 610,320 630,320 650,315 670,300 690,320" 
            stroke="#DC2626" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      
      <!-- BPM display -->
      <text x="400" y="540" font-size="24" font-weight="bold" text-anchor="middle" fill="#0A2A43">
        ❤️ 72 BPM
      </text>
    `,
    animationType: 'sequence' as const,
    animationConfig: {
      duration: 2000,
      loop: false,
      delay: 0,
      easing: 'ease-in-out',
    },
  },
};
