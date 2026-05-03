import { useState, useCallback } from 'react';
import { ChevronRight } from 'lucide-react';
import { ContentGenerationParams } from '@/utils/contentGenerator';

interface DashboardProps {
  onCreateEbook?: (filters: ContentGenerationParams, topic: string) => void;
}

const QUICK_TOPICS = [
  'Kolik ve Gaz Sorunu',
  'Reflü Tedavisi',
  'Emzirme Teknikleri',
  'Uyku Eğitimi',
  'Yenidoğan Sarılığı',
  'Aşı Takvimi',
  'Prematüre Bebek Bakımı',
  'Ateş Yönetimi',
  'Katı Gıdaya Geçiş',
  'Bebek Masajı',
  'Gelişimsel Kilometre Taşları',
  'Grip Mevsimi Korunması',
];

const QUICK_SERIES = [
  {
    title: 'Yenidoğan Serisi',
    emoji: '🍼',
    books: [
      'Bebek Kolik ve Ağlama',
      'Yenidoğan Sarılığı (Hiperbilirubinemi)',
      'Emzirme Teknikleri',
      'Prematüre Bebek Evde Bakım',
      'Yenidoğan Aşı Rehberi',
    ],
    style: 'Sıcak',
  },
  {
    title: 'Bebek Serisi',
    emoji: '🌱',
    books: [
      '6. Ayda Ek Gıdaya Geçiş',
      'Bebek Uyku Eğitimi',
      'Bebek Gelişim Kilometre Taşları',
      'Ateş ve Enfeksiyon Yönetimi',
    ],
    style: 'Bilimsel',
  },
  {
    title: 'Küçük Çocuk Serisi',
    emoji: '🧸',
    books: [
      'Katı Gıda ve Beslenme Sorunları',
      'Diş Çıkarma ve Ağız Sağlığı',
      'Dil Gelişimi ve İletişim',
      'Çocuk Kabızlığı ve Bağırsak Sağlığı',
    ],
    style: 'Profesyonel',
  },
];

export default function Dashboard({ onCreateEbook }: DashboardProps) {
  const [filters, setFilters] = useState<Omit<ContentGenerationParams, 'topic'>>({
    language: 'tr',
    style: 'warm',
    ageGroup: '0-1',
    visualLevel: 'balanced',
    contentLength: 'medium',
    complexity: 'intermediate',
    region: 'tr',
  });

  const [searchTopic, setSearchTopic] = useState('');
  const [selectedTopic, setSelectedTopic] = useState('');

  const handleFilterChange = useCallback((key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleCreateEbook = useCallback((topic: string) => {
    if (topic && onCreateEbook) {
      const paramsWithTopic: ContentGenerationParams = { ...filters, topic };
      onCreateEbook(paramsWithTopic, topic);
    }
  }, [filters, onCreateEbook]);

  const filteredTopics = QUICK_TOPICS.filter((quickTopic) =>
    quickTopic.toLowerCase().includes(searchTopic.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section */}
      <section className="py-12 sm:py-16 lg:py-20 border-b border-gray-200">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl">
            <h2 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-4">
              Annelere Özel
            </h2>
            <h3 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent mb-6">
              E-Kitap Üretici
            </h3>
            <p className="text-lg text-gray-600 leading-relaxed">
              Konu başlığını girin, parametreleri ayarlayın. AAP, WHO ve TND rehberlerine dayalı, 
              annelerin anlayabileceği tarzda şefkatli ve bilimsel e-kitaplar oluşturun.
            </p>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Filters Panel */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 sticky top-20">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Parametreler</h3>

              {/* Language */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🌐 Dil
                </label>
                <select
                  value={filters.language}
                  onChange={(e) => handleFilterChange('language', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="tr">Türkçe</option>
                  <option value="en">English</option>
                  <option value="de">Deutsch</option>
                  <option value="ar">العربية</option>
                  <option value="fr">Français</option>
                  <option value="es">Español</option>
                </select>
              </div>

              {/* Style */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  💭 Tarz
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'warm', label: '💗 Sıcak & Şefkatli' },
                    { value: 'scientific', label: '🔬 Bilimsel & Net' },
                    { value: 'simple', label: '✨ Çok Sade' },
                    { value: 'professional', label: '📋 Profesyonel' },
                  ].map((option) => (
                    <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="style"
                        value={option.value}
                        checked={filters.style === option.value}
                        onChange={(e) => handleFilterChange('style', e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-700">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Age Group */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  👶 Yaş Grubu
                </label>
                <div className="space-y-2">
                  {[
                    { value: '0-1', label: '🍼 Yenidoğan (0-1 ay)' },
                    { value: '1-6', label: '🌱 İlk 6 Ay (1-6 ay)' },
                    { value: '6-12', label: '🧸 6-12 Ay' },
                    { value: '1-3', label: '🚶 1-3 Yaş' },
                    { value: '3-6', label: '🎨 3-6 Yaş' },
                    { value: 'all', label: '👨‍👩‍👧 Tüm Yaş Grupları' },
                  ].map((option) => (
                    <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="ageGroup"
                        value={option.value}
                        checked={filters.ageGroup === option.value}
                        onChange={(e) => handleFilterChange('ageGroup', e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-700">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Visual Level */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🎨 Görsel Seviye
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'minimal', label: 'Minimal - Ağırlıklı metin' },
                    { value: 'balanced', label: 'Dengeli - Metin + görsel' },
                    { value: 'rich', label: 'Zengin - Her bölümde medya' },
                  ].map((option) => (
                    <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="visualLevel"
                        value={option.value}
                        checked={filters.visualLevel === option.value}
                        onChange={(e) => handleFilterChange('visualLevel', e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-700">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Content Length */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  📄 Yazı Uzunluğu
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'short', label: 'Kısa (~12 sayfa)' },
                    { value: 'medium', label: 'Orta (~18 sayfa)' },
                    { value: 'long', label: 'Uzun (~28 sayfa)' },
                  ].map((option) => (
                    <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="contentLength"
                        value={option.value}
                        checked={filters.contentLength === option.value}
                        onChange={(e) => handleFilterChange('contentLength', e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-700">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Complexity */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🔬 Karmaşıklık
                </label>
                <div className="space-y-2">
                  {[
                    { value: 'basic', label: 'Basit - Teknik terim yok' },
                    { value: 'intermediate', label: 'Orta - Standart rehber' },
                    { value: 'advanced', label: 'İleri - Tıbbi terminoloji' },
                  ].map((option) => (
                    <label key={option.value} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="radio"
                        name="complexity"
                        value={option.value}
                        checked={filters.complexity === option.value}
                        onChange={(e) => handleFilterChange('complexity', e.target.value)}
                        className="w-4 h-4"
                      />
                      <span className="text-sm text-gray-700">{option.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Region */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  🌍 Bölge
                </label>
                <select
                  value={filters.region}
                  onChange={(e) => handleFilterChange('region', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="tr">Türkiye</option>
                  <option value="de">Almanya (Türk diaspora)</option>
                  <option value="uk">İngiltere</option>
                  <option value="us">ABD</option>
                  <option value="universal">Evrensel</option>
                </select>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="lg:col-span-2">
            {/* Topic Search */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-3">
                🔍 Konu Seçin veya Yazın
              </label>
              <input
                type="text"
                placeholder="örn. Kolik, Reflü, Uyku Eğitimi, Emzirme..."
                value={searchTopic}
                onChange={(e) => setSearchTopic(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Quick Topics */}
            {filteredTopics.length > 0 && (
              <div className="mb-8">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Hızlı Erişim</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {filteredTopics.map((quickTopic) => (
                    <button
                      key={quickTopic}
                      onClick={() => setSelectedTopic(quickTopic)}
                      className={`p-3 rounded-lg text-left transition-all duration-200 ${
                        selectedTopic === quickTopic
                          ? 'bg-blue-600 text-white border-2 border-blue-700'
                          : 'bg-white border border-gray-200 text-gray-900 hover:border-blue-400'
                      }`}
                    >
                      <span className="text-sm font-medium">{quickTopic}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quick Series */}
            <div className="mb-8">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Hızlı Başlangıç Serileri</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {QUICK_SERIES.map((series) => (
                  <div
                    key={series.title}
                    className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300"
                  >
                    <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 border-b border-gray-200">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="text-3xl">{series.emoji}</span>
                        <div>
                          <h4 className="font-bold text-gray-900">{series.title}</h4>
                          <p className="text-xs text-gray-600">{series.books.length} kitap</p>
                        </div>
                      </div>
                      <span className="inline-block text-xs font-medium px-2 py-1 bg-blue-200 text-blue-900 rounded">
                        {series.style}
                      </span>
                    </div>
                    <div className="p-4">
                      <ul className="space-y-2 mb-4">
                        {series.books.map((book, idx) => (
                          <li key={idx} className="text-sm text-gray-700 flex items-start gap-2">
                            <span className="text-blue-600 mt-1">•</span>
                            <span>{book}</span>
                          </li>
                        ))}
                      </ul>
                      <button
                        onClick={() => setSelectedTopic(series.books[0])}
                        className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors duration-200 text-sm flex items-center justify-center gap-2"
                      >
                        Seriyi Keşfet
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Create Button */}
            <div className="flex gap-4">
              <button
                onClick={() => selectedTopic && handleCreateEbook(selectedTopic)}
                disabled={!selectedTopic}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-bold rounded-lg transition-all duration-200 text-lg"
              >
                📖 E-Kitap Oluştur
              </button>
              <button
                className="flex-1 px-6 py-4 bg-gray-100 hover:bg-gray-200 text-gray-900 font-bold rounded-lg transition-colors duration-200 text-lg"
              >
                📚 Uzun Kitap Modu
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
