import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Smile, Paperclip, Mic, Circle as MoreVertical } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';
import MessageList from '@/components/MessageList';
import TypingIndicator from '@/components/TypingIndicator';
import EmojiPicker from '@/components/EmojiPicker';
import MediaUpload from '@/components/MediaUpload';

type Conversation = Database['public']['Tables']['conversations']['Row'];
type Message = Database['public']['Tables']['messages']['Row'];
type Profile = Database['public']['Tables']['profiles']['Row'];

const Chat: React.FC = () => {
  const { conversationId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showMediaUpload, setShowMediaUpload] = useState(false);
  const [participants, setParticipants] = useState<Profile[]>([]);

  useEffect(() => {
    if (conversationId && user) {
      fetchConversation();
      fetchMessages();
      fetchParticipants();

      // Subscribe to new messages
      const messagesSubscription = supabase.
      channel(`messages:${conversationId}`).
      on('postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `conversation_id=eq.${conversationId}`
      },
      (payload) => {
        const newMessage = payload.new as Message;
        setMessages((prev) => [...prev, newMessage]);
        scrollToBottom();
      }
      ).
      subscribe();

      // Subscribe to typing indicators
      const typingSubscription = supabase.
      channel(`typing:${conversationId}`).
      on('postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'typing_indicators',
        filter: `conversation_id=eq.${conversationId}`
      },
      () => {

        // Typing indicator updates will be handled by the TypingIndicator component
      }).
      subscribe();

      return () => {
        messagesSubscription.unsubscribe();
        typingSubscription.unsubscribe();
      };
    }
  }, [conversationId, user]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversation = async () => {
    if (!conversationId || !user) return;

    try {
      console.log('Fetching conversation:', conversationId);
      
      // Use the stored procedure for secure conversation fetching
      const { data, error } = await supabase.rpc(
        'get_single_conversation',
        {
          p_conversation_id: conversationId,
          p_user_id: user.id
        }
      );

      if (error) {
        console.error('RPC error details:', error);
        throw error;
      }

      console.log('Conversation loaded:', data);
      setConversation(data);
    } catch (error) {
      console.error('Error fetching conversation:', error);
      toast.error('Failed to load conversation');
      navigate('/dashboard');
    }
  };

  const fetchMessages = async () => {
    if (!conversationId || !user) return;

    try {
      console.log('Fetching messages for conversation:', conversationId);
      
      // Use the stored procedure for secure message fetching
      const { data, error } = await supabase.rpc(
        'get_conversation_messages',
        {
          p_conversation_id: conversationId,
          p_user_id: user.id
        }
      );

      if (error) {
        console.error('RPC error details:', error);
        throw error;
      }

      console.log(`Loaded ${data ? data.length : 0} messages`);
      setMessages(data || []);
    } catch (error) {
      console.error('Error fetching messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const fetchParticipants = async () => {
    if (!conversationId || !user) return;

    try {
      console.log('Fetching participants for conversation:', conversationId);
      
      // Use the stored procedure for secure participant fetching
      const { data, error } = await supabase.rpc(
        'get_conversation_participants',
        {
          p_conversation_id: conversationId,
          p_user_id: user.id
        }
      );

      if (error) {
        console.error('RPC error details:', error);
        throw error;
      }

      console.log(`Loaded ${data ? data.length : 0} participants`);
      setParticipants(data || []);
    } catch (error) {
      console.error('Error fetching participants:', error);
      toast.error('Failed to load participants');
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !conversationId || !user || sending) return;

    setSending(true);
    const messageContent = newMessage.trim();
    setNewMessage('');

    try {
      const { error } = await supabase.
      from('messages').
      insert({
        conversation_id: conversationId,
        user_id: user.id,
        content: messageContent,
        message_type: 'text'
      });

      if (error) throw error;

      // Update conversation's updated_at
      await supabase.
      from('conversations').
      update({ updated_at: new Date().toISOString() }).
      eq('id', conversationId);

    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
      setNewMessage(messageContent); // Restore message on error
    } finally {
      setSending(false);
    }
  };

  const handleTyping = async () => {
    if (!conversationId || !user) return;

    try {
      await supabase.
      from('typing_indicators').
      upsert({
        conversation_id: conversationId,
        user_id: user.id,
        is_typing: true,
        updated_at: new Date().toISOString()
      });

      // Clear typing indicator after 3 seconds
      setTimeout(async () => {
        await supabase.
        from('typing_indicators').
        upsert({
          conversation_id: conversationId,
          user_id: user.id,
          is_typing: false,
          updated_at: new Date().toISOString()
        });
      }, 3000);
    } catch (error) {
      console.error('Error updating typing indicator:', error);
    }
  };

  const handleEmojiSelect = (emoji: string) => {
    setNewMessage((prev) => prev + emoji);
    setShowEmojiPicker(false);
    inputRef.current?.focus();
  };

  const handleMediaUpload = async (file: File, type: 'image' | 'video' | 'voice') => {
    if (!conversationId || !user) return;

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const bucketName = type === 'voice' ? 'voice-messages' : 'chat-media';
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage.
      from(bucketName).
      upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.
      from(bucketName).
      getPublicUrl(filePath);

      const { error: messageError } = await supabase.
      from('messages').
      insert({
        conversation_id: conversationId,
        user_id: user.id,
        content: null,
        message_type: type,
        media_url: publicUrl,
        media_duration: type === 'voice' ? 0 : null // You can implement duration detection
      });

      if (messageError) throw messageError;

      toast.success(`${type} uploaded successfully!`);
      setShowMediaUpload(false);
    } catch (error) {
      console.error('Error uploading media:', error);
      toast.error('Failed to upload media');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center mb-4 animate-pulse">
            <div className="w-8 h-8 bg-white rounded-full"></div>
          </div>
          <p className="text-white text-lg">Loading conversation...</p>
        </div>
      </div>);

  }

  if (!conversation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-white text-lg mb-4">Conversation not found</p>
          <Button onClick={() => navigate('/dashboard')} className="bg-gradient-to-r from-pink-500 to-violet-500">
            Back to Dashboard
          </Button>
        </div>
      </div>);

  }

  const otherParticipants = participants.filter((p) => p.id !== user?.id);
  const conversationName = conversation.name || (
  otherParticipants.length > 0 ? otherParticipants.map((p) => p.display_name || p.username).join(', ') : 'Unknown');

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex flex-col">
      {/* Header */}
      <header className="bg-white/10 backdrop-blur-sm border-b border-white/20 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Button
              onClick={() => navigate('/dashboard')}
              variant="ghost"
              size="sm"
              className="text-white hover:bg-white/10 rounded-full">

              <ArrowLeft className="h-4 w-4" />
            </Button>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center">
                {conversation.avatar_url ?
                <img src={conversation.avatar_url} alt="" className="w-full h-full rounded-full object-cover" /> :

                <span className="text-white font-bold text-sm">
                    {conversationName[0]?.toUpperCase()}
                  </span>
                }
              </div>
              
              <div>
                <h1 className="text-white font-semibold">{conversationName}</h1>
                <p className="text-white/60 text-sm">
                  {conversation.type === 'group' ? `${participants.length} members` : 'Direct message'}
                </p>
              </div>
            </div>
          </div>

          <Button variant="ghost" size="sm" className="text-white hover:bg-white/10 rounded-full">
            <MoreVertical className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <div className="flex-1 overflow-y-auto p-4">
          <MessageList
            messages={messages}
            currentUserId={user?.id || ''}
            participants={participants} />

          <TypingIndicator conversationId={conversationId || ''} currentUserId={user?.id || ''} />
          <div ref={messagesEndRef} />
        </div>

        {/* Message Input */}
        <div className="bg-white/5 backdrop-blur-sm border-t border-white/10 p-4">
          <form onSubmit={handleSendMessage} className="flex items-center space-x-3">
            <div className="relative">
              <Button
                type="button"
                onClick={() => setShowMediaUpload(!showMediaUpload)}
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/10 rounded-full">

                <Paperclip className="h-4 w-4" />
              </Button>
              {showMediaUpload &&
              <MediaUpload
                onUpload={handleMediaUpload}
                onClose={() => setShowMediaUpload(false)} />

              }
            </div>

            <div className="flex-1 relative">
              <Input
                ref={inputRef}
                value={newMessage}
                onChange={(e) => {
                  setNewMessage(e.target.value);
                  handleTyping();
                }}
                placeholder="Type a message..."
                className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-pink-500 focus:ring-pink-500/20 rounded-full pr-12"
                disabled={sending} />

              
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <Button
                  type="button"
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  variant="ghost"
                  size="sm"
                  className="text-white hover:bg-white/10 rounded-full p-1 h-8 w-8">

                  <Smile className="h-4 w-4" />
                </Button>
              </div>

              {showEmojiPicker &&
              <EmojiPicker
                onEmojiSelect={handleEmojiSelect}
                onClose={() => setShowEmojiPicker(false)} />

              }
            </div>

            <Button
              type="submit"
              disabled={!newMessage.trim() || sending}
              className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white rounded-full p-3 disabled:opacity-50">

              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </div>);

};

export default Chat;