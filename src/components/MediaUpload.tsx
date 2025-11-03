import React, { useRef } from 'react';
import { Camera, Video, Mic, Image, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';

interface MediaUploadProps {
  onUpload: (file: File, type: 'image' | 'video' | 'voice') => void;
  onClose: () => void;
}

const MediaUpload: React.FC<MediaUploadProps> = ({ onUpload, onClose }) => {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [isRecording, setIsRecording] = React.useState(false);
  const [mediaRecorder, setMediaRecorder] = React.useState<MediaRecorder | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }

      onUpload(file, type);
    }
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (e) => {
        chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        const file = new File([blob], `voice-${Date.now()}.webm`, { type: 'audio/webm' });
        onUpload(file, 'voice');
        stream.getTracks().forEach(track => track.stop());
      };

      recorder.start();
      setMediaRecorder(recorder);
      setIsRecording(true);

      // Auto-stop after 60 seconds
      setTimeout(() => {
        if (recorder.state === 'recording') {
          recorder.stop();
          setIsRecording(false);
          setMediaRecorder(null);
        }
      }, 60000);
    } catch (error) {
      console.error('Error starting voice recording:', error);
      toast.error('Failed to start voice recording');
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorder && mediaRecorder.state === 'recording') {
      mediaRecorder.stop();
      setIsRecording(false);
      setMediaRecorder(null);
    }
  };

  return (
    <div className="absolute bottom-full left-0 mb-2 z-50">
      <Card className="bg-gray-900 border-gray-700">
        <CardContent className="p-4">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-white font-medium">Share Media</h4>
            <Button
              onClick={onClose}
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10 rounded-full p-1 h-6 w-6"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {/* Image Upload */}
            <div>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => handleFileUpload(e, 'image')}
                className="hidden"
              />
              <Button
                onClick={() => imageInputRef.current?.click()}
                variant="outline"
                className="w-full h-16 flex-col border-white/30 text-white hover:bg-white/10"
              >
                <Image className="h-5 w-5 mb-1" />
                <span className="text-xs">Photo</span>
              </Button>
            </div>

            {/* Video Upload */}
            <div>
              <input
                ref={videoInputRef}
                type="file"
                accept="video/*"
                onChange={(e) => handleFileUpload(e, 'video')}
                className="hidden"
              />
              <Button
                onClick={() => videoInputRef.current?.click()}
                variant="outline"
                className="w-full h-16 flex-col border-white/30 text-white hover:bg-white/10"
              >
                <Video className="h-5 w-5 mb-1" />
                <span className="text-xs">Video</span>
              </Button>
            </div>

            {/* Voice Recording */}
            <Button
              onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
              variant="outline"
              className={`w-full h-16 flex-col border-white/30 text-white hover:bg-white/10 ${
                isRecording ? 'bg-red-500/20 border-red-500' : ''
              }`}
            >
              <Mic className={`h-5 w-5 mb-1 ${isRecording ? 'animate-pulse' : ''}`} />
              <span className="text-xs">
                {isRecording ? 'Stop' : 'Voice'}
              </span>
            </Button>
          </div>

          {isRecording && (
            <div className="mt-3 text-center">
              <div className="flex items-center justify-center space-x-2">
                <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
                <span className="text-white text-sm">Recording...</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default MediaUpload;