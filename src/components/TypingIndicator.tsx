import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

type TypingIndicator = Database['public']['Tables']['typing_indicators']['Row'];

interface TypingIndicatorProps {
  conversationId: string;
  currentUserId: string;
}

const TypingIndicator: React.FC<TypingIndicatorProps> = ({
  conversationId,
  currentUserId
}) => {
  const [typingUsers, setTypingUsers] = useState<TypingIndicator[]>([]);

  useEffect(() => {
    fetchTypingIndicators();

    const subscription = supabase
      .channel(`typing:${conversationId}`)
      .on('postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'typing_indicators',
          filter: `conversation_id=eq.${conversationId}`
        },
        () => {
          fetchTypingIndicators();
        }
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, [conversationId]);

  const fetchTypingIndicators = async () => {
    try {
      const { data, error } = await supabase
        .from('typing_indicators')
        .select('*')
        .eq('conversation_id', conversationId)
        .eq('is_typing', true)
        .neq('user_id', currentUserId)
        .gte('updated_at', new Date(Date.now() - 5000).toISOString()); // Only show recent typing

      if (error) throw error;
      setTypingUsers(data || []);
    } catch (error) {
      console.error('Error fetching typing indicators:', error);
    }
  };

  if (typingUsers.length === 0) return null;

  return (
    <div className="flex items-center space-x-2 py-2">
      <div className="w-8 h-8 bg-white/10 rounded-full flex items-center justify-center">
        <div className="flex space-x-1">
          <div className="w-1 h-1 bg-white/60 rounded-full animate-bounce"></div>
          <div className="w-1 h-1 bg-white/60 rounded-full animate-bounce delay-100"></div>
          <div className="w-1 h-1 bg-white/60 rounded-full animate-bounce delay-200"></div>
        </div>
      </div>
      <p className="text-white/60 text-sm">
        {typingUsers.length === 1 
          ? 'Someone is typing...' 
          : `${typingUsers.length} people are typing...`
        }
      </p>
    </div>
  );
};

export default TypingIndicator;