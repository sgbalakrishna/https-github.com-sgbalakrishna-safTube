
import React, { useState, useEffect } from 'react';
import { UserPreferences, Category, UserProfile } from '../types';

interface OnboardingProps {
  onComplete: (prefs: UserPreferences, profile?: UserProfile) => void;
}

const LANGUAGES = [
  'English', 'Mandarin Chinese', 'Hindi', 'Spanish', 'French', 
  'Modern Standard Arabic', 'Bengali', 'Portuguese', 'Russian', 'Urdu', 
  'Indonesian', 'German', 'Japanese', 'Nigerian Pidgin', 'Marathi', 
  'Telugu', 'Turkish', 'Tamil', 'Yue Chinese', 'Vietnamese', 
  'Tagalog', 'Wu Chinese', 'Korean', 'Iranian Persian', 'Hausa', 
  'Swahili', 'Javanese', 'Italian', 'Punjabi', 'Kannada', 
  'Gujarati', 'Thai', 'Amharic', 'Bhojpuri', 'Southern Min', 
  'Jin Chinese', 'Yoruba', 'Hakka Chinese', 'Burmese', 'Maithili', 
  'Uzbek', 'Sindhi', 'Oromo', 'Pashto', 'Romanian', 
  'Azerbaijani', 'Dutch', 'Kurdish', 'Magahi', 'Zulu'
].sort();

const INTERESTS = Object.values(Category);

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0); // Start at 0 for Login
  const [prefs, setPrefs] = useState<UserPreferences>({
    language: 'English',
    location: '',
    interests: [],
    hasCompletedOnboarding: false,
  });
  const [profile, setProfile] = useState<UserProfile | undefined>();

  // Initialize Google Sign-In
  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).google) {
      (window as any).google.accounts.id.initialize({
        client_id: "774136611580-placeholder-client-id.apps.googleusercontent.com", // Placeholder
        callback: handleCredentialResponse,
      });
    }
  }, []);

  const handleCredentialResponse = (response: any) => {
    // Decoding JWT (simulated for front-end demo since we don't have a library to parse it)
    // In a real app, you'd send this to backend or use a library like jwt-decode
    const base64Url = response.credential.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));

    const data = JSON.parse(jsonPayload);
    setProfile({
      name: data.name,
      email: data.email,
      picture: data.picture,
      isConnected: true
    });
    setStep(1); // Move to next step after login
  };

  const nextStep = () => setStep(s => s + 1);
  const prevStep = () => setStep(s => s - 1);

  const toggleInterest = (interest: Category) => {
    setPrefs(p => ({
      ...p,
      interests: p.interests.includes(interest)
        ? p.interests.filter(i => i !== interest)
        : [...p.interests, interest]
    }));
  };

  const handleFinish = () => {
    onComplete({ ...prefs, hasCompletedOnboarding: true }, profile);
  };

  return (
    <div className="fixed inset-0 bg-[#F2F2F7] z-[300] flex flex-col p-6 font-sans text-black overflow-hidden">
      <div className="max-w-md mx-auto w-full flex-1 flex flex-col pt-12 min-h-0">
        
        {step === 0 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 flex-1 flex flex-col justify-center text-center">
            <div className="mb-8 flex justify-center">
              <div className="w-24 h-24 bg-white rounded-3xl shadow-xl flex items-center justify-center text-5xl">📺</div>
            </div>
            <h1 className="text-4xl font-black text-black tracking-tight mb-2">Connect YouTube</h1>
            <p className="text-black text-xl font-bold opacity-70 mb-12 px-4">
              Connect your account to sync favorites and help SafeTube AI learn what your family loves.
            </p>
            
            <div className="space-y-4">
              <button 
                onClick={() => {
                  // If standard GSI button fails to render, we trigger it manually or simulate
                  if ((window as any).google) {
                    (window as any).google.accounts.id.prompt();
                  } else {
                    // Simulation for environment without external JS loading
                    handleCredentialResponse({ credential: "header.eyJuYW1lIjoiUGFyZW50IiwicGljdHVyZSI6Imh0dHBzOi8vYXZhdGFycy5naXRodWJ1c2VyY29udGVudC5jb20vdS8xP3Y9NCIsImVtYWlsIjoicGFyZW50QGV4YW1wbGUuY29tIn0.signature" });
                  }
                }}
                className="w-full py-5 bg-white border border-[#C6C6C8] text-black font-black text-xl rounded-2xl flex items-center justify-center gap-3 shadow-sm active:scale-95 transition-all"
              >
                <img src="https://www.google.com/favicon.ico" className="w-6 h-6" alt="G" />
                Sign in with Google
              </button>
              
              <button 
                onClick={() => setStep(1)}
                className="w-full py-5 text-black/40 font-black text-lg active:scale-95 transition-all"
              >
                Skip for now
              </button>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="flex-1 flex flex-col min-h-0 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h1 className="text-4xl font-black text-black tracking-tight mb-2">Welcome{profile ? `, ${profile.name.split(' ')[0]}` : ''}!</h1>
            <p className="text-black text-xl font-bold opacity-70 mb-8">Choose your preferred language for magic stories.</p>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3 no-scrollbar pb-8">
              {LANGUAGES.map(lang => (
                <button
                  key={lang}
                  onClick={() => setPrefs({ ...prefs, language: lang })}
                  className={`w-full p-5 rounded-2xl text-left text-xl font-black transition-all border-2 ${
                    prefs.language === lang 
                      ? 'bg-white border-[#007AFF] shadow-md ring-2 ring-[#007AFF]/10 text-black' 
                      : 'bg-white border-transparent text-black opacity-80'
                  }`}
                >
                  {lang} {prefs.language === lang && <span className="float-right text-[#007AFF]">✓</span>}
                </button>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            <h1 className="text-4xl font-black text-black tracking-tight mb-2">Where are you?</h1>
            <p className="text-black text-xl font-bold opacity-70 mb-12">Help us find stories near you.</p>
            <div className="bg-white rounded-2xl p-2 border-2 border-transparent focus-within:border-[#007AFF] shadow-sm mb-6 transition-all">
              <input
                type="text"
                placeholder="City or Country (Optional)"
                className="w-full p-4 text-xl outline-none text-black font-bold"
                value={prefs.location}
                onChange={e => setPrefs({...prefs, location: e.target.value})}
              />
            </div>
            <p className="text-sm text-black font-bold px-2 italic opacity-60">We use this only to suggest local cultural stories.</p>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-right-4 duration-500 flex-1 flex flex-col min-h-0">
            <h1 className="text-4xl font-black text-black tracking-tight mb-2">Interests</h1>
            <p className="text-black text-xl font-bold opacity-70 mb-8">What does your little one love?</p>
            <div className="flex-1 overflow-y-auto pr-2 pb-8 no-scrollbar grid grid-cols-2 gap-3">
              {INTERESTS.map(interest => (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  className={`p-5 rounded-2xl text-left font-black transition-all border-2 flex flex-col gap-2 ${
                    prefs.interests.includes(interest)
                      ? 'bg-white border-[#007AFF] shadow-md text-black'
                      : 'bg-white border-transparent text-black opacity-80'
                  }`}
                >
                  <span className="text-2xl">
                    {interest === Category.READING && '📚'}
                    {interest === Category.MATH && '🔢'}
                    {interest === Category.DIY && '🛠️'}
                    {interest === Category.CRAFTS && '🎨'}
                    {interest === Category.MUSIC && '🎵'}
                    {interest === Category.SCIENCE && '🧪'}
                  </span>
                  <span className="text-lg">{interest}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {step > 0 && (
          <div className="mt-auto pb-12 pt-6 flex gap-4 bg-[#F2F2F7] shadow-[0_-10px_20px_#F2F2F7]">
            {step > 1 && (
              <button 
                onClick={prevStep}
                className="p-5 bg-[#E5E5EA] text-black rounded-2xl font-black text-xl active:scale-95 transition-all"
              >
                Back
              </button>
            )}
            <button 
              onClick={step === 3 ? handleFinish : nextStep}
              className="flex-1 p-5 bg-[#007AFF] text-white rounded-2xl font-black text-xl shadow-xl shadow-blue-200 active:scale-95 transition-all"
            >
              {step === 3 ? "Let's Play!" : "Continue"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Onboarding;
