import React, { useState } from 'react';
import { Heart, Smile, Reply, Circle as MoreHorizontal, Play, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Database } from '@/integrations/supabase/types';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

type Message = Database['public']['Tables']['messages']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];

interface MessageListProps {
  messages: Message[];
  currentUserId: string;
  participants: Profile[];
}

const MessageList: React.FC<MessageListProps> = ({
  messages,
  currentUserId,
  participants
}) => {
  const [reactingToMessage, setReactingToMessage] = useState<string | null>(null);

  const getUserProfile = (userId: string) => {
    return participants.find((p) => p.id === userId);
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const handleReaction = async (messageId: string, emoji: string) => {
    try {
      // Check if user already reacted with this emoji
      const { data: existingReaction } = await supabase.
      from('message_reactions').
      select('*').
      eq('message_id', messageId).
      eq('user_id', currentUserId).
      eq('emoji', emoji).
      single();

      if (existingReaction) {
        // Remove reaction
        await supabase.
        from('message_reactions').
        delete().
        eq('id', existingReaction.id);
      } else {
        // Add reaction
        await supabase.
        from('message_reactions').
        insert({
          message_id: messageId,
          user_id: currentUserId,
          emoji
        });
      }
    } catch (error) {
      console.error('Error handling reaction:', error);
      toast.error('Failed to add reaction');
    } finally {
      setReactingToMessage(null);
    }
  };

  const renderMediaContent = (message: Message) => {
    if (!message.media_url) return null;

    switch (message.message_type) {
      case 'image':
        return (
          <div className="relative max-w-xs">
            <img
              src={message.media_url}
              alt="Shared image"
              className="rounded-lg max-w-full h-auto"
              loading="lazy" />

          </div>);


      case 'video':
        return (
          <div className="relative max-w-xs">
            <video
              src={message.media_url}
              controls
              className="rounded-lg max-w-full h-auto"
              preload="metadata">

              Your browser does not support the video tag.
            </video>
          </div>);


      case 'voice':
        return (
          <div className="flex items-center space-x-3 bg-white/10 rounded-full px-4 py-2 max-w-xs">
            <Button
              size="sm"
              className="bg-pink-500 hover:bg-pink-600 rounded-full p-2 h-8 w-8">

              <Play className="h-3 w-3" />
            </Button>
            <div className="flex-1">
              <div className="flex items-center space-x-1">
                {[...Array(20)].map((_, i) =>
                <div
                  key={i}
                  className="w-1 bg-pink-400 rounded-full"
                  style={{ height: `${Math.random() * 20 + 5}px` }}>
                </div>
                )}
              </div>
            </div>
            <span className="text-white/60 text-xs">
              {message.media_duration ? `${Math.floor(message.media_duration / 60)}:${(message.media_duration % 60).toString().padStart(2, '0')}` : '0:00'}
            </span>
          </div>);


      case 'gif':
        return (
          <div className="relative max-w-xs">
            <img
              src={message.media_url}
              alt="GIF"
              className="rounded-lg max-w-full h-auto"
              loading="lazy" />

          </div>);


      default:
        return null;
    }
  };

  return (
    <div className="space-y-4">
      {messages.map((message, index) => {
        const isOwnMessage = message.user_id === currentUserId;
        const userProfile = getUserProfile(message.user_id);
        const showAvatar = !isOwnMessage && (index === 0 || messages[index - 1].user_id !== message.user_id);

        return (
          <div
            key={message.id}
            className={`flex items-end space-x-2 ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>

            {/* Avatar for other users */}
            {!isOwnMessage &&
            <div className="w-8 h-8 flex-shrink-0">
                {showAvatar &&
              <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center overflow-hidden">
                    {userProfile?.avatar_url ?
                <img
                  src={userProfile.avatar_url}
                  alt={userProfile.display_name || userProfile.username || 'User'}
                  className="w-full h-full object-cover" /> :


                <span className="text-white text-xs font-bold">
                        {(userProfile?.display_name || userProfile?.username || 'U')[0].toUpperCase()}
                      </span>
                }
                  </div>
              }
              </div>
            }

            {/* Message bubble */}
            <div className={`group relative max-w-xs lg:max-w-md ${isOwnMessage ? 'order-1' : ''}`}>
              {/* User name for group chats */}
              {!isOwnMessage && showAvatar &&
              <p className="text-white/60 text-xs mb-1 ml-3">
                  {userProfile?.display_name || userProfile?.username || 'Unknown User'}
                </p>
              }

              <div
                className={`relative px-4 py-2 rounded-2xl ${
                isOwnMessage ?
                'bg-gradient-to-r from-pink-500 to-violet-500 text-white rounded-br-md' :
                'bg-white/10 backdrop-blur-sm text-white rounded-bl-md'} ${
                message.message_type !== 'text' ? 'p-2' : ''}`}>

                {/* Message content */}
                {message.content &&
                <p className="text-sm leading-relaxed break-words">
                    {message.content}
                  </p>
                }

                {/* Media content */}
                {renderMediaContent(message)}

                {/* Message time */}
                <div className={`flex items-center justify-end mt-1 space-x-1 ${message.content ? 'mt-2' : 'mt-1'}`}>
                  <span className={`text-xs ${isOwnMessage ? 'text-white/70' : 'text-white/50'}`}>
                    {formatTime(message.created_at)}
                  </span>
                  {message.is_edited &&
                  <span className={`text-xs ${isOwnMessage ? 'text-white/70' : 'text-white/50'}`}>
                      • edited
                    </span>
                  }
                </div>

                {/* Quick reactions on hover */}
                <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-gray-900 rounded-full px-2 py-1 flex space-x-1">
                  {['❤️', '😂', '😮', '😢', '😡', '👍'].map((emoji) =>
                  <button
                    key={emoji}
                    onClick={() => handleReaction(message.id, emoji)}
                    className="hover:scale-125 transition-transform text-sm">

                      {emoji}
                    </button>
                  )}
                </div>
              </div>

              {/* Message actions */}
              <div className={`flex items-center space-x-1 mt-1 opacity-0 group-hover:opacity-100 transition-opacity ${isOwnMessage ? 'justify-end' : 'justify-start'}`}>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-white/50 hover:text-white hover:bg-white/10 rounded-full p-1 h-6 w-6"
                  onClick={() => setReactingToMessage(reactingToMessage === message.id ? null : message.id)}>

                  <Smile className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-white/50 hover:text-white hover:bg-white/10 rounded-full p-1 h-6 w-6">

                  <Reply className="h-3 w-3" />
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-white/50 hover:text-white hover:bg-white/10 rounded-full p-1 h-6 w-6">

                  <MoreHorizontal className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>);

      })}
    </div>);

};

export default MessageList;