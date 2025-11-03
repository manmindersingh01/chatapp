import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { MessageCircle, Sparkles, Users, Zap, ArrowRight, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

type Profile = Database['public']['Tables']['profiles']['Row'];

const Home: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeUsers, setActiveUsers] = useState<Profile[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('*')
        .order('last_seen', { ascending: false })
        .limit(6);

      if (error) throw error;

      setActiveUsers(profiles || []);
      
      const { count } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });
      
      setTotalUsers(count || 0);
    } catch (error) {
      console.error('Error fetching stats:', error);
    }
  };

  const handleGetStarted = () => {
    if (user) {
      navigate('/dashboard');
    } else {
      navigate('/signup');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-yellow-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-1000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-cyan-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-pulse delay-500"></div>
      </div>

      {/* Navigation */}
      <nav className="relative z-10 flex items-center justify-between p-6 backdrop-blur-sm bg-white/5 border-b border-white/10">
        <div className="flex items-center space-x-2">
          <div className="w-10 h-10 bg-gradient-to-r from-pink-500 to-violet-500 rounded-xl flex items-center justify-center">
            <MessageCircle className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-white font-heading">ChatVibe</span>
        </div>
        
        <div className="flex items-center space-x-4">
          {user ? (
            <Button 
              onClick={() => navigate('/dashboard')}
              className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white font-semibold px-6 py-2 rounded-full transition-all duration-300 transform hover:scale-105"
            >
              Dashboard
            </Button>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" className="text-white hover:bg-white/10 rounded-full px-6">
                  Login
                </Button>
              </Link>
              <Link to="/signup">
                <Button className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white font-semibold px-6 py-2 rounded-full transition-all duration-300 transform hover:scale-105">
                  Sign Up
                </Button>
              </Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative z-10 container mx-auto px-6 pt-20 pb-32">
        <div className="text-center max-w-4xl mx-auto">
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-8 border border-white/20">
            <Sparkles className="h-4 w-4 text-yellow-400" />
            <span className="text-white text-sm font-medium">The Future of Chat is Here</span>
          </div>
          
          <h1 className="text-6xl md:text-8xl font-black text-white mb-6 font-heading leading-tight">
            Chat Like
            <span className="bg-gradient-to-r from-pink-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent"> Never </span>
            Before
          </h1>
          
          <p className="text-xl md:text-2xl text-white/80 mb-12 max-w-2xl mx-auto leading-relaxed">
            Experience the ultimate Gen Z chat app with AR filters, custom themes, voice messages, and story-style status updates. It's TikTok meets Discord with maximum vibes! ✨
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
            <Button 
              onClick={handleGetStarted}
              size="lg"
              className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white font-bold px-8 py-4 rounded-full text-lg transition-all duration-300 transform hover:scale-105 shadow-2xl"
            >
              Get Started
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            
            <Button 
              variant="outline" 
              size="lg"
              className="border-2 border-white/30 text-white hover:bg-white/10 backdrop-blur-sm px-8 py-4 rounded-full text-lg transition-all duration-300"
            >
              <Play className="mr-2 h-5 w-5" />
              Watch Demo
            </Button>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="relative z-10 container mx-auto px-6 py-20">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 font-heading">
            Features That Hit Different
          </h2>
          <p className="text-xl text-white/70 max-w-2xl mx-auto">
            Everything you need for the ultimate chat experience, designed for the digital generation
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            {
              icon: <MessageCircle className="h-8 w-8" />,
              title: "Floating Chat Bubbles",
              description: "Custom emoji reactions, GIF integration, and animated message effects that make every conversation pop",
              gradient: "from-pink-500 to-rose-500"
            },
            {
              icon: <Sparkles className="h-8 w-8" />,
              title: "AR Filters & Effects",
              description: "Transform your video calls with stunning AR filters and real-time effects that bring conversations to life",
              gradient: "from-purple-500 to-violet-500"
            },
            {
              icon: <Users className="h-8 w-8" />,
              title: "Story-Style Status",
              description: "Share your moments with disappearing stories, custom backgrounds, and interactive status updates",
              gradient: "from-cyan-500 to-blue-500"
            },
            {
              icon: <Zap className="h-8 w-8" />,
              title: "Voice Waveforms",
              description: "Send voice messages with beautiful animated waveforms and crystal-clear audio quality",
              gradient: "from-yellow-500 to-orange-500"
            },
            {
              icon: <Sparkles className="h-8 w-8" />,
              title: "Custom Themes",
              description: "Create your perfect vibe with customizable themes, gradients, and neon accent colors",
              gradient: "from-green-500 to-emerald-500"
            },
            {
              icon: <MessageCircle className="h-8 w-8" />,
              title: "Gesture Navigation",
              description: "Swipe, tap, and gesture your way through conversations with intuitive mobile-first design",
              gradient: "from-indigo-500 to-purple-500"
            }
          ].map((feature, index) => (
            <Card key={index} className="bg-white/5 backdrop-blur-sm border border-white/10 hover:bg-white/10 transition-all duration-300 transform hover:scale-105 group">
              <CardContent className="p-8">
                <div className={`w-16 h-16 bg-gradient-to-r ${feature.gradient} rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <div className="text-white">
                    {feature.icon}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-white mb-4 font-heading">{feature.title}</h3>
                <p className="text-white/70 leading-relaxed">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Stats Section */}
      <div className="relative z-10 container mx-auto px-6 py-20">
        <div className="bg-white/5 backdrop-blur-sm rounded-3xl border border-white/10 p-12">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <div>
              <div className="text-4xl md:text-5xl font-black text-white mb-2 font-heading">
                {totalUsers}+
              </div>
              <p className="text-white/70 text-lg">Active Users</p>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-black text-white mb-2 font-heading">
                24/7
              </div>
              <p className="text-white/70 text-lg">Always Online</p>
            </div>
            <div>
              <div className="text-4xl md:text-5xl font-black text-white mb-2 font-heading">
                ∞
              </div>
              <p className="text-white/70 text-lg">Endless Vibes</p>
            </div>
          </div>
        </div>
      </div>

      {/* Active Users Preview */}
      {activeUsers.length > 0 && (
        <div className="relative z-10 container mx-auto px-6 py-20">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 font-heading">
              Join the Community
            </h2>
            <p className="text-white/70 text-lg">
              See who's already vibing on ChatVibe
            </p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-4">
            {activeUsers.map((user, index) => (
              <div key={user.id} className="flex items-center space-x-3 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-violet-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm font-bold">
                    {user.display_name?.[0] || user.email[0].toUpperCase()}
                  </span>
                </div>
                <span className="text-white text-sm font-medium">
                  {user.display_name || user.username || 'Anonymous'}
                </span>
                <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CTA Section */}
      <div className="relative z-10 container mx-auto px-6 py-32">
        <div className="text-center">
          <h2 className="text-4xl md:text-6xl font-black text-white mb-6 font-heading">
            Ready to Start
            <span className="bg-gradient-to-r from-pink-400 to-violet-400 bg-clip-text text-transparent"> Chatting?</span>
          </h2>
          <p className="text-xl text-white/80 mb-12 max-w-2xl mx-auto">
            Join thousands of users already experiencing the future of communication
          </p>
          
          <Button 
            onClick={handleGetStarted}
            size="lg"
            className="bg-gradient-to-r from-pink-500 to-violet-500 hover:from-pink-600 hover:to-violet-600 text-white font-bold px-12 py-6 rounded-full text-xl transition-all duration-300 transform hover:scale-105 shadow-2xl"
          >
            Start Chatting Now
            <ArrowRight className="ml-3 h-6 w-6" />
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/10 bg-white/5 backdrop-blur-sm">
        <div className="container mx-auto px-6 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <div className="w-8 h-8 bg-gradient-to-r from-pink-500 to-violet-500 rounded-lg flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white font-heading">ChatVibe</span>
            </div>
            
            <div className="text-white/60 text-sm">
              © 2024 ChatVibe. Made with ❤️ for Gen Z
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;