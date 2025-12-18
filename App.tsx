
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Category, Video, UserSettings, UserPreferences, UserProfile } from './types';
import { INITIAL_WHITESPACE_VIDEOS, INITIAL_PREFERENCES } from './constants';
import VideoCard from './components/VideoCard';
import VideoPlayer from './components/VideoPlayer';
import ParentDashboard from './components/ParentDashboard';
import Onboarding from './components/Onboarding';
import { searchSafeVideos } from './services/geminiService';

const App: React.FC = () => {
  // --- Initialization ---
  const [settings, setSettings] = useState<UserSettings>(() => {
    const saved = localStorage.getItem('bloom_settings');
    if (saved) {
      const parsed = JSON.parse(saved);
      if (!parsed.blockedKeywords) parsed.blockedKeywords = [];
      if (!parsed.watchHistory) parsed.watchHistory = [];
      return parsed;
    }
    return {
      dailyLimitMinutes: 30,
      remainingMinutes: 30,
      lastResetDate: new Date().toLocaleDateString(),
      parentPin: '1234',
      blockedVideos: [],
      blockedKeywords: [],
      watchHistory: [],
      activeCategories: Object.values(Category),
      preferences: INITIAL_PREFERENCES,
    };
  });

  const [activeCategory, setActiveCategory] = useState<Category | 'All' | 'Search' | 'For You'>('All');
  const [playingIndex, setPlayingIndex] = useState<number | null>(null);
  const [isParentMode, setIsParentMode] = useState(false);
  const [showPinEntry, setShowPinEntry] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [timeWarning, setTimeWarning] = useState(false);
  
  // Search & Recommendations State
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchResults, setSearchResults] = useState<Video[]>([]);
  const [recommendations, setRecommendations] = useState<Video[]>([]);
  const [isLoadingRecs, setIsLoadingRecs] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Persistence
  useEffect(() => {
    localStorage.setItem('bloom_settings', JSON.stringify(settings));
  }, [settings]);

  // Fetch Recommendations based on history
  const fetchRecommendations = useCallback(async () => {
    if (settings.watchHistory.length === 0 || isLoadingRecs) return;
    setIsLoadingRecs(true);
    try {
      const recs = await searchSafeVideos("", settings, true);
      setRecommendations(recs);
    } catch (err) {
      console.error("Failed to fetch recommendations", err);
    } finally {
      setIsLoadingRecs(false);
    }
  }, [settings.watchHistory, isLoadingRecs, settings]);

  // Initial fetch for recommendations if history exists
  useEffect(() => {
    if (settings.watchHistory.length > 0 && recommendations.length === 0) {
      fetchRecommendations();
    }
  }, [settings.watchHistory, recommendations.length, fetchRecommendations]);

  // --- Handlers ---
  const handleOnboardingComplete = (prefs: UserPreferences, profile?: UserProfile) => {
    setSettings(s => ({ ...s, preferences: prefs, userProfile: profile }));
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === settings.parentPin) {
      setIsParentMode(true);
      setShowPinEntry(false);
      setPinInput('');
    } else {
      alert("Please try again!");
      setPinInput('');
    }
  };

  const updateRemainingTime = useCallback((minutes: number) => {
    setSettings(prev => ({
      ...prev,
      remainingMinutes: Math.max(0, prev.remainingMinutes - minutes)
    }));
  }, []);

  const triggerSearch = async (query: string) => {
    if (!query.trim() || isSearching) return;
    
    setSearchQuery(query);
    setIsSearching(true);
    setActiveCategory('Search');
    
    try {
      const results = await searchSafeVideos(query, settings);
      setSearchResults(results);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSearching(false);
    }
  };

  const clearSearch = () => {
    setSearchQuery('');
    setSearchResults([]);
    setActiveCategory('All');
  };

  const recordWatch = (index: number) => {
    const video = displayVideos[index];
    if (video) {
      setSettings(prev => ({
        ...prev,
        watchHistory: [...prev.watchHistory.slice(-19), video.title] // Keep last 20 titles
      }));
      setPlayingIndex(index);
    }
  };

  const blockVideo = (videoId: string) => {
    setSettings(prev => ({
      ...prev,
      blockedVideos: [...prev.blockedVideos, videoId]
    }));
    // Note: VideoPlayer internally moves index, so we don't necessarily reset setPlayingIndex(null) here unless playlist empty
    setSearchResults(prev => prev.filter(v => v.id !== videoId));
    setRecommendations(prev => prev.filter(v => v.id !== videoId));
  };

  useEffect(() => {
    const timer = setInterval(() => {
      if (playingIndex !== null && settings.remainingMinutes > 0) {
        updateRemainingTime(1/60);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [playingIndex, settings.remainingMinutes, updateRemainingTime]);

  useEffect(() => {
    if (settings.remainingMinutes <= 0 && playingIndex !== null) {
      setPlayingIndex(null);
      setTimeWarning(true);
    }
  }, [settings.remainingMinutes, playingIndex]);

  // --- Filtered Content ---
  const displayVideos = (() => {
    let list: Video[] = [];
    if (activeCategory === 'Search') list = searchResults;
    else if (activeCategory === 'For You') list = recommendations;
    else if (activeCategory === 'All') {
      list = recommendations.length > 0 ? [...recommendations, ...INITIAL_WHITESPACE_VIDEOS] : INITIAL_WHITESPACE_VIDEOS;
    } else {
      list = INITIAL_WHITESPACE_VIDEOS.filter(v => v.category === activeCategory);
    }

    return list
      .filter(v => !settings.blockedVideos.includes(v.id))
      .filter(v => {
        const activeMatch = settings.activeCategories.includes(v.category);
        return activeMatch;
      });
  })();

  const quickSearches = [
    { label: "🏰 Disney", query: "Disney Junior verified" },
    { label: "🐘 Stories", query: "Panchatantra moral stories" },
    { label: "🪘 Regional", query: `${settings.preferences.language} verified educational stories` },
  ];

  if (!settings.preferences.hasCompletedOnboarding) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className="min-h-screen bg-[#F2F2F7] selection:bg-[#007AFF]/20 pb-12 font-sans text-black">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-[#F2F2F7]/80 backdrop-blur-xl px-6 pt-12 pb-4">
        <div className="max-w-7xl mx-auto space-y-4">
          <div className="flex items-center justify-between">
            <h1 className="text-4xl font-extrabold text-black tracking-tight">SafeTube</h1>
            <div className="flex items-center gap-3">
              <div className={`px-4 py-2 rounded-full font-bold text-sm ${settings.remainingMinutes < 5 ? 'bg-red-100 text-red-500' : 'bg-[#007AFF]/20 text-[#007AFF]'}`}>
                {Math.ceil(settings.remainingMinutes)} min
              </div>
              
              {/* Profile Avatar */}
              {settings.userProfile && (
                <img 
                  src={settings.userProfile.picture} 
                  alt={settings.userProfile.name} 
                  className="w-10 h-10 rounded-full border border-[#C6C6C8] shadow-sm"
                />
              )}

              <button 
                onClick={() => setShowPinEntry(true)}
                className="w-10 h-10 bg-white rounded-full shadow-sm border border-[#C6C6C8] flex items-center justify-center text-lg active:scale-90 transition-all"
                aria-label="Parent Settings"
              >
                ⚙️
              </button>
            </div>
          </div>

          {/* Search Bar */}
          <form onSubmit={(e) => { e.preventDefault(); triggerSearch(searchQuery); }} className="relative">
            <input 
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for magic..."
              className="w-full py-3 px-11 bg-[#C6C6C8]/40 rounded-xl text-lg font-bold text-black outline-none placeholder:text-slate-600 focus:bg-white focus:ring-2 focus:ring-[#007AFF]/20 transition-all"
            />
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg grayscale opacity-70">🔍</span>
            {searchQuery && <button type="button" onClick={clearSearch} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-black text-black">Cancel</button>}
          </form>

          {/* Quick Filter Pills */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {quickSearches.map((qs) => (
              <button
                key={qs.label}
                onClick={() => triggerSearch(qs.query)}
                className="px-4 py-1.5 bg-white border border-[#C6C6C8] rounded-full text-sm font-black text-black hover:bg-[#007AFF] hover:text-white transition-all shadow-sm"
              >
                {qs.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Grid */}
      <main className="max-w-7xl mx-auto px-6 pt-6">
        <div className="flex gap-4 overflow-x-auto no-scrollbar pb-6">
          <button
            onClick={() => {
              setActiveCategory('All');
              setSearchResults([]);
              setSearchQuery('');
            }}
            className={`px-5 py-2.5 rounded-full font-black text-base transition-all ${activeCategory === 'All' ? 'bg-[#007AFF] text-white shadow-lg' : 'bg-white text-black border border-[#C6C6C8]'}`}
          >
            Home
          </button>
          {settings.watchHistory.length > 0 && (
            <button
              onClick={() => setActiveCategory('For You')}
              className={`px-5 py-2.5 rounded-full font-black text-base transition-all ${activeCategory === 'For You' ? 'bg-purple-500 text-white shadow-lg' : 'bg-white text-black border border-[#C6C6C8]'}`}
            >
              For You ✨
            </button>
          )}
          {settings.activeCategories.map(cat => (
            <button
              key={cat}
              onClick={() => {
                setActiveCategory(cat);
                setSearchResults([]);
                setSearchQuery('');
              }}
              className={`px-5 py-2.5 rounded-full font-black text-base whitespace-nowrap transition-all ${activeCategory === cat ? 'bg-[#34C759] text-white shadow-lg' : 'bg-white text-black border border-[#C6C6C8]'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {isSearching || isLoadingRecs ? (
          <div className="flex flex-col items-center justify-center py-24 text-center space-y-4">
            <div className="relative w-20 h-20">
              <div className="absolute inset-0 border-4 border-[#007AFF]/20 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin"></div>
            </div>
            <div>
              <h2 className="text-2xl font-black text-black">{isSearching ? "Searching..." : "Personalizing..."}</h2>
              <p className="text-black font-bold mt-1 opacity-80">Only verified available videos will be shown.</p>
            </div>
          </div>
        ) : displayVideos.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
            {displayVideos.map((video, idx) => (
              <VideoCard 
                key={`${video.id}-${idx}`} 
                video={video} 
                onClick={() => recordWatch(idx)}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-3xl border-2 border-dashed border-[#C6C6C8]">
             <div className="text-6xl mb-4">🌟</div>
             <h2 className="text-xl font-black text-black">Start Your Adventure</h2>
             <p className="text-black font-bold px-12 opacity-80">Search for "Stories" or your favorite character!</p>
          </div>
        )}
      </main>

      {/* Modals */}
      {playingIndex !== null && (
        <VideoPlayer 
          playlist={displayVideos}
          initialIndex={playingIndex}
          onClose={() => setPlayingIndex(null)} 
          onProgress={updateRemainingTime}
          onBlock={blockVideo}
        />
      )}
      
      {isParentMode && (
        <ParentDashboard 
          settings={settings} 
          updateSettings={setSettings} 
          onClose={() => setIsParentMode(false)} 
        />
      )}
      
      {showPinEntry && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200] flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 w-full max-w-sm shadow-2xl text-center animate-in slide-in-from-bottom-10">
            <h2 className="text-2xl font-black text-black mb-1">Parent Lock</h2>
            <p className="text-black font-bold opacity-60 mb-8">Enter PIN to manage settings</p>
            <form onSubmit={handlePinSubmit} className="space-y-6">
              <input 
                type="password"
                inputMode="numeric"
                maxLength={4}
                autoFocus
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full text-center text-4xl tracking-widest p-4 bg-[#F2F2F7] rounded-2xl border-2 border-transparent focus:border-[#007AFF] transition-all text-black font-black"
                placeholder="****"
              />
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowPinEntry(false)} className="flex-1 py-4 bg-[#F2F2F7] text-black font-black rounded-2xl">Cancel</button>
                <button type="submit" className="flex-1 py-4 bg-[#007AFF] text-white font-black rounded-2xl">Open</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {timeWarning && (
        <div className="fixed inset-0 bg-[#FF9500] z-[300] flex flex-col items-center justify-center p-8 text-center text-white">
          <div className="text-[10rem] mb-6">🌙</div>
          <h2 className="text-5xl font-extrabold mb-4">Screen Break</h2>
          <p className="text-xl font-bold max-w-xs mb-12">Time to rest your eyes and go explore the real world!</p>
          <button onClick={() => setTimeWarning(false)} className="px-12 py-5 bg-white text-[#FF9500] text-2xl font-black rounded-2xl shadow-xl active:scale-95 transition-all">Okay!</button>
        </div>
      )}
    </div>
  );
};

export default App;
