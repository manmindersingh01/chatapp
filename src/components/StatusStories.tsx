import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

type StatusUpdate = Database['public']['Tables']['status_updates']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];

interface StatusWithProfile extends StatusUpdate {
  profile?: Profile;
}

const StatusStories: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [statusUpdates, setStatusUpdates] = useState<StatusWithProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatusUpdates();
  }, []);

  const fetchStatusUpdates = async () => {
    try {
      // Get all active status updates
      const { data: statusData, error: statusError } = await supabase
        .from('status_updates')
        .select('*')
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(10);

      if (statusError) throw statusError;

      if (statusData && statusData.length > 0) {
        // Get profiles for status creators
        const userIds = [...new Set(statusData.map(status => status.user_id))];
        
        const { data: profilesData, error: profilesError } = await supabase
          .from('profiles')
          .select('*')
          .in('id', userIds);

        if (profilesError) throw profilesError;

        // Combine status with profile data
        const statusWithProfiles = statusData.map(status => ({
          ...status,
          profile: profilesData?.find(profile => profile.id === status.user_id)
        }));

        setStatusUpdates(statusWithProfiles);
      }
    } catch (error) {
      console.error('Error fetching status updates:', error);
    } finally {
      setLoading(false);
    }
  };

  const groupedStatuses = statusUpdates.reduce((acc, status) => {
    const userId = status.user_id;
    if (!acc[userId]) {
      acc[userId] = [];
    }
    acc[userId].push(status);
    return acc;
  }, {} as Record<string, StatusWithProfile[]>);

  if (loading) {
    return (
      <Card className="bg-white/10 backdrop-blur-sm border border-white/20">
        <CardContent className="p-4">
          <div className="flex space-x-4 overflow-x-auto">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex-shrink-0">
                <div className="w-16 h-16 bg-white/20 rounded-full animate-pulse mb-2"></div>
                <div className="w-12 h-3 bg-white/20 rounded animate-pulse mx-auto"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-white/10 backdrop-blur-sm border border-white/20">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-white font-semibold">Stories</h3>
          <Button
            onClick={() => navigate('/status')}
            size="sm"
            className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white rounded-full"
          >
            <Plus className="h-3 w-3 mr-1" />
            Add
          </Button>
        </div>

        <div className="flex space-x-4 overflow-x-auto pb-2">
          {/* Add Status Button */}
          <div className="flex-shrink-0 text-center">
            <button
              onClick={() => navigate('/status')}
              className="w-16 h-16 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center hover:scale-105 transition-transform duration-200 mb-2"
            >
              <Plus className="h-6 w-6 text-white" />
            </button>
            <p className="text-white text-xs">Your Story</p>
          </div>

          {/* Status Stories */}
          {Object.entries(groupedStatuses).map(([userId, userStatuses]) => {
            const profile = userStatuses[0]?.profile;
            const hasUnviewed = userStatuses.some(status => 
              !status.status_views || status.status_views.length === 0
            );

            return (
              <div key={userId} className="flex-shrink-0 text-center">
                <button
                  onClick={() => navigate(`/status/${userId}`)}
                  className={`w-16 h-16 rounded-full flex items-center justify-center hover:scale-105 transition-transform duration-200 mb-2 ${
                    hasUnviewed 
                      ? 'bg-gradient-to-r from-pink-500 to-violet-500 p-0.5' 
                      : 'bg-white/20'
                  }`}
                >
                  <div className={`w-full h-full rounded-full flex items-center justify-center overflow-hidden ${
                    hasUnviewed ? 'bg-gray-900' : 'bg-white/10'
                  }`}>
                    {profile?.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={profile.display_name || profile.username || 'User'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="h-6 w-6 text-white" />
                    )}
                  </div>
                </button>
                <p className="text-white text-xs truncate w-16">
                  {profile?.display_name || profile?.username || 'Unknown'}
                </p>
              </div>
            );
          })}

          {Object.keys(groupedStatuses).length === 0 && (
            <div className="flex-1 text-center py-8">
              <p className="text-white/60">No stories available</p>
              <p className="text-white/40 text-sm mt-1">Be the first to share your story!</p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default StatusStories;