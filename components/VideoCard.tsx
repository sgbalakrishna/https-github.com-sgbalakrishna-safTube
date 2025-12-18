
import React from 'react';
import { Video } from '../types';

interface VideoCardProps {
  video: Video;
  onClick: (video: Video) => void;
}

const VideoCard: React.FC<VideoCardProps> = ({ video, onClick }) => {
  return (
    <button 
      onClick={() => onClick(video)}
      className="flex flex-col text-left bg-white rounded-[1.5rem] shadow-sm hover:shadow-xl transition-all duration-300 group overflow-hidden border border-[#C6C6C8]/30 active:scale-[0.98]"
    >
      <div className="relative aspect-video overflow-hidden">
        <img 
          src={video.thumbnail} 
          alt={video.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-md text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md">
          {video.duration}
        </div>
        {video.isCalm && (
          <div className="absolute top-2 left-2 bg-emerald-500/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
            CALM
          </div>
        )}
      </div>
      <div className="p-4 bg-white flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-black text-[17px] text-black leading-tight line-clamp-2 mb-1">{video.title}</h3>
          <p className="text-[13px] text-black font-bold opacity-70">{video.channelTitle}</p>
        </div>
        <div className="mt-3">
          <span className="inline-block px-2.5 py-1 bg-[#F2F2F7] text-[#007AFF] text-[11px] rounded-full font-black uppercase tracking-wider">
            {video.category}
          </span>
        </div>
      </div>
    </button>
  );
};

export default VideoCard;
