import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Database } from '@/integrations/supabase/types';

type UserTheme = Database['public']['Tables']['user_themes']['Row'];

interface ThemeContextType {
  currentTheme: UserTheme | null;
  themes: UserTheme[];
  setActiveTheme: (themeId: string) => Promise<void>;
  createCustomTheme: (theme: Omit<UserTheme, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => Promise<void>;
  loading: boolean;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentTheme, setCurrentTheme] = useState<UserTheme | null>(null);
  const [themes, setThemes] = useState<UserTheme[]>([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const getUser = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        setUser(user);
        if (user) {
          await fetchUserThemes(user.id);
        }
      } catch (error) {
        console.error('Error getting user:', error);
      } finally {
        setLoading(false);
      }
    };

    getUser();
  }, []);

  const fetchUserThemes = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('user_themes')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setThemes(data || []);
      
      const activeTheme = data?.find(theme => theme.is_active);
      if (activeTheme) {
        setCurrentTheme(activeTheme);
        applyTheme(activeTheme);
      } else {
        await createDefaultTheme(userId);
      }
    } catch (error) {
      console.error('Error fetching themes:', error);
    }
  };

  const createDefaultTheme = async (userId: string) => {
    try {
      const defaultTheme = {
        user_id: userId,
        theme_name: 'Neon Purple',
        primary_color: '#8B5CF6',
        gradient_start: '#7C3AED',
        gradient_end: '#EC4899',
        accent_color: '#F59E0B',
        chat_bubble_color: '#6366F1',
        is_active: true
      };

      const { data, error } = await supabase
        .from('user_themes')
        .insert(defaultTheme)
        .select()
        .single();

      if (error) throw error;

      setCurrentTheme(data);
      setThemes([data]);
      applyTheme(data);
    } catch (error) {
      console.error('Error creating default theme:', error);
    }
  };

  const applyTheme = (theme: UserTheme) => {
    const root = document.documentElement;
    
    if (theme.primary_color) {
      root.style.setProperty('--theme-primary', theme.primary_color);
    }
    if (theme.gradient_start && theme.gradient_end) {
      root.style.setProperty('--theme-gradient', `linear-gradient(135deg, ${theme.gradient_start}, ${theme.gradient_end})`);
    }
    if (theme.accent_color) {
      root.style.setProperty('--theme-accent', theme.accent_color);
    }
    if (theme.chat_bubble_color) {
      root.style.setProperty('--theme-bubble', theme.chat_bubble_color);
    }
  };

  const setActiveTheme = async (themeId: string) => {
    if (!user) return;

    try {
      await supabase
        .from('user_themes')
        .update({ is_active: false })
        .eq('user_id', user.id);

      await supabase
        .from('user_themes')
        .update({ is_active: true })
        .eq('id', themeId);

      const newActiveTheme = themes.find(theme => theme.id === themeId);
      if (newActiveTheme) {
        setCurrentTheme(newActiveTheme);
        applyTheme(newActiveTheme);
        
        setThemes(themes.map(theme => ({
          ...theme,
          is_active: theme.id === themeId
        })));
      }
    } catch (error) {
      console.error('Error setting active theme:', error);
    }
  };

  const createCustomTheme = async (themeData: Omit<UserTheme, 'id' | 'user_id' | 'created_at' | 'updated_at'>) => {
    if (!user) return;

    try {
      await supabase
        .from('user_themes')
        .update({ is_active: false })
        .eq('user_id', user.id);

      const { data, error } = await supabase
        .from('user_themes')
        .insert({
          ...themeData,
          user_id: user.id,
          is_active: true
        })
        .select()
        .single();

      if (error) throw error;

      setCurrentTheme(data);
      setThemes([data, ...themes.map(theme => ({ ...theme, is_active: false }))]);
      applyTheme(data);
    } catch (error) {
      console.error('Error creating custom theme:', error);
    }
  };

  const value: ThemeContextType = {
    currentTheme,
    themes,
    setActiveTheme,
    createCustomTheme,
    loading
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};