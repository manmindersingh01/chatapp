import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Camera, Type, Palette } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import StatusStoryViewer from '@/components/StatusStoryViewer';

type StatusUpdate = Database['public']['Tables']['status_updates']['Row'];

const StatusView: React.FC = () => {
  const { userId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [statusUpdates, setStatusUpdates] = useState<StatusUpdate[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentStatusIndex, setCurrentStatusIndex] = useState(0);

  // Create status form
  const [statusContent, setStatusContent] = useState('');
  const [backgroundColor, setBackgroundColor] = useState('#8B5CF6');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (userId) {
      fetchStatusUpdates(userId);
    } else if (user) {
      // Show create status modal if no userId provided
      setShowCreateModal(true);
      setLoading(false);
    }
  }, [userId, user]);

  const fetchStatusUpdates = async (targetUserId: string) => {
    try {
      const { data, error } = await supabase
        .from('status_updates')
        .select('*')
        .eq('user_id', targetUserId)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;

      setStatusUpdates(data || []);
      
      if (data && data.length > 0 && user && user.id !== targetUserId) {
        // Mark as viewed
        await supabase
          .from('status_views')
          .upsert({
            status_id: data[0].id,
            viewer_id: user.id,
            viewed_at: new Date().toISOString()
          });
      }
    } catch (error) {
      console.error('Error fetching status updates:', error);
      toast.error('Failed to load status updates');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStatus = async () => {
    if (!user || (!statusContent.trim() && !mediaFile)) {
      toast.error('Please add content or media to your status');
      return;
    }

    setCreating(true);
    try {
      let media_url = null;
      let media_type = null;

      if (mediaFile) {
        const fileExt = mediaFile.name.split('.').pop();
        const fileName = `${user.id}-${Date.now()}.${fileExt}`;
        const filePath = `${user.id}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('status-media')
          .upload(filePath, mediaFile);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('status-media')
          .getPublicUrl(filePath);

        media_url = publicUrl;
        media_type = mediaFile.type.startsWith('image/') ? 'image' : 'video';
      }

      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 24); // 24 hours from now

      const { error } = await supabase
        .from('status_updates')
        .insert({
          user_id: user.id,
          content: statusContent.trim() || null,
          media_url,
          media_type,
          background_color: backgroundColor,
          text_color: textColor,
          expires_at: expiresAt.toISOString()
        });

      if (error) throw error;

      toast.success('Status created successfully! ✨');
      setShowCreateModal(false);
      setStatusContent('');
      setMediaFile(null);
      navigate('/dashboard');
    } catch (error) {
      console.error('Error creating status:', error);
      toast.error('Failed to create status');
    } finally {
      setCreating(false);
    }
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }

      if (!file.type.startsWith('image/') && !file.type.startsWith('video/')) {
        toast.error('Please select an image or video file');
        return;
      }

      setMediaFile(file);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center mb-4 animate-pulse">
            <div className="w-8 h-8 bg-white rounded-full"></div>
          </div>
          <p className="text-white text-lg">Loading status...</p>
        </div>
      </div>
    );
  }

  // Show create status modal
  if (showCreateModal) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-white/10 backdrop-blur-sm border border-white/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white font-heading">Create Status</h2>
              <Button
                onClick={() => navigate('/dashboard')}
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/10 rounded-full"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
            </div>

            <div className="space-y-4">
              {/* Media Upload */}
              <div>
                <label className="text-white text-sm font-medium mb-2 block">Add Media (Optional)</label>
                <div className="border-2 border-dashed border-white/30 rounded-lg p-4 text-center">
                  <input
                    type="file"
                    accept="image/*,video/*"
                    onChange={handleMediaUpload}
                    className="hidden"
                    id="media-upload"
                  />
                  <label htmlFor="media-upload" className="cursor-pointer">
                    {mediaFile ? (
                      <div className="text-white">
                        <p className="font-medium">{mediaFile.name}</p>
                        <p className="text-sm text-white/60">Click to change</p>
                      </div>
                    ) : (
                      <div className="text-white/60">
                        <Camera className="h-8 w-8 mx-auto mb-2" />
                        <p>Click to add photo or video</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Text Content */}
              <div>
                <label className="text-white text-sm font-medium mb-2 block">Status Text</label>
                <Textarea
                  value={statusContent}
                  onChange={(e) => setStatusContent(e.target.value)}
                  placeholder="What's on your mind?"
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-pink-500 resize-none"
                  rows={3}
                  style={{ backgroundColor: backgroundColor, color: textColor }}
                />
              </div>

              {/* Color Customization */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-white text-sm font-medium mb-2 block">Background</label>
                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) => setBackgroundColor(e.target.value)}
                    className="w-full h-10 rounded-lg border border-white/20"
                  />
                </div>
                <div>
                  <label className="text-white text-sm font-medium mb-2 block">Text Color</label>
                  <input
                    type="color"
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="w-full h-10 rounded-lg border border-white/20"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex space-x-3 pt-4">
                <Button
                  onClick={() => navigate('/dashboard')}
                  variant="outline"
                  className="flex-1 border-white/30 text-white hover:bg-white/10"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleCreateStatus}
                  disabled={creating || (!statusContent.trim() && !mediaFile)}
                  className="flex-1 bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white"
                >
                  {creating ? 'Creating...' : 'Share Status'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Show status viewer
  if (statusUpdates.length > 0) {
    return (
      <StatusStoryViewer
        statusUpdates={statusUpdates}
        currentIndex={currentStatusIndex}
        onClose={() => navigate('/dashboard')}
        onNext={() => setCurrentStatusIndex(prev => Math.min(prev + 1, statusUpdates.length - 1))}
        onPrevious={() => setCurrentStatusIndex(prev => Math.max(prev - 1, 0))}
      />
    );
  }

  // No status found
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center mb-4 opacity-50">
          <Plus className="h-8 w-8 text-white" />
        </div>
        <h2 className="text-white text-xl font-bold mb-2">No Status Found</h2>
        <p className="text-white/60 mb-4">This user hasn't posted any status updates recently</p>
        <Button
          onClick={() => navigate('/dashboard')}
          className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white rounded-full"
        >
          Back to Dashboard
        </Button>
      </div>
    </div>
  );
};

export default StatusView;