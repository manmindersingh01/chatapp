import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Camera, Save, Palette, User, Mail, AtSign, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

const Profile: React.FC = () => {
  const { user, profile } = useAuth();
  const { themes, currentTheme, setActiveTheme, createCustomTheme } = useTheme();
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    display_name: profile?.display_name || '',
    username: profile?.username || '',
    bio: profile?.bio || '',
    status_message: profile?.status_message || '',
    status: profile?.status || 'online'
  });

  const [customTheme, setCustomTheme] = useState({
    theme_name: '',
    primary_color: '#8B5CF6',
    gradient_start: '#7C3AED',
    gradient_end: '#EC4899',
    accent_color: '#F59E0B',
    chat_bubble_color: '#6366F1'
  });

  const [loading, setLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }

      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }

      setAvatarFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadAvatar = async (): Promise<string | null> => {
    if (!avatarFile || !user) return null;

    try {
      const fileExt = avatarFile.name.split('.').pop();
      const fileName = `${user.id}-${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, avatarFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Avatar upload error:', error);
      toast.error('Failed to upload avatar');
      return null;
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    setLoading(true);
    try {
      let avatar_url = profile?.avatar_url;

      if (avatarFile) {
        const uploadedUrl = await uploadAvatar();
        if (uploadedUrl) {
          avatar_url = uploadedUrl;
        }
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: formData.display_name,
          username: formData.username,
          bio: formData.bio,
          status_message: formData.status_message,
          status: formData.status as any,
          avatar_url,
          updated_at: new Date().toISOString()
        })
        .eq('id', user.id);

      if (error) throw error;

      toast.success('Profile updated successfully! ✨');
      setTimeout(() => navigate('/dashboard'), 1000);
    } catch (error: any) {
      console.error('Profile update error:', error);
      toast.error(error.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTheme = async () => {
    if (!customTheme.theme_name.trim()) {
      toast.error('Please enter a theme name');
      return;
    }

    try {
      await createCustomTheme({
        ...customTheme,
        is_active: true
      });
      toast.success('Custom theme created! 🎨');
      setCustomTheme({
        theme_name: '',
        primary_color: '#8B5CF6',
        gradient_start: '#7C3AED',
        gradient_end: '#EC4899',
        accent_color: '#F59E0B',
        chat_bubble_color: '#6366F1'
      });
    } catch (error) {
      console.error('Theme creation error:', error);
      toast.error('Failed to create theme');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900">
      {/* Header */}
      <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Button
                onClick={() => navigate('/dashboard')}
                variant="ghost"
                size="sm"
                className="text-white hover:bg-white/10 rounded-full"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <h1 className="text-xl font-bold text-white font-heading">Profile Settings</h1>
            </div>

            <Button
              onClick={handleSaveProfile}
              disabled={loading}
              className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white rounded-full"
            >
              <Save className="h-4 w-4 mr-2" />
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Profile Information */}
          <div className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-sm border border-white/20">
              <CardHeader>
                <CardTitle className="text-white font-heading flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Profile Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Avatar Upload */}
                <div className="text-center">
                  <div className="relative inline-block">
                    <div className="w-24 h-24 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center overflow-hidden">
                      {avatarPreview || profile?.avatar_url ? (
                        <img
                          src={avatarPreview || profile?.avatar_url || ''}
                          alt="Avatar"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="h-12 w-12 text-white" />
                      )}
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute -bottom-2 -right-2 w-8 h-8 bg-pink-500 rounded-full flex items-center justify-center hover:bg-pink-600 transition-colors"
                    >
                      <Camera className="h-4 w-4 text-white" />
                    </button>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                  <p className="text-white/60 text-sm mt-2">Click to change avatar</p>
                </div>

                {/* Form Fields */}
                <div className="space-y-4">
                  <div>
                    <label className="text-white text-sm font-medium mb-2 block">Display Name</label>
                    <Input
                      value={formData.display_name}
                      onChange={(e) => handleInputChange('display_name', e.target.value)}
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-pink-500"
                      placeholder="Your display name"
                    />
                  </div>

                  <div>
                    <label className="text-white text-sm font-medium mb-2 block">Username</label>
                    <div className="relative">
                      <AtSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/50" />
                      <Input
                        value={formData.username}
                        onChange={(e) => handleInputChange('username', e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                        className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-pink-500"
                        placeholder="username"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-white text-sm font-medium mb-2 block">Email</label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/50" />
                      <Input
                        value={profile?.email || ''}
                        disabled
                        className="pl-10 bg-white/5 border-white/10 text-white/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-white text-sm font-medium mb-2 block">Bio</label>
                    <Textarea
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-pink-500 resize-none"
                      placeholder="Tell us about yourself..."
                      rows={3}
                    />
                  </div>

                  <div>
                    <label className="text-white text-sm font-medium mb-2 block">Status Message</label>
                    <div className="relative">
                      <MessageSquare className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-white/50" />
                      <Input
                        value={formData.status_message}
                        onChange={(e) => handleInputChange('status_message', e.target.value)}
                        className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-pink-500"
                        placeholder="What's on your mind?"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-white text-sm font-medium mb-2 block">Status</label>
                    <Select value={formData.status} onValueChange={(value) => handleInputChange('status', value)}>
                      <SelectTrigger className="bg-white/10 border-white/20 text-white focus:border-pink-500">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="bg-gray-900 border-gray-700">
                        <SelectItem value="online" className="text-white hover:bg-gray-800">🟢 Online</SelectItem>
                        <SelectItem value="away" className="text-white hover:bg-gray-800">🟡 Away</SelectItem>
                        <SelectItem value="busy" className="text-white hover:bg-gray-800">🔴 Busy</SelectItem>
                        <SelectItem value="offline" className="text-white hover:bg-gray-800">⚫ Offline</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Theme Customization */}
          <div className="space-y-6">
            <Card className="bg-white/10 backdrop-blur-sm border border-white/20">
              <CardHeader>
                <CardTitle className="text-white font-heading flex items-center">
                  <Palette className="h-5 w-5 mr-2" />
                  Theme Customization
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Existing Themes */}
                <div>
                  <label className="text-white text-sm font-medium mb-3 block">Choose Theme</label>
                  <div className="grid grid-cols-2 gap-3">
                    {themes.map((theme) => (
                      <button
                        key={theme.id}
                        onClick={() => setActiveTheme(theme.id)}
                        className={`p-3 rounded-lg border-2 transition-all ${
                          theme.is_active 
                            ? 'border-pink-500 bg-pink-500/20' 
                            : 'border-white/20 bg-white/5 hover:border-white/40'
                        }`}
                      >
                        <div className="flex items-center space-x-2 mb-2">
                          <div 
                            className="w-4 h-4 rounded-full"
                            style={{ 
                              background: theme.gradient_start && theme.gradient_end 
                                ? `linear-gradient(135deg, ${theme.gradient_start}, ${theme.gradient_end})`
                                : theme.primary_color || '#8B5CF6'
                            }}
                          ></div>
                          <span className="text-white text-sm font-medium">{theme.theme_name}</span>
                        </div>
                        {theme.is_active && (
                          <div className="text-pink-400 text-xs">✓ Active</div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Create Custom Theme */}
                <div className="border-t border-white/10 pt-6">
                  <h4 className="text-white font-medium mb-4">Create Custom Theme</h4>
                  
                  <div className="space-y-4">
                    <Input
                      value={customTheme.theme_name}
                      onChange={(e) => setCustomTheme(prev => ({ ...prev, theme_name: e.target.value }))}
                      className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-pink-500"
                      placeholder="Theme name"
                    />

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-white text-xs mb-1 block">Primary Color</label>
                        <input
                          type="color"
                          value={customTheme.primary_color}
                          onChange={(e) => setCustomTheme(prev => ({ ...prev, primary_color: e.target.value }))}
                          className="w-full h-10 rounded-lg border border-white/20 bg-white/10"
                        />
                      </div>
                      <div>
                        <label className="text-white text-xs mb-1 block">Accent Color</label>
                        <input
                          type="color"
                          value={customTheme.accent_color}
                          onChange={(e) => setCustomTheme(prev => ({ ...prev, accent_color: e.target.value }))}
                          className="w-full h-10 rounded-lg border border-white/20 bg-white/10"
                        />
                      </div>
                      <div>
                        <label className="text-white text-xs mb-1 block">Gradient Start</label>
                        <input
                          type="color"
                          value={customTheme.gradient_start}
                          onChange={(e) => setCustomTheme(prev => ({ ...prev, gradient_start: e.target.value }))}
                          className="w-full h-10 rounded-lg border border-white/20 bg-white/10"
                        />
                      </div>
                      <div>
                        <label className="text-white text-xs mb-1 block">Gradient End</label>
                        <input
                          type="color"
                          value={customTheme.gradient_end}
                          onChange={(e) => setCustomTheme(prev => ({ ...prev, gradient_end: e.target.value }))}
                          className="w-full h-10 rounded-lg border border-white/20 bg-white/10"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-white text-xs mb-1 block">Chat Bubble Color</label>
                      <input
                        type="color"
                        value={customTheme.chat_bubble_color}
                        onChange={(e) => setCustomTheme(prev => ({ ...prev, chat_bubble_color: e.target.value }))}
                        className="w-full h-10 rounded-lg border border-white/20 bg-white/10"
                      />
                    </div>

                    <Button
                      onClick={handleCreateTheme}
                      className="w-full bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white rounded-lg"
                    >
                      Create Theme
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;