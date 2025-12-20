import React, { useState } from 'react';
import { X, Lock, CreditCard, Loader } from 'lucide-react';
import { Video } from '../types';
import { startCheckout } from '../services/stripeService';
import { STRIPE_PRICES } from '../constants';

interface VideoPlayerModalProps {
  video: Video | null;
  onClose: () => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({ video, onClose }) => {
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  
  if (!video) return null;

  const getYouTubeEmbedUrl = (url: string) => {
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const match = url.match(regExp);
      const videoId = (match && match[2].length === 11) ? match[2] : null;
      if (videoId) {
          return `https://www.youtube.com/embed/${videoId}?autoplay=1&modestbranding=1&rel=0`;
      }
      return url.includes('embed') ? url : url; 
  };

  const isYouTube = video.videoUrl.includes('youtube.com') || video.videoUrl.includes('youtu.be');
  const embedUrl = isYouTube ? getYouTubeEmbedUrl(video.videoUrl) : video.videoUrl;
  
  const userString = localStorage.getItem('lumen_user');
  const user = userString ? JSON.parse(userString) : null;
  const isLocked = video.isPremium && (user?.role !== 'ADMIN' && user?.subscription !== 'ACTIVE');

  const handleSubscribe = async () => {
      setIsProcessingPayment(true);
      try {
          await startCheckout(STRIPE_PRICES.PREMIUM_MONTHLY);
      } catch (error) {
          console.error('Stripe error:', error);
      } finally {
          setIsProcessingPayment(false);
      }
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-sm flex items-center justify-center p-4">
      <button 
        onClick={onClose} 
        className="absolute top-6 right-6 z-20 text-white/50 hover:text-white transition-colors bg-black/50 rounded-full p-2"
      >
        <X className="w-8 h-8" />
      </button>

      <div className="w-full max-w-6xl aspect-video bg-black relative shadow-2xl rounded-lg overflow-hidden border border-slate-800">
        {isLocked ? (
             <div className="w-full h-full bg-slate-900 flex flex-col items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-20">
                    <img src={video.thumbnailUrl} className="w-full h-full object-cover blur-xl" alt="" />
                </div>
                
                <div className="relative z-10 text-center p-8 max-w-md bg-black/60 rounded-xl backdrop-blur-md border border-slate-700">
                    <div className="w-16 h-16 bg-amber-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                        <Lock className="w-8 h-8 text-amber-500" />
                    </div>
                    <h2 className="text-2xl font-bold text-white mb-2">Conteúdo Exclusivo</h2>
                    <p className="text-gray-300 mb-6">Este vídeo é exclusivo para assinantes. Assine o plano Lumen Mensal para liberar acesso imediato.</p>
                    
                    <div className="space-y-3">
                        <button 
                            onClick={handleSubscribe} 
                            disabled={isProcessingPayment}
                            className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 px-4 rounded-lg transition-colors flex items-center justify-center disabled:opacity-50"
                        >
                            {isProcessingPayment ? (
                                <Loader className="w-5 h-5 animate-spin" />
                            ) : (
                                <><CreditCard className="w-4 h-4 mr-2" /> Assinar R$ 1,99/mês</>
                            )}
                        </button>
                        <button onClick={onClose} className="block w-full text-sm text-gray-400 hover:text-white transition-colors">
                            Voltar ao catálogo
                        </button>
                    </div>
                </div>
             </div>
        ) : (
            <>
                {isYouTube ? (
                    <iframe 
                        src={embedUrl}
                        title={video.title}
                        className="w-full h-full border-0"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                    />
                ) : (
                    <video 
                        controls 
                        autoPlay 
                        className="w-full h-full bg-black"
                        poster={video.thumbnailUrl}
                    >
                        <source src={video.videoUrl} type="video/mp4" />
                        Seu navegador não suporta a reprodução deste vídeo.
                    </video>
                )}
            </>
        )}
      </div>
    </div>
  );
};