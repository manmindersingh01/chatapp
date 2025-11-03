import React, { useState, useEffect } from 'react';
import { X, Search, Users, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';
import { toast } from 'sonner';

type Profile = Database['public']['Tables']['profiles']['Row'];

interface CreateConversationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConversationCreated: (conversationId: string) => void;
}

const CreateConversationModal: React.FC<CreateConversationModalProps> = ({
  isOpen,
  onClose,
  onConversationCreated
}) => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [users, setUsers] = useState<Profile[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [conversationName, setConversationName] = useState('');
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchUsers();
    }
  }, [isOpen]);

  const fetchUsers = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .neq('id', user.id)
        .order('display_name', { ascending: true });

      if (error) throw error;
      setUsers(data || []);
    } catch (error) {
      console.error('Error fetching users:', error);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter(u =>
    u.display_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleUserToggle = (userId: string) => {
    setSelectedUsers(prev =>
      prev.includes(userId)
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleCreateConversation = async () => {
    if (!user || selectedUsers.length === 0) {
      toast.error('Please select at least one user');
      return;
    }

    setCreating(true);
    try {
      // Use the new RPC function for creating conversations
      const isGroup = selectedUsers.length > 1;
      const finalName = isGroup ? (conversationName.trim() || 'Group Chat') : null;

      // Prepare the participants data for the function
      const participants = [
        {
          user_id: user.id,
          role: 'admin'
        },
        ...selectedUsers.map(userId => ({
          user_id: userId,
          role: 'member'
        }))
      ];

      // Call the stored procedure which handles both conversation and participants
      const { data: conversation, error: conversationError } = await supabase.rpc(
        'create_conversation_with_participants',
        {
          p_name: finalName,
          p_type: isGroup ? 'group' : 'direct',
          p_created_by: user.id,
          p_description: isGroup ? `Group chat with ${selectedUsers.length} members` : null,
          p_participants: participants
        }
      );

      if (conversationError) {
        console.error('Error details:', conversationError);
        throw conversationError;
      }
      
      // Conversation is created with participants in one atomic operation
      // No need to add participants separately

      console.log('Created conversation:', conversation);
      toast.success('Conversation created successfully! 🎉');
      onConversationCreated(conversation.id);
      
      // Reset form
      setSelectedUsers([]);
      setConversationName('');
      setSearchQuery('');
    } catch (error: any) {
      console.error('Error creating conversation:', error);
      // Show more detailed error message
      const errorMessage = error?.message || 'Failed to create conversation';
      toast.error(`Error: ${errorMessage}`);
    } finally {
      setCreating(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md bg-white/10 backdrop-blur-sm border border-white/20 max-h-[80vh] overflow-hidden">
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-white font-heading">New Conversation</CardTitle>
          <Button
            onClick={onClose}
            variant="ghost"
            size="sm"
            className="text-white hover:bg-white/10 rounded-full"
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>

        <CardContent className="space-y-4 overflow-y-auto">
          {/* Group name input (only show if multiple users selected) */}
          {selectedUsers.length > 1 && (
            <div>
              <label className="text-white text-sm font-medium mb-2 block">Group Name</label>
              <Input
                value={conversationName}
                onChange={(e) => setConversationName(e.target.value)}
                placeholder="Enter group name..."
                className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-pink-500"
              />
            </div>
          )}

          {/* Search users */}
          <div>
            <label className="text-white text-sm font-medium mb-2 block">Add People</label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/50" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search users..."
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-pink-500"
              />
            </div>
          </div>

          {/* Selected users count */}
          {selectedUsers.length > 0 && (
            <div className="bg-white/5 rounded-lg p-3">
              <p className="text-white text-sm">
                {selectedUsers.length} user{selectedUsers.length !== 1 ? 's' : ''} selected
              </p>
            </div>
          )}

          {/* Users list */}
          <div className="space-y-2 max-h-60 overflow-y-auto">
            {loading ? (
              <div className="text-center py-4">
                <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full animate-pulse mx-auto"></div>
                <p className="text-white/60 text-sm mt-2">Loading users...</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-white/60">No users found</p>
              </div>
            ) : (
              filteredUsers.map((profile) => (
                <div
                  key={profile.id}
                  className="flex items-center space-x-3 p-3 rounded-lg hover:bg-white/5 transition-colors"
                >
                  <Checkbox
                    checked={selectedUsers.includes(profile.id)}
                    onCheckedChange={() => handleUserToggle(profile.id)}
                    className="border-white/30 data-[state=checked]:bg-pink-500 data-[state=checked]:border-pink-500"
                  />
                  
                  <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center overflow-hidden">
                    {profile.avatar_url ? (
                      <img
                        src={profile.avatar_url}
                        alt={profile.display_name || profile.username || 'User'}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white text-sm font-bold">
                        {(profile.display_name || profile.username || profile.email)[0].toUpperCase()}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">
                      {profile.display_name || profile.username || 'Unknown'}
                    </p>
                    <p className="text-white/60 text-sm truncate">
                      {profile.username ? `@${profile.username}` : profile.email}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Actions */}
          <div className="flex space-x-3 pt-4 border-t border-white/10">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 border-white/30 text-white hover:bg-white/10"
            >
              Cancel
            </Button>
            <Button
              onClick={handleCreateConversation}
              disabled={selectedUsers.length === 0 || creating}
              className="flex-1 bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white"
            >
              {creating ? 'Creating...' : (
                <>
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Create
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default CreateConversationModal;