import React, { useState } from 'react';
import { getBlogPosts, saveBlogPosts } from '../../../lib/db';
import { BlogPost } from '../../../types';
import { uploadToSupabase, isSupabaseImage, deleteFromSupabase } from '../../../lib/upload';

export interface UseAdminBlogReturn {
  cmsPosts: BlogPost[];
  setCmsPosts: (v: BlogPost[]) => void;
  selectedPostToEdit: BlogPost | null;
  setSelectedPostToEdit: (v: BlogPost | null) => void;
  isCreatingPost: boolean;
  setIsCreatingPost: (v: boolean) => void;
  postTitle: string;
  setPostTitle: (v: string) => void;
  postSubtitle: string;
  setPostSubtitle: (v: string) => void;
  postExcerpt: string;
  setPostExcerpt: (v: string) => void;
  postContent: string;
  setPostContent: (v: string) => void;
  postCategory: string;
  setPostCategory: (v: string) => void;
  postAuthor: string;
  setPostAuthor: (v: string) => void;
  postImage: string;
  setPostImage: (v: string) => void;
  isUploading: boolean;
  uploadProgress: number;
  uploadImageToSupabase: (file: File, onUrl: (url: string) => void) => Promise<void>;
  deleteSupabaseImage: (url: string) => Promise<void>;
  handleToggleCMSStatus: (postId: string) => void;
  handleDeletePost: (postId: string) => void;
  handleCreateOrEditPostSubmit: (e: React.FormEvent) => void;
  startEditPost: (post: BlogPost) => void;
}

export function useAdminBlog(
  triggerConfirm: (title: string, message: string, onConfirm: () => void) => void,
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void,
): UseAdminBlogReturn {
  const [cmsPosts, setCmsPosts] = useState<BlogPost[]>(() => getBlogPosts());

  const [selectedPostToEdit, setSelectedPostToEdit] = useState<BlogPost | null>(null);
  const [isCreatingPost, setIsCreatingPost] = useState(false);
  const [postTitle, setPostTitle] = useState('');
  const [postSubtitle, setPostSubtitle] = useState('');
  const [postExcerpt, setPostExcerpt] = useState('');
  const [postContent, setPostContent] = useState('');
  const [postCategory, setPostCategory] = useState('Autonomisation');
  const [postAuthor, setPostAuthor] = useState('Secrétariat Global d\'Abidjan');
  const [postImage, setPostImage] = useState('https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&q=80&w=800');

  // Upload state
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const uploadImageToSupabase = async (file: File, onUrl: (url: string) => void) => {
    setIsUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToSupabase(file, {
        folder: 'blog',
        prefix: 'blog_',
        onProgress: (pct) => setUploadProgress(pct),
      });
      if (url) {
        onUrl(url);
        showToast('Image uploadée avec succès !', 'success');
      } else {
        showToast('Erreur lors de l\'upload de l\'image.', 'error');
      }
    } catch (e) {
      showToast('Erreur lors de l\'upload de l\'image.', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  const deleteSupabaseImage = async (url: string) => {
    if (!isSupabaseImage(url)) return;
    triggerConfirm('Supprimer l\'image', 'Voulez-vous supprimer cette image du serveur ?', async () => {
      const ok = await deleteFromSupabase(url);
      if (ok) {
        setPostImage('');
        showToast('Image supprimée du serveur.', 'success');
      } else {
        showToast('Erreur lors de la suppression.', 'error');
      }
    });
  };

  const handleToggleCMSStatus = (postId: string) => {
    const updated = cmsPosts.map(p => p.id === postId ? { ...p, status: (p as any).status === 'Publié' ? 'Brouillon' : 'Publié' } : p);
    setCmsPosts(updated); saveBlogPosts(updated);
  };

  const handleDeletePost = (postId: string) => {
    triggerConfirm('Supprimer définitivement la dépêche', 'Êtes-vous sûr de vouloir supprimer cette dépêche ?', () => {
      const post = cmsPosts.find(p => p.id === postId);
      const updated = cmsPosts.filter(p => p.id !== postId);
      setCmsPosts(updated); saveBlogPosts(updated);
      // Delete associated image from Supabase
      if (post?.image && isSupabaseImage(post.image)) {
        deleteFromSupabase(post.image);
      }
      showToast('La dépêche d\'actualité a été supprimée.', 'success');
    });
  };

  const handleCreateOrEditPostSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postTitle || !postExcerpt || !postContent) { showToast('Veuillez renseigner le titre, le résumé et le contenu.', 'error'); return; }
    if (selectedPostToEdit) {
      const updated = cmsPosts.map(p => p.id === selectedPostToEdit.id ? { ...p, title: postTitle, subtitle: postSubtitle, excerpt: postExcerpt, content: postContent, category: postCategory, author: postAuthor, image: postImage, date: new Date().toISOString().split('T')[0] } : p);
      setCmsPosts(updated); saveBlogPosts(updated); setSelectedPostToEdit(null);
      showToast('Dépêche modifiée avec succès.', 'success');
    } else {
      const newPost: BlogPost = { id: postTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || String(Date.now()), title: postTitle, subtitle: postSubtitle, excerpt: postExcerpt, content: postContent, category: postCategory, author: postAuthor, image: postImage, date: new Date().toISOString().split('T')[0], readTime: `${Math.max(2, Math.ceil(postContent.split(/\s+/).length / 200))} min`, likes: 0, comments: [] };
      (newPost as any).status = 'Publié';
      const updated = [newPost, ...cmsPosts];
      setCmsPosts(updated); saveBlogPosts(updated); setIsCreatingPost(false);
      showToast('Nouvelle dépêche d\'actualité publiée !', 'success');
    }
    setPostTitle(''); setPostSubtitle(''); setPostExcerpt(''); setPostContent(''); setSelectedPostToEdit(null);
  };

  const startEditPost = (post: BlogPost) => {
    setSelectedPostToEdit(post); setIsCreatingPost(false);
    setPostTitle(post.title); setPostSubtitle(post.subtitle || ''); setPostExcerpt(post.excerpt);
    setPostContent(post.content); setPostCategory(post.category); setPostAuthor(post.author); setPostImage(post.image);
  };

  return {
    cmsPosts, setCmsPosts,
    selectedPostToEdit, setSelectedPostToEdit, isCreatingPost, setIsCreatingPost,
    postTitle, setPostTitle, postSubtitle, setPostSubtitle,
    postExcerpt, setPostExcerpt, postContent, setPostContent,
    postCategory, setPostCategory, postAuthor, setPostAuthor, postImage, setPostImage,
    isUploading, uploadProgress, uploadImageToSupabase, deleteSupabaseImage,
    handleToggleCMSStatus, handleDeletePost, handleCreateOrEditPostSubmit, startEditPost,
  };
}
