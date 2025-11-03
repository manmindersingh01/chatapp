import React from 'react';
import { User, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface UserProfileCardProps {
  profile: Profile | null;
}

const UserProfileCard: React.FC<UserProfileCardProps> = ({ profile }) => {
  const navigate = useNavigate();

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-400';
      case 'away': return 'bg-yellow-400';
      case 'busy': return 'bg-red-400';
      case 'offline': return 'bg-gray-400';
      default: return 'bg-gray-400';
    }
  };

  const getStatusEmoji = (status: string) => {
    switch (status) {
      case 'online': return '🟢';
      case 'away': return '🟡';
      case 'busy': return '🔴';
      case 'offline': return '⚫';
      default: return '⚫';
    }
  };

  return (
    <Card className="bg-white/10 backdrop-blur-sm border border-white/20">
      <CardContent className="p-4">
        <div className="text-center">
          {/* Avatar */}
          <div className="relative inline-block mb-3">
            <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center overflow-hidden">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt={profile.display_name || profile.username || 'User'}
                  className="w-full h-full object-cover"
                />
              ) : (
                <User className="h-8 w-8 text-white" />
              )}
            </div>
            <div className={`absolute -bottom-1 -right-1 w-5 h-5 ${getStatusColor(profile?.status || 'offline')} rounded-full border-2 border-gray-900`}></div>
          </div>

          {/* User Info */}
          <div className="mb-4">
            <h3 className="text-white font-semibold text-lg">
              {profile?.display_name || profile?.username || 'User'}
            </h3>
            {profile?.username && (
              <p className="text-white/60 text-sm">@{profile.username}</p>
            )}
            
            {/* Status */}
            <div className="flex items-center justify-center space-x-2 mt-2">
              <span className="text-sm">{getStatusEmoji(profile?.status || 'offline')}</span>
              <span className="text-white/70 text-sm capitalize">
                {profile?.status || 'offline'}
              </span>
            </div>

            {/* Status Message */}
            {profile?.status_message && (
              <p className="text-white/60 text-sm mt-2 italic">
                "{profile.status_message}"
              </p>
            )}

            {/* Bio */}
            {profile?.bio && (
              <p className="text-white/70 text-sm mt-2">
                {profile.bio}
              </p>
            )}
          </div>

          {/* Settings Button */}
          <Button
            onClick={() => navigate('/profile')}
            variant="outline"
            size="sm"
            className="w-full border-white/30 text-black hover:bg-white/10 rounded-lg"
          >
            <Settings className="h-4 w-4 mr-2" />
            Edit Profile
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default UserProfileCard;