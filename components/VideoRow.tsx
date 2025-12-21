
import React, { useRef, useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, PlayCircle, Lock, Plus, Check } from 'lucide-react';
import { Video } from '../types';

interface VideoRowProps {
  title: string;
  videos: Video[];
  isLarge?: boolean;
  onVideoClick: (video: Video) => void;
}

export const VideoRow: React.FC<VideoRowProps> = ({ title, videos, isLarge = false, onVideoClick }) => {
  const rowRef = useRef<HTMLDivElement>(null);
  const [myList, setMyList] = useState<string[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('lumen_mylist');
    if (saved) setMyList(JSON.parse(saved));
  }, []);

  const toggleMyList = (e: React.MouseEvent, videoId: string) => {
    e.stopPropagation();
    let newList;
    if (myList.includes(videoId)) {
      newList = myList.filter(id => id !== videoId);
    } else {
      newList = [...myList, videoId];
    }
    setMyList(newList);
    localStorage.setItem('lumen_mylist', JSON.stringify(newList));
    window.dispatchEvent(new Event('mylist_updated'));
  };

  const scroll = (direction: 'left' | 'right') => {
    if (rowRef.current) {
      const { current } = rowRef;
      const scrollAmount = direction === 'left' ? -current.clientWidth / 1.5 : current.clientWidth / 1.5;
      current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if (videos.length === 0) return null;

  return (
    <div className="py-6 px-4 md:px-8 group/row">
      <h2 className="text-xl md:text-2xl font-bold text-gray-100 mb-4 hover:text-amber-500 transition-colors cursor-pointer flex items-center gap-2">
        {title}
        <span className="text-xs text-amber-500 opacity-0 group-hover/row:opacity-100 transition-opacity font-normal">Explorar mais &gt;</span>
      </h2>
      
      <div className="relative group">
        <button 
          onClick={() => scroll('left')}
          className="absolute left-0 top-0 bottom-0 z-40 bg-black/60 hover:bg-black/80 w-12 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-r-md"
        >
          <ChevronLeft className="w-8 h-8 text-white" />
        </button>

        <div 
          ref={rowRef}
          className="flex space-x-4 overflow-x-scroll no-scrollbar py-4 px-2 scroll-smooth"
        >
          {videos.map((video) => (
            <div 
              key={video.id}
              onClick={() => onVideoClick(video)}
              className={`flex-none relative cursor-pointer transition-all duration-300 ease-out hover:scale-110 z-0 hover:z-20 ${isLarge ? 'w-[200px] md:w-[320px]' : 'w-[180px] md:w-[300px]'}`}
            >
              <div className="relative group/card overflow-hidden rounded-md shadow-xl border border-transparent hover:border-amber-500/50">
                  <img
                    src={video.thumbnailUrl}
                    alt={video.title}
                    className={`w-full object-cover transition-transform duration-500 group-hover/card:scale-105 ${isLarge ? 'h-[300px] md:h-[480px]' : 'aspect-video'}`}
                  />
                  
                  {/* Premium Badge */}
                  {video.isPremium && (
                      <div className="absolute top-2 right-2 bg-gradient-to-r from-amber-600 to-amber-400 text-black text-[10px] font-black px-2 py-0.5 rounded shadow-lg flex items-center gap-1 z-20">
                          <Lock className="w-3 h-3" /> PREMIUM
                      </div>
                  )}

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                     <div className="flex items-center justify-between mb-2">
                        <div className="flex gap-2">
                           <PlayCircle className="w-10 h-10 text-white hover:text-amber-400 transition-colors" />
                           <button 
                              onClick={(e) => toggleMyList(e, video.id)}
                              className="bg-white/10 hover:bg-white/20 backdrop-blur-md p-2 rounded-full transition-colors border border-white/20"
                           >
                              {myList.includes(video.id) ? <Check className="w-5 h-5 text-green-400" /> : <Plus className="w-5 h-5 text-white" />}
                           </button>
                        </div>
                     </div>
                     <p className="text-xs font-bold text-white truncate">{video.title}</p>
                     <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] text-green-400 font-bold">98% Relevante</span>
                        <span className="text-[10px] text-gray-300 border border-gray-600 px-1 rounded uppercase">{video.duration}</span>
                     </div>
                  </div>
              </div>
            </div>
          ))}
        </div>

        <button 
          onClick={() => scroll('right')}
          className="absolute right-0 top-0 bottom-0 z-40 bg-black/60 hover:bg-black/80 w-12 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-l-md"
        >
          <ChevronRight className="w-8 h-8 text-white" />
        </button>
      </div>
    </div>
  );
};
