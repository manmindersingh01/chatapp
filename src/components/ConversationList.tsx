import React from 'react';
import { MessageCircle, Users, User } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Database } from '@/integrations/supabase/types';

type Conversation = Database['public']['Tables']['conversations']['Row'];

interface ConversationListProps {
  conversations: Conversation[];
  onConversationClick: (id: string) => void;
}

const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  onConversationClick
}) => {
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) {
      return 'Just now';
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else {
      const diffInDays = Math.floor(diffInHours / 24);
      return `${diffInDays}d ago`;
    }
  };

  return (
    <div className="space-y-3">
      {conversations.map((conversation) => (
        <Card
          key={conversation.id}
          className="bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-200 cursor-pointer group"
          onClick={() => onConversationClick(conversation.id)}
        >
          <CardContent className="p-4">
            <div className="flex items-center space-x-4">
              {/* Avatar */}
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center overflow-hidden">
                  {conversation.avatar_url ? (
                    <img
                      src={conversation.avatar_url}
                      alt={conversation.name || 'Conversation'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="text-white">
                      {conversation.type === 'group' ? (
                        <Users className="h-6 w-6" />
                      ) : (
                        <User className="h-6 w-6" />
                      )}
                    </div>
                  )}
                </div>
                {/* Online indicator - you can implement this based on participant status */}
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 rounded-full border-2 border-gray-900"></div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-white font-semibold truncate">
                    {conversation.name || 'Direct Message'}
                  </h3>
                  <span className="text-white/50 text-sm">
                    {formatTime(conversation.updated_at)}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <p className="text-white/60 text-sm truncate">
                    {conversation.description || 'Start a conversation...'}
                  </p>
                  
                  <div className="flex items-center space-x-2">
                    {conversation.type === 'group' && (
                      <div className="flex items-center text-white/50 text-xs">
                        <Users className="h-3 w-3 mr-1" />
                        Group
                      </div>
                    )}
                    {/* Unread count - you can implement this based on message reads */}
                    <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
                  </div>
                </div>
              </div>

              {/* Hover indicator */}
              <div className="opacity-0 group-hover:opacity-100 transition-opacity">
                <MessageCircle className="h-5 w-5 text-white/50" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};

export default ConversationList;