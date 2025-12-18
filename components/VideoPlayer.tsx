
import React, { useEffect, useState, useRef } from 'react';
import { Video } from '../types';

interface VideoPlayerProps {
  playlist: Video[];
  initialIndex: number;
  onClose: () => void;
  onProgress: (minutes: number) => void;
  onBlock: (videoId: string) => void;
}

const VideoPlayer: React.FC<VideoPlayerProps> = ({ playlist, initialIndex, onClose, onProgress, onBlock }) => {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [startTime, setStartTime] = useState(Date.now());
  const [showBlockConfirm, setShowBlockConfirm] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [touchStart, setTouchStart] = useState<number | null>(null);
  const [touchEnd, setTouchEnd] = useState<number | null>(null);
  const [swipeDirection, setSwipeDirection] = useState<'up' | 'down' | null>(null);
  
  const video = playlist[currentIndex];

  // Min swipe distance for gesture detection
  const minSwipeDistance = 50;

  useEffect(() => {
    // Reset loading and start time when video changes
    setIsLoaded(false);
    const now = Date.now();
    setStartTime(now);
    
    return () => {
      const endTime = Date.now();
      const minutesWatched = (endTime - now) / (1000 * 60);
      onProgress(minutesWatched);
    };
  }, [currentIndex, onProgress]);

  const onTouchStart = (e: React.TouchEvent) => {
    setTouchEnd(null);
    setTouchStart(e.targetTouches[0].clientY);
  };

  const onTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientY);
    if (touchStart !== null) {
      const distance = touchStart - e.targetTouches[0].clientY;
      if (distance > 20) setSwipeDirection('up');
      else if (distance < -20) setSwipeDirection('down');
      else setSwipeDirection(null);
    }
  };

  const onTouchEnd = () => {
    if (!touchStart || !touchEnd) return;
    
    const distance = touchStart - touchEnd;
    const isUpSwipe = distance > minSwipeDistance;
    const isDownSwipe = distance < -minSwipeDistance;

    if (isUpSwipe && currentIndex < playlist.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else if (isDownSwipe && currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    }
    
    setSwipeDirection(null);
    setTouchStart(null);
    setTouchEnd(null);
  };

  const handleBlock = () => {
    onBlock(video.id);
    setShowBlockConfirm(false);
    // Move to next video if blocking current
    if (currentIndex < playlist.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
    } else {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black z-50 flex flex-col font-sans animate-in fade-in duration-300"
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* iOS Style Player Header */}
      <div className="p-4 flex items-center justify-between bg-black/90 backdrop-blur-xl text-white border-b border-white/10 z-10">
        <div className="flex items-center gap-4 flex-1 overflow-hidden">
          <button 
            onClick={onClose}
            className="p-3 bg-white/10 hover:bg-white/20 active:scale-90 rounded-full transition-all flex-shrink-0"
            aria-label="Close"
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="overflow-hidden">
            <h2 className="font-bold text-base truncate">{video.title}</h2>
            <p className="text-white/60 text-xs font-medium truncate">{video.channelTitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowBlockConfirm(true)}
            className="px-4 py-2 bg-red-500/20 text-red-400 rounded-full text-[11px] font-black uppercase tracking-tight hover:bg-red-500/30 transition-all border border-red-500/30"
          >
            Block
          </button>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-[#34C759]/20 text-[#34C759] rounded-full border border-[#34C759]/30 text-[10px] font-bold uppercase tracking-wider">
            <span className="animate-pulse">●</span> Safe Mode
          </div>
        </div>
      </div>
      
      {/* Iframe Container */}
      <div className="flex-1 relative bg-black flex items-center justify-center overflow-hidden">
        {/* Swipe Visual Hints */}
        {swipeDirection === 'up' && currentIndex < playlist.length - 1 && (
          <div className="absolute top-10 left-1/2 -translate-x-1/2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-white text-xs font-bold animate-bounce z-30">
            Swipe Up for Next 👆
          </div>
        )}
        {swipeDirection === 'down' && currentIndex > 0 && (
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-white text-xs font-bold animate-bounce z-30">
            Swipe Down for Prev 👇
          </div>
        )}

        {!isLoaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
             <div className="w-12 h-12 border-4 border-[#007AFF] border-t-transparent rounded-full animate-spin"></div>
             <p className="text-white/40 font-bold">Opening adventure...</p>
          </div>
        )}
        
        <iframe
          key={video.id}
          src={`https://www.youtube.com/embed/${video.id}?autoplay=1&controls=1&rel=0&modestbranding=1&fs=1&iv_load_policy=3&enablejsapi=1&origin=${window.location.origin}`}
          className={`w-full h-full border-0 transition-opacity duration-500 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}
          title={video.title}
          onLoad={() => setIsLoaded(true)}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />

        {showBlockConfirm && (
          <div className="absolute inset-0 bg-black/95 backdrop-blur-2xl flex flex-col items-center justify-center p-8 text-center animate-in fade-in zoom-in duration-200 z-40">
             <div className="text-7xl mb-6">⚠️</div>
             <h3 className="text-3xl font-black text-white mb-2">Block this Video?</h3>
             <p className="text-white/60 font-bold mb-10 max-w-sm text-lg leading-relaxed">
               This will hide the video and teach the AI to avoid it.
             </p>
             <div className="flex flex-col sm:flex-row gap-4 w-full max-w-md">
               <button 
                 onClick={() => setShowBlockConfirm(false)}
                 className="flex-1 py-5 bg-white/10 text-white rounded-2xl font-black text-lg hover:bg-white/20 transition-all"
               >
                 Go Back
               </button>
               <button 
                 onClick={handleBlock}
                 className="flex-1 py-5 bg-[#FF3B30] text-white rounded-2xl font-black text-lg shadow-xl shadow-red-500/20 active:scale-95 transition-all"
               >
                 Block Video
               </button>
             </div>
          </div>
        )}

        {/* Swipe Helper Text (visible briefly at start) */}
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 opacity-0 animate-[fade-in-out_4s_ease-in-out] pointer-events-none">
          <p className="text-white/30 text-xs font-bold uppercase tracking-widest">Swipe up for more stories</p>
        </div>
      </div>

      {/* Footer controls */}
      <div className="p-6 bg-black/90 backdrop-blur-xl flex items-center justify-between border-t border-white/5">
        <div className="text-white/40 text-[10px] font-black uppercase">
          Video {currentIndex + 1} of {playlist.length}
        </div>
        <button 
          onClick={onClose}
          className="px-8 py-4 bg-white text-black font-black rounded-2xl shadow-2xl shadow-white/10 hover:scale-105 active:scale-95 transition-all text-lg"
        >
          Done
        </button>
        <div className="w-12"></div> {/* Spacer */}
      </div>

      <style>{`
        @keyframes fade-in-out {
          0%, 100% { opacity: 0; }
          20%, 80% { opacity: 1; }
        }
      `}</style>
    </div>
  );
};

export default VideoPlayer;
