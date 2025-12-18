
import React, { useState } from 'react';
import { UserSettings, Category } from '../types';

interface ParentDashboardProps {
  settings: UserSettings;
  updateSettings: (newSettings: UserSettings) => void;
  onClose: () => void;
}

const ParentDashboard: React.FC<ParentDashboardProps> = ({ settings, updateSettings, onClose }) => {
  const [localSettings, setLocalSettings] = useState<UserSettings>(settings);
  const [keywordInput, setKeywordInput] = useState('');
  const [activeTab, setActiveTab] = useState<'limits' | 'blacklist'>('limits');

  const handleToggleCategory = (cat: Category) => {
    const updated = localSettings.activeCategories.includes(cat)
      ? localSettings.activeCategories.filter(c => c !== cat)
      : [...localSettings.activeCategories, cat];
    setLocalSettings({ ...localSettings, activeCategories: updated });
  };

  const addKeyword = () => {
    if (keywordInput.trim() && !localSettings.blockedKeywords.includes(keywordInput.trim())) {
      setLocalSettings({
        ...localSettings,
        blockedKeywords: [...localSettings.blockedKeywords, keywordInput.trim()]
      });
      setKeywordInput('');
    }
  };

  const removeKeyword = (kw: string) => {
    setLocalSettings({
      ...localSettings,
      blockedKeywords: localSettings.blockedKeywords.filter(k => k !== kw)
    });
  };

  const unblockVideo = (id: string) => {
    setLocalSettings({
      ...localSettings,
      blockedVideos: localSettings.blockedVideos.filter(v => v !== id)
    });
  };

  const saveAndExit = () => {
    updateSettings(localSettings);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-md z-[250] flex items-center justify-center p-4 font-sans text-black">
      <div className="bg-white rounded-[2.5rem] w-full max-w-2xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden border border-white/20">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-white/50 backdrop-blur-xl">
          <div>
            <h2 className="text-3xl font-black text-black">Parent Settings</h2>
            <p className="text-black/60 font-bold">Manage safety and time limits</p>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center text-xl hover:bg-slate-200 transition-all active:scale-90"
          >
            ✕
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex px-8 pt-4 gap-2">
          <button 
            onClick={() => setActiveTab('limits')}
            className={`px-6 py-2 rounded-full font-black text-sm transition-all ${activeTab === 'limits' ? 'bg-[#007AFF] text-white shadow-md' : 'bg-slate-100 text-black'}`}
          >
            Limits & Content
          </button>
          <button 
            onClick={() => setActiveTab('blacklist')}
            className={`px-6 py-2 rounded-full font-black text-sm transition-all ${activeTab === 'blacklist' ? 'bg-[#FF3B30] text-white shadow-md' : 'bg-slate-100 text-black'}`}
          >
            Blacklist & AI Learning
          </button>
        </div>

        <div className="p-8 overflow-y-auto space-y-8 flex-1">
          {activeTab === 'limits' ? (
            <>
              {/* Time Limits */}
              <section>
                <h3 className="text-xl font-black mb-4 flex items-center gap-2">
                  <span className="text-2xl">⏰</span> Daily Time Limit
                </h3>
                <div className="flex items-center gap-6">
                  <input 
                    type="range" 
                    min="5" 
                    max="120" 
                    step="5"
                    value={localSettings.dailyLimitMinutes}
                    onChange={(e) => setLocalSettings({ ...localSettings, dailyLimitMinutes: parseInt(e.target.value) })}
                    className="flex-1 h-3 bg-slate-100 rounded-full appearance-none cursor-pointer accent-[#007AFF]"
                  />
                  <span className="text-2xl font-black text-[#007AFF] min-w-[4.5rem]">{localSettings.dailyLimitMinutes}m</span>
                </div>
              </section>

              {/* Categories */}
              <section>
                <h3 className="text-xl font-black mb-4 flex items-center gap-2">
                  <span className="text-2xl">📚</span> Approved Subjects
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  {Object.values(Category).map(cat => (
                    <button
                      key={cat}
                      onClick={() => handleToggleCategory(cat)}
                      className={`px-4 py-3 rounded-2xl border-2 transition-all font-black text-left ${
                        localSettings.activeCategories.includes(cat)
                          ? 'border-[#34C759] bg-[#34C759]/10 text-[#34C759]'
                          : 'border-slate-100 bg-white text-black/40'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </section>
            </>
          ) : (
            <>
              {/* Keyword Blocking */}
              <section>
                <h3 className="text-xl font-black mb-4 flex items-center gap-2">
                  <span className="text-2xl">🚫</span> Block Types of Content
                </h3>
                <p className="text-sm text-black/60 font-bold mb-4">
                  SafeTube AI will learn to avoid these topics and similar styles.
                </p>
                <div className="flex gap-2 mb-4">
                  <input 
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && addKeyword()}
                    placeholder="e.g. Toy unboxing, Yelling..."
                    className="flex-1 px-4 py-3 bg-slate-100 rounded-xl outline-none font-bold border-2 border-transparent focus:border-[#007AFF] transition-all"
                  />
                  <button 
                    onClick={addKeyword}
                    className="px-6 py-3 bg-[#007AFF] text-white font-black rounded-xl active:scale-95 transition-all"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {localSettings.blockedKeywords.map(kw => (
                    <div key={kw} className="flex items-center gap-2 px-3 py-1.5 bg-slate-100 rounded-lg font-bold text-sm">
                      {kw}
                      <button onClick={() => removeKeyword(kw)} className="text-[#FF3B30] hover:scale-110 transition-all font-black">✕</button>
                    </div>
                  ))}
                  {localSettings.blockedKeywords.length === 0 && <p className="text-xs italic text-black/40">No keywords blocked yet.</p>}
                </div>
              </section>

              {/* Blocked Video List */}
              <section>
                <h3 className="text-xl font-black mb-4 flex items-center gap-2">
                  <span className="text-2xl">📺</span> Blocked Video IDs
                </h3>
                <div className="space-y-2 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                  {localSettings.blockedVideos.map(id => (
                    <div key={id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <span className="font-mono text-xs font-black">{id}</span>
                      <button 
                        onClick={() => unblockVideo(id)}
                        className="text-xs font-black text-[#007AFF] underline"
                      >
                        Unblock
                      </button>
                    </div>
                  ))}
                  {localSettings.blockedVideos.length === 0 && <p className="text-xs italic text-black/40">No individual videos blocked.</p>}
                </div>
              </section>
            </>
          )}

          {/* Compliance Info */}
          <section className="bg-[#F2F2F7] p-6 rounded-2xl border border-slate-200">
            <h4 className="font-black text-black mb-2 flex items-center gap-2">
              <span className="text-lg">🛡️</span> Privacy & Safety
            </h4>
            <p className="text-xs text-black/60 font-bold leading-relaxed">
              SafeTube uses on-device local storage for your preferences. We don't share your blocklists or history. Content filtering is performed by Gemini AI in real-time.
            </p>
          </section>
        </div>

        <div className="p-8 border-t border-slate-100 flex gap-4 bg-white/50 backdrop-blur-xl">
          <button 
            onClick={saveAndExit}
            className="flex-1 py-4 bg-[#007AFF] text-white rounded-2xl font-black shadow-xl shadow-[#007AFF]/20 hover:scale-[1.02] active:scale-95 transition-all text-lg"
          >
            Save Changes
          </button>
          <button 
            onClick={onClose}
            className="flex-1 py-4 bg-slate-100 text-black rounded-2xl font-black hover:bg-slate-200 transition-all text-lg"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;
