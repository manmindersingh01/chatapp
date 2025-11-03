import React, { useEffect, useState } from 'react';
import { X, ChevronLeft, ChevronRight, Heart, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Database } from '@/integrations/supabase/types';

type StatusUpdate = Database['public']['Tables']['status_updates']['Row'];

interface StatusStoryViewerProps {
  statusUpdates: StatusUpdate[];
  currentIndex: number;
  onClose: () => void;
  onNext: () => void;
  onPrevious: () => void;
}

const StatusStoryViewer: React.FC<StatusStoryViewerProps> = ({
  statusUpdates,
  currentIndex,
  onClose,
  onNext,
  onPrevious
}) => {
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const currentStatus = statusUpdates[currentIndex];
  const duration = 5000; // 5 seconds per story

  useEffect(() => {
    if (isPaused) return;

    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) {
          if (currentIndex < statusUpdates.length - 1) {
            onNext();
            return 0;
          } else {
            onClose();
            return 100;
          }
        }
        return prev + (100 / (duration / 100));
      });
    }, 100);

    return () => clearInterval(interval);
  }, [currentIndex, isPaused, onNext, onClose, statusUpdates.length]);

  useEffect(() => {
    setProgress(0);
  }, [currentIndex]);

  const handleKeyPress = (e: KeyboardEvent) => {
    if (e.key === 'ArrowLeft' && currentIndex > 0) {
      onPrevious();
    } else if (e.key === 'ArrowRight' && currentIndex < statusUpdates.length - 1) {
      onNext();
    } else if (e.key === 'Escape') {
      onClose();
    }
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [currentIndex, statusUpdates.length]);

  if (!currentStatus) return null;

  const timeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    return `${Math.floor(diffInHours / 24)}d ago`;
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex items-center justify-center">
      {/* Progress bars */}
      <div className="absolute top-4 left-4 right-4 flex space-x-1 z-10">
        {statusUpdates.map((_, index) => (
          <div key={index} className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden">
            <div
              className="h-full bg-white transition-all duration-100 ease-linear"
              style={{
                width: index < currentIndex ? '100%' : index === currentIndex ? `${progress}%` : '0%'
              }}
            />
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="absolute top-8 left-4 right-4 flex items-center justify-between z-10">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm">
              {currentStatus.user_id[0].toUpperCase()}
            </span>
          </div>
          <div>
            <p className="text-white font-medium">User</p>
            <p className="text-white/70 text-sm">{timeAgo(currentStatus.created_at)}</p>
          </div>
        </div>

        <Button
          onClick={onClose}
          variant="ghost"
          size="sm"
          className="text-white hover:bg-white/20 rounded-full"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Content */}
      <div
        className="w-full h-full flex items-center justify-center relative"
        style={{
          backgroundColor: currentStatus.background_color || '#000',
        }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Navigation areas */}
        <div
          className="absolute left-0 top-0 w-1/3 h-full z-10 cursor-pointer"
          onClick={currentIndex > 0 ? onPrevious : undefined}
        />
        <div
          className="absolute right-0 top-0 w-1/3 h-full z-10 cursor-pointer"
          onClick={currentIndex < statusUpdates.length - 1 ? onNext : onClose}
        />

        {/* Media content */}
        {currentStatus.media_url && (
          <div className="max-w-md max-h-full">
            {currentStatus.media_type === 'image' ? (
              <img
                src={currentStatus.media_url}
                alt="Status"
                className="max-w-full max-h-full object-contain rounded-lg"
              />
            ) : currentStatus.media_type === 'video' ? (
              <video
                src={currentStatus.media_url}
                autoPlay
                muted
                loop
                className="max-w-full max-h-full object-contain rounded-lg"
              />
            ) : null}
          </div>
        )}

        {/* Text content */}
        {currentStatus.content && (
          <div className="absolute inset-0 flex items-center justify-center p-8">
            <p
              className="text-center text-2xl font-bold max-w-md leading-relaxed"
              style={{ color: currentStatus.text_color || '#FFFFFF' }}
            >
              {currentStatus.content}
            </p>
          </div>
        )}

        {/* Navigation buttons */}
        {currentIndex > 0 && (
          <Button
            onClick={onPrevious}
            variant="ghost"
            size="sm"
            className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-white/20 rounded-full opacity-0 hover:opacity-100 transition-opacity"
          >
            <ChevronLeft className="h-6 w-6" />
          </Button>
        )}

        {currentIndex < statusUpdates.length - 1 && (
          <Button
            onClick={onNext}
            variant="ghost"
            size="sm"
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white hover:bg-white/20 rounded-full opacity-0 hover:opacity-100 transition-opacity"
          >
            <ChevronRight className="h-6 w-6" />
          </Button>
        )}
      </div>

      {/* Bottom actions */}
      <div className="absolute bottom-8 left-4 right-4 flex items-center justify-center space-x-4 z-10">
        <Button
          variant="ghost"
          size="sm"
          className="text-white hover:bg-white/20 rounded-full"
        >
          <Heart className="h-5 w-5 mr-2" />
          Like
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-white hover:bg-white/20 rounded-full"
        >
          <MessageCircle className="h-5 w-5 mr-2" />
          Reply
        </Button>
      </div>
    </div>
  );
};

export default StatusStoryViewer;