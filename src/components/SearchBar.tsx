import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, ChevronRight, Sparkles, Calculator, BookOpen, Globe, Heart, Users, Briefcase, GraduationCap, Zap } from 'lucide-react';
import { searchIndex, getPopularSearches, groupResultsByCategory, type SearchResult } from '../utils/searchIndex';
import { useLanguage } from '../i18n/LanguageContext';

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  calculator: <Calculator className="h-4 w-4 text-[#E6C76B]" />,
  guide: <BookOpen className="h-4 w-4 text-[#E6C76B]" />,
  page: <Globe className="h-4 w-4 text-[#E6C76B]" />,
  service: <Heart className="h-4 w-4 text-[#E6C76B]" />,
  blog: <Sparkles className="h-4 w-4 text-[#E6C76B]" />,
  learning: <GraduationCap className="h-4 w-4 text-[#E6C76B]" />,
  consultation: <Briefcase className="h-4 w-4 text-[#E6C76B]" />,
  portal: <Users className="h-4 w-4 text-[#E6C76B]" />,
};

const CATEGORY_LABELS: Record<string, string> = {
  calculator: 'Calculators',
  guide: 'Guides',
  page: 'Pages',
  service: 'Services',
  blog: 'Blog & Life Paths',
  learning: 'Learning',
  consultation: 'Consultations',
  portal: 'Student Portal',
};

const SECTION_ORDER = ['Core Calculators', 'Gen Z Hub', 'Consultations', 'Individual Calculators', 'Daily & Forecast', 'About & Company', 'Contact & Booking', 'Learning Guides', 'Life Path Deep Dives', 'Learning Portal', 'Account', 'Media', 'Shareable Tools', 'Calculators Hub', 'Translations'];

export function SearchBar() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('nakuli-recent-searches');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<NodeJS.Timeout | null>(null);

  // Search on query change (debounced)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      if (query.trim().length >= 2) {
        const found = searchIndex(query, 15);
        setResults(found);
        setShowDropdown(true);
      } else if (query.trim().length > 0) {
        setResults([]);
        setShowDropdown(true); // Show popular/recent
      } else {
        setResults([]);
        setShowDropdown(false);
      }
      setSelectedIndex(-1);
    }, 100);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        if (inputRef.current && !inputRef.current.contains(event.target as Node)) {
          setShowDropdown(false);
        }
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Keyboard navigation
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!showDropdown) return;
      const grouped = groupResultsByCategory(results);
      const flatResults = Object.values(grouped).flat();
      const maxIndex = flatResults.length > 0 ? flatResults.length - 1 : getDisplayItems().length - 1;
      switch (event.key) {
        case 'ArrowDown':
          event.preventDefault();
          setSelectedIndex((prev) => (prev < maxIndex ? prev + 1 : 0));
          break;
        case 'ArrowUp':
          event.preventDefault();
          setSelectedIndex((prev) => (prev > 0 ? prev - 1 : maxIndex));
          break;
        case 'Enter':
          event.preventDefault();
          handleSelect(selectedIndex);
          break;
        case 'Escape':
          setShowDropdown(false);
          inputRef.current?.blur();
          break;
      }
    }
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [showDropdown, results, selectedIndex]);

  const getDisplayItems = useCallback(() => {
    if (query.trim().length >= 2 && results.length > 0) return results;
    if (query.trim().length > 0 && results.length === 0) return [];
    // Show popular + recent when empty or short query
    const popular = getPopularSearches().slice(0, 6);
    const recent = recentSearches.slice(0, 4);
    return [...new Set([...popular, ...recent])].slice(0, 8);
  }, [query, results, recentSearches]);

  const handleSelect = (index: number) => {
    const displayItems = getDisplayItems();
    if (index < 0 || index >= displayItems.length) return;

    const selected = displayItems[index];
    let url: string;

    if (typeof selected === 'string') {
      // It's a popular/recent search term - perform actual search
      const found = searchIndex(selected, 1);
      if (found.length > 0) {
        url = found[0].url;
      } else {
        return;
      }
    } else {
      url = selected.url;
    }

    // Save to recent searches
    const searchTerm = typeof selected === 'string' ? selected : selected.title;
    const updatedRecent = [searchTerm, ...recentSearches.filter((s) => s !== searchTerm)].slice(0, 6);
    setRecentSearches(updatedRecent);
    localStorage.setItem('nakuli-recent-searches', JSON.stringify(updatedRecent));

    // Navigate
    window.location.href = url;
    setShowDropdown(false);
    setQuery('');
    inputRef.current?.blur();
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(e.target.value);
    setShowDropdown(true);
    setSelectedIndex(-1);
  };

  const handleFocus = () => {
    if (query.trim().length >= 2) {
      setShowDropdown(true);
    } else {
      setResults([]);
      setShowDropdown(true);
    }
  };

  const handleClear = () => {
    setQuery('');
    setResults([]);
    setSelectedIndex(-1);
    inputRef.current?.focus();
  };

  const displayItems = getDisplayItems();
  const groupedResults = groupResultsByCategory(results);

  // Build flat array for keyboard navigation
  const flatResults = Object.values(groupedResults).flat();

  return (
    <div className="relative w-full max-w-md mx-auto md:max-w-lg xl:max-w-xl">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
          placeholder={t('Search calculators, guides, services...')}
          className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#111B2D] border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-[#E6C76B] focus:ring-1 focus:ring-[#E6C76B] transition"
          autoComplete="off"
          aria-label={t('Search numerology tools and guides')}
          aria-expanded={showDropdown}
          aria-controls="search-results"
          role="combobox"
        />
        {query && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-200 transition"
            aria-label={t('Clear search')}
          >
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      {showDropdown && (
        <div
          ref={dropdownRef}
          id="search-results"
          className="absolute top-full left-0 right-0 mt-2 w-full rounded-2xl border border-[#C59B27]/30 bg-[#0F172A] shadow-2xl z-50 overflow-hidden animate-fade-in max-h-[65vh] overflow-y-auto"
          role="listbox"
        >
          {/* Results with matches - Categorized */}
          {query.trim().length >= 2 && results.length > 0 && (
            <div className="p-2">
              {SECTION_ORDER.map((section) => {
                const sectionResults = results.filter((r) => r.section === section);
                if (sectionResults.length === 0) return null;
                return (
                  <div key={section} className="mb-3">
                    <p className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#E6C76B]/70 flex items-center gap-2">
                      <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                      {section}
                    </p>
                    {sectionResults.map((result, _idx) => (
                      <button
                        key={`${section}-${result.url}`}
                        type="button"
                        onClick={() => {
                          const flatIdx = flatResults.findIndex((r) => r.url === result.url);
                          handleSelect(flatIdx);
                        }}
                        onMouseEnter={() => {
                          const flatIdx = flatResults.findIndex((r) => r.url === result.url);
                          setSelectedIndex(flatIdx);
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-xl transition flex items-center gap-3 ${
                          flatResults[selectedIndex]?.url === result.url
                            ? 'bg-[#C59B27]/20 text-white'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                        role="option"
                        aria-selected={flatResults[selectedIndex]?.url === result.url}
                      >
                        <span className="flex-shrink-0" aria-hidden="true">{result.icon}</span>
                        {CATEGORY_ICONS[result.category]}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{result.title}</p>
                          <p className="text-xs text-slate-500 truncate capitalize">{CATEGORY_LABELS[result.category]}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-500 flex-shrink-0" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                );
              })}

              {/* Fallback for any results not in SECTION_ORDER */}
              {(() => {
                const covered = new Set(SECTION_ORDER);
                const otherResults = results.filter((r) => !covered.has(r.section || ''));
                if (otherResults.length === 0) return null;
                return (
                  <div key="other" className="mb-3">
                    <p className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#E6C76B]/70 flex items-center gap-2">
                      <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                      Other Results
                    </p>
                    {otherResults.map((result, _idx) => (
                      <button
                        key={`other-${result.url}`}
                        type="button"
                        onClick={() => {
                          const flatIdx = flatResults.findIndex((r) => r.url === result.url);
                          handleSelect(flatIdx);
                        }}
                        onMouseEnter={() => {
                          const flatIdx = flatResults.findIndex((r) => r.url === result.url);
                          setSelectedIndex(flatIdx);
                        }}
                        className={`w-full text-left px-3 py-2.5 rounded-xl transition flex items-center gap-3 ${
                          flatResults[selectedIndex]?.url === result.url
                            ? 'bg-[#C59B27]/20 text-white'
                            : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                        }`}
                        role="option"
                        aria-selected={flatResults[selectedIndex]?.url === result.url}
                      >
                        <span className="flex-shrink-0" aria-hidden="true">{result.icon}</span>
                        {CATEGORY_ICONS[result.category]}
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{result.title}</p>
                          <p className="text-xs text-slate-500 truncate capitalize">{CATEGORY_LABELS[result.category]}</p>
                        </div>
                        <ChevronRight className="h-4 w-4 text-slate-500 flex-shrink-0" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                );
              })()}
            </div>
          )}

          {/* No results but query entered */}
          {query.trim().length >= 2 && results.length === 0 && (
            <div className="p-6 text-center text-slate-500 text-sm">
              <Sparkles className="h-10 w-10 mx-auto text-[#E6C76B]/50 mb-3" aria-hidden="true" />
              <p className="font-medium text-slate-300">{t('No results found for')}</p>
              <p className="font-medium text-[#E6C76B] mt-1">"{query}"</p>
              <p className="mt-3 text-xs text-slate-500">{t('Try different keywords or browse popular searches below')}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {getPopularSearches().slice(0, 6).map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => {
                      const found = searchIndex(term, 1);
                      if (found.length > 0) window.location.href = found[0].url;
                    }}
                    className="px-3 py-1.5 text-xs rounded-full border border-[#C59B27]/30 bg-[#111B2D] text-slate-300 hover:bg-[#C59B27]/20 hover:text-[#E6C76B] transition"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Popular & Recent Searches */}
          {(query.trim().length < 2 || results.length === 0) && displayItems.length > 0 && (
            <div className="p-2 border-t border-[#C59B27]/20">
              <p className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#E6C76B]/70">
                {query.trim() ? t('Popular Searches') : t('Quick Access')}
              </p>
              {displayItems.map((item, idx) => {
                const isPopular = getPopularSearches().includes(typeof item === 'string' ? item : '');
                return (
                  <button
                    key={typeof item === 'string' ? item : item.title}
                    type="button"
                    onClick={() => handleSelect(idx)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`w-full text-left px-3 py-2.5 rounded-xl transition flex items-center gap-3 ${
                      selectedIndex === idx
                        ? 'bg-[#C59B27]/20 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                    role="option"
                    aria-selected={selectedIndex === idx}
                  >
                    <span className="flex-shrink-0" aria-hidden="true">
                      {isPopular ? '🔥' : '🕐'}
                    </span>
                    <Sparkles className="h-4 w-4 text-[#E6C76B]/70 flex-shrink-0" aria-hidden="true" />
                    <span className="font-medium truncate">
                      {typeof item === 'string' ? item : item.title}
                    </span>
                    {typeof item === 'string' && (
                      <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded bg-[#E6C76B]/20 text-[#E6C76B] font-semibold">
                        {t('Popular')}
                      </span>
                    )}
                    <ChevronRight className="h-4 w-4 text-slate-500 flex-shrink-0 ml-auto" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          )}

          {/* Footer hint */}
          <div className="px-3 py-2 border-t border-[#C59B27]/10">
            <p className="text-center text-[11px] text-slate-500">
              {t('Press Enter to open • Esc to close')}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

// Export a simpler version for mobile/header use
export function CompactSearchBar() {
  const { t } = useLanguage();
  const [query, setQuery] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length >= 2) {
      const found = searchIndex(query, 1);
      if (found.length > 0) {
        window.location.href = found[0].url;
        setQuery('');
        setShowDropdown(false);
      }
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative w-full max-w-xs">
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setShowDropdown(e.target.value.length >= 2);
        }}
        onFocus={() => setShowDropdown(query.length >= 2)}
        onBlur={() => setTimeout(() => setShowDropdown(false), 200)}
        placeholder={t('Search...')}
        className="w-full pl-9 pr-9 py-1.5 rounded-xl bg-[#111B2D] border border-slate-700 text-slate-100 placeholder-slate-500 text-xs focus:outline-none focus:border-[#E6C76B] transition"
        autoComplete="off"
        aria-label={t('Search numerology tools')}
      />
      {showDropdown && query.length >= 2 && (
        <div className="absolute top-full left-0 right-0 mt-1 rounded-xl border border-[#C59B27]/30 bg-[#0F172A] shadow-lg z-50 max-h-60 overflow-y-auto">
          {searchIndex(query, 8).map((result) => (
            <a
              key={result.url}
              href={result.url}
              className="block px-3 py-2 text-xs text-slate-300 hover:bg-slate-800 hover:text-white flex items-center gap-2"
            >
              <span aria-hidden="true">{result.icon}</span>
              <span className="truncate">{result.title}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-[#C59B27]/20 text-[#E6C76B] font-medium capitalize">
                {CATEGORY_LABELS[result.category]?.toLowerCase() || result.category}
              </span>
            </a>
          ))}
          {searchIndex(query, 8).length === 0 && (
            <div className="px-3 py-3 text-center text-slate-500 text-xs">
              No results for "{query}"
            </div>
          )}
        </div>
      )}
    </form>
  );
}