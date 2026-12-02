import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase, isSupabaseAvailable, DbBlogComment } from '../lib/supabase';
import type { Comment } from '../types';
import { logger } from '../lib/logger';

const STORAGE_KEY_PREFIX = 'mfg_blog_comments_';

function getLocalComments(postId: string): Comment[] {
  try {
    return JSON.parse(localStorage.getItem(`${STORAGE_KEY_PREFIX}${postId}`) || '[]');
  } catch { return []; }
}

function saveLocalComments(postId: string, comments: Comment[]) {
  try {
    localStorage.setItem(`${STORAGE_KEY_PREFIX}${postId}`, JSON.stringify(comments));
  } catch {}
}

function mapDbCommentToComment(db: DbBlogComment): Comment {
  return {
    id: db.id,
    author: db.author,
    text: db.text,
    date: new Date(db.date || db.created_at).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'long', year: 'numeric'
    }),
  };
}

interface UseBlogCommentsReturn {
  comments: Comment[];
  addComment: (author: string, text: string) => Promise<void>;
  deleteComment: (id: string) => Promise<void>;
  isSubmitting: boolean;
  isLoading: boolean;
  error: string | null;
}

export function useBlogComments(postId: string): UseBlogCommentsReturn {
  const [comments, setComments] = useState<Comment[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const channelRef = useRef<any>(null);

  // Load comments from Supabase on mount (if available)
  useEffect(() => {
    setIsLoading(true);
    setComments([]); // Clear previous post's comments

    if (!isSupabaseAvailable() || !postId) {
      setComments(getLocalComments(postId));
      setIsLoading(false);
      return;
    }

    // Fetch initial comments
    supabase
      .from('blog_comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true })
      .then(({ data, error: fetchError }) => {
        if (!fetchError && data) {
          const mapped = data.map(mapDbCommentToComment);
          setComments(mapped);
          saveLocalComments(postId, mapped);
        } else {
          // Fallback to local
          setComments(getLocalComments(postId));
        }
        setIsLoading(false);
      });

    // Subscribe to Realtime changes
    const channel = supabase
      .channel(`blog-comments-${postId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'blog_comments',
          filter: `post_id=eq.${postId}`,
        },
        (payload) => {
          const newComment = mapDbCommentToComment(payload.new as DbBlogComment);
          setComments(prev => {
            // Avoid duplicates
            if (prev.some(c => c.id === newComment.id)) return prev;
            const updated = [...prev, newComment];
            saveLocalComments(postId, updated);
            return updated;
          });
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'DELETE',
          schema: 'public',
          table: 'blog_comments',
          filter: `post_id=eq.${postId}`,
        },
        (payload) => {
          const deletedId = payload.old.id;
          setComments(prev => {
            const updated = prev.filter(c => c.id !== deletedId);
            saveLocalComments(postId, updated);
            return updated;
          });
        }
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        supabase.removeChannel(channelRef.current);
      }
    };
  }, [postId]);

  const addComment = useCallback(async (author: string, text: string) => {
    if (!author.trim() || !text.trim()) return;
    if (!postId) return; // No article selected
    setIsSubmitting(true);
    setError(null);

    if (isSupabaseAvailable()) {
      const { data, error: insertError } = await supabase
        .from('blog_comments')
        .insert({
          post_id: postId,
          author: author.trim(),
          text: text.trim(),
        })
        .select()
        .single();

      if (insertError) {
        logger.error('[Comments] Supabase insert failed:', insertError);
        // Fallback to local
        const localComment: Comment = {
          id: `local-${Date.now()}`,
          author: author.trim(),
          text: text.trim(),
          date: "À l'instant",
        };
        setComments(prev => {
          const updated = [...prev, localComment];
          saveLocalComments(postId, updated);
          return updated;
        });
      }
      // If successful, Realtime will update the list automatically
    } else {
      // Offline mode: save locally
      const localComment: Comment = {
        id: `local-${Date.now()}`,
        author: author.trim(),
        text: text.trim(),
        date: "À l'instant",
      };
      setComments(prev => {
        const updated = [...prev, localComment];
        saveLocalComments(postId, updated);
        return updated;
      });
    }

    setIsSubmitting(false);
  }, [postId]);

  const deleteComment = useCallback(async (id: string) => {
    if (isSupabaseAvailable()) {
      await supabase.from('blog_comments').delete().eq('id', id);
    }
    setComments(prev => {
      const updated = prev.filter(c => c.id !== id);
      saveLocalComments(postId, updated);
      return updated;
    });
  }, [postId]);

  return { comments, addComment, deleteComment, isSubmitting, isLoading, error };
}
