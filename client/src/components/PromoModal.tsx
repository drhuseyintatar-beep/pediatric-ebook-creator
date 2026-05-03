import { useState } from 'react';
import { X, Copy, Check } from 'lucide-react';
import { BookPromo } from '@shared/types';

interface PromoModalProps {
  promo: BookPromo;
  bookTitle: string;
  onClose: () => void;
}

export default function PromoModal({ promo, bookTitle, onClose }: PromoModalProps) {
  const [activeTab, setActiveTab] = useState<'main' | 'instagram' | 'whatsapp'>('main');
  const [copied, setCopied] = useState<string | null>(null);

  const copyText = async (text: string, key: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback for older browsers
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(key);
    setTimeout(() => setCopied(null), 2000);
  };

  const tabButtonClass = (isActive: boolean) =>
    `px-4 py-2 font-medium text-sm transition-all duration-200 border-b-2 ${
      isActive
        ? 'border-yellow-400 text-gray-900'
        : 'border-transparent text-gray-600 hover:text-gray-900'
    }`;

  const copyButtonClass = (key: string) =>
    `px-3 py-1 text-xs font-medium rounded transition-all duration-200 flex items-center gap-1 ${
      copied === key
        ? 'bg-green-100 text-green-900'
        : 'bg-blue-100 text-blue-900 hover:bg-blue-200'
    }`;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 to-blue-800 text-white px-6 py-4 flex items-center justify-between border-b-4 border-yellow-400">
          <div>
            <p className="text-xs font-semibold text-yellow-300 uppercase tracking-wider mb-1">
              📣 Kitap Tanıtım Paketi
            </p>
            <h2 className="text-xl font-bold">{bookTitle}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-blue-700 rounded-lg transition-colors duration-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 bg-gray-50">
          <button
            onClick={() => setActiveTab('main')}
            className={tabButtonClass(activeTab === 'main')}
          >
            📋 Ana Tanıtım
          </button>
          <button
            onClick={() => setActiveTab('instagram')}
            className={tabButtonClass(activeTab === 'instagram')}
          >
            📸 Instagram
          </button>
          <button
            onClick={() => setActiveTab('whatsapp')}
            className={tabButtonClass(activeTab === 'whatsapp')}
          >
            💬 WhatsApp
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {activeTab === 'main' && (
            <div className="space-y-6">
              {/* Headline Card */}
              <div className="bg-gradient-to-br from-blue-900 to-blue-800 text-white rounded-lg p-6">
                <p className="text-xs font-bold text-yellow-300 uppercase tracking-wider mb-3">
                  ✦ ANA BAŞLIK
                </p>
                <h3 className="text-2xl font-bold mb-2 leading-tight">{promo.headline}</h3>
                <p className="text-sm text-yellow-100 italic mb-4">{promo.subheadline}</p>
                <button
                  onClick={() =>
                    copyText(`${promo.headline}\n${promo.subheadline}`, 'headline')
                  }
                  className={copyButtonClass('headline')}
                >
                  {copied === 'headline' ? (
                    <>
                      <Check className="w-3 h-3" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Kopyala
                    </>
                  )}
                </button>
              </div>

              {/* Hook + Summary */}
              <div className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  🎯 İLK İZLENİM
                </p>
                <p className="text-sm text-gray-900 font-medium mb-4">{promo.hook}</p>
                <button
                  onClick={() => copyText(promo.hook, 'hook')}
                  className={copyButtonClass('hook')}
                >
                  {copied === 'hook' ? (
                    <>
                      <Check className="w-3 h-3" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Kopyala
                    </>
                  )}
                </button>
              </div>

              {/* Summary */}
              <div className="border border-gray-200 rounded-lg p-4">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  📖 ÖZET
                </p>
                <p className="text-sm text-gray-700 leading-relaxed mb-4">{promo.summary}</p>
                <button
                  onClick={() => copyText(promo.summary, 'summary')}
                  className={copyButtonClass('summary')}
                >
                  {copied === 'summary' ? (
                    <>
                      <Check className="w-3 h-3" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Kopyala
                    </>
                  )}
                </button>
              </div>

              {/* Bullet Points */}
              <div className="border border-gray-200 rounded-lg p-4 bg-blue-50">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                  ✅ KITABIN SUNDUĞU FAYDALAR
                </p>
                <ul className="space-y-2 mb-4">
                  {promo.bulletPoints.map((point, idx) => (
                    <li key={idx} className="text-sm text-gray-800">
                      {point}
                    </li>
                  ))}
                </ul>
                <button
                  onClick={() => copyText(promo.bulletPoints.join('\n'), 'bullets')}
                  className={copyButtonClass('bullets')}
                >
                  {copied === 'bullets' ? (
                    <>
                      <Check className="w-3 h-3" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Kopyala
                    </>
                  )}
                </button>
              </div>

              {/* CTA */}
              <div className="border-2 border-yellow-400 rounded-lg p-4 bg-yellow-50">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  🚀 EYLEM ÇAĞRISI
                </p>
                <p className="text-sm font-semibold text-gray-900 mb-4">{promo.callToAction}</p>
                <button
                  onClick={() => copyText(promo.callToAction, 'cta')}
                  className={copyButtonClass('cta')}
                >
                  {copied === 'cta' ? (
                    <>
                      <Check className="w-3 h-3" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Kopyala
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {activeTab === 'instagram' && (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-pink-100 to-purple-100 rounded-lg p-6 border border-pink-200">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                  📸 INSTAGRAM METNI
                </p>
                <p className="text-sm text-gray-900 leading-relaxed mb-4 whitespace-pre-wrap">
                  {promo.instagramCaption}
                </p>
                <button
                  onClick={() => copyText(promo.instagramCaption, 'instagram')}
                  className={copyButtonClass('instagram')}
                >
                  {copied === 'instagram' ? (
                    <>
                      <Check className="w-3 h-3" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Kopyala
                    </>
                  )}
                </button>
              </div>

              <div className="text-xs text-gray-600 bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="font-semibold mb-2">💡 İpucu:</p>
                <p>
                  Bu metni Instagram'da paylaşırken, hashtag'ları ayrı bir yorum olarak
                  ekleyebilirsiniz. Böylece metni daha temiz görünür.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'whatsapp' && (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-green-100 to-emerald-100 rounded-lg p-6 border border-green-200">
                <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-3">
                  💬 WHATSAPP MESAJI
                </p>
                <p className="text-sm text-gray-900 leading-relaxed mb-4 whitespace-pre-wrap">
                  {promo.whatsappText}
                </p>
                <button
                  onClick={() => copyText(promo.whatsappText, 'whatsapp')}
                  className={copyButtonClass('whatsapp')}
                >
                  {copied === 'whatsapp' ? (
                    <>
                      <Check className="w-3 h-3" />
                      Kopyalandı
                    </>
                  ) : (
                    <>
                      <Copy className="w-3 h-3" />
                      Kopyala
                    </>
                  )}
                </button>
              </div>

              <div className="text-xs text-gray-600 bg-gray-50 p-4 rounded-lg border border-gray-200">
                <p className="font-semibold mb-2">💡 İpucu:</p>
                <p>
                  Bu metni WhatsApp'ta paylaşırken, alıcılar tarafından kolayca
                  paylaşılabilecek şekilde tasarlanmıştır. Kopyala ve yapıştır!
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer - Hashtags */}
        <div className="border-t border-gray-200 bg-gray-50 px-6 py-4">
          <p className="text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
            #️⃣ HASHTAG'LAR
          </p>
          <div className="flex flex-wrap gap-2 mb-3">
            {promo.hashtags.map((tag, idx) => (
              <span key={idx} className="bg-blue-100 text-blue-900 px-2 py-1 rounded text-xs font-medium">
                {tag}
              </span>
            ))}
          </div>
          <button
            onClick={() => copyText(promo.hashtags.join(' '), 'hashtags')}
            className={copyButtonClass('hashtags')}
          >
            {copied === 'hashtags' ? (
              <>
                <Check className="w-3 h-3" />
                Kopyalandı
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                Tümünü Kopyala
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
