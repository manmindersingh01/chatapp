import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  MessageCircle,
  Plus,
  Users,
  Settings,
  Search,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Database } from "@/integrations/supabase/types";
import { toast } from "sonner";
import StatusStories from "@/components/StatusStories";
import ConversationList from "@/components/ConversationList";
import CreateConversationModal from "@/components/CreateConversationModal";
import UserProfileCard from "@/components/UserProfileCard";

type Conversation = Database["public"]["Tables"]["conversations"]["Row"];
type Profile = Database["public"]["Tables"]["profiles"]["Row"];

const Dashboard: React.FC = () => {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    if (user) {
      fetchConversations();
    }
  }, [user]);

  const fetchConversations = async () => {
    if (!user) return;

    try {
      console.log("Fetching conversations for user:", user.id);

      // Use the new RPC function to get conversations
      const { data: conversationsData, error } = await supabase.rpc(
        //@ts-ignore
        "get_user_conversations",
        { p_user_id: user.id }
      );

      if (error) {
        console.error("RPC error details:", error);
        throw error;
      }

      console.log("Conversations loaded:", conversationsData);

      // The function returns a JSONB array of conversations
      //@ts-ignore
      setConversations(conversationsData || []);
    } catch (error) {
      console.error("Error fetching conversations:", error);
      toast.error("Failed to load conversations");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      toast.success("Logged out successfully");
    } catch (error) {
      console.error("Logout error:", error);
      toast.error("Failed to logout");
    }
  };

  const filteredConversations = conversations.filter(
    (conv) =>
      conv.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      conv.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center mb-4 animate-pulse">
            <MessageCircle className="h-8 w-8 text-white" />
          </div>
          <p className="text-white text-lg">Loading your conversations...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-violet-500 rounded-xl flex items-center justify-center">
                <MessageCircle className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white font-heading">
                  ChatVibe
                </h1>
                <p className="text-white/60 text-sm">
                  Welcome back,{" "}
                  {profile?.display_name || profile?.username || "User"}!
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-3">
              <Button
                onClick={() => navigate("/profile")}
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/10 rounded-full"
              >
                <Settings className="h-4 w-4 mr-2" />
                Profile
              </Button>
              <Button
                onClick={handleLogout}
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/10 rounded-full"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-4 gap-6">
          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            <UserProfileCard profile={profile} />

            {/* Quick Actions */}
            <Card className="bg-white/10 backdrop-blur-sm border border-white/20">
              <CardContent className="p-4">
                <h3 className="text-white font-semibold mb-3">Quick Actions</h3>
                <div className="space-y-2">
                  <Button
                    onClick={() => setShowCreateModal(true)}
                    className="w-full bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white rounded-lg"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    New Chat
                  </Button>
                  <Button
                    onClick={() => navigate("/status")}
                    variant="outline"
                    className="w-full border-white/30 text-black  rounded-lg"
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Add Status
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Status Stories */}
            <StatusStories />

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-white/50" />
              <Input
                type="text"
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-pink-500 focus:ring-pink-500/20 rounded-xl"
              />
            </div>

            {/* Conversations */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-bold text-white font-heading">
                  Your Conversations
                </h2>
                <Button
                  onClick={() => setShowCreateModal(true)}
                  size="sm"
                  className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white rounded-full"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  New
                </Button>
              </div>

              {filteredConversations.length === 0 ? (
                <Card className="bg-white/5 backdrop-blur-sm border border-white/10">
                  <CardContent className="p-12 text-center">
                    <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center mx-auto mb-4 opacity-50">
                      <MessageCircle className="h-8 w-8 text-white" />
                    </div>
                    <h3 className="text-white font-semibold mb-2">
                      No conversations yet
                    </h3>
                    <p className="text-white/60 mb-4">
                      Start your first conversation and begin chatting!
                    </p>
                    <Button
                      onClick={() => setShowCreateModal(true)}
                      className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white rounded-full"
                    >
                      <Plus className="h-4 w-4 mr-2" />
                      Start Chatting
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <ConversationList
                  conversations={filteredConversations}
                  onConversationClick={(id) => navigate(`/chat/${id}`)}
                />
              )}
            </div>
          </div>
        </div>
      </div>

      <CreateConversationModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onConversationCreated={(conversationId) => {
          setShowCreateModal(false);
          navigate(`/chat/${conversationId}`);
          fetchConversations();
        }}
      />
    </div>
  );
};

export default Dashboard;
