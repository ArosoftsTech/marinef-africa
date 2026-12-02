import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAdminBlog } from './useAdminBlog';
import type { BlogPost } from '../../../types';

function seedPosts(data: BlogPost[]) {
  localStorage.setItem('mfg_blog_posts', JSON.stringify(data));
}

const samplePosts: BlogPost[] = [
  {
    id: 'post-1', title: 'Article Un', subtitle: 'Sous-titre 1', excerpt: 'Résumé un',
    content: 'Contenu complet de l\'article un.', category: 'Éducation',
    date: '2026-06-01', author: 'Admin', image: 'https://example.com/img1.jpg',
    readTime: '3 min', likes: 10, comments: [],
  } as unknown as BlogPost & { status: string },
  {
    id: 'post-2', title: 'Article Deux', subtitle: '', excerpt: 'Résumé deux',
    content: 'Contenu complet de l\'article deux.', category: 'Environnement',
    date: '2026-05-15', author: 'Admin', image: 'https://example.com/img2.jpg',
    readTime: '4 min', likes: 5, comments: [{ id: 'c1', author: 'User', text: 'Super!', date: '2026-05-16' }],
  } as unknown as BlogPost & { status: string },
];

describe('useAdminBlog', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('initialise avec les articles du localStorage', () => {
    seedPosts(samplePosts);

    const { result } = renderHook(() => useAdminBlog(vi.fn(), vi.fn()));

    expect(result.current.cmsPosts).toHaveLength(2);
    expect(result.current.cmsPosts[0].title).toBe('Article Un');
    expect(result.current.cmsPosts[1].title).toBe('Article Deux');
  });

  it('initialise avec les articles par défaut si localStorage vide (initDB)', () => {
    const { result } = renderHook(() => useAdminBlog(vi.fn(), vi.fn()));
    // initDB seed des articles de blog par défaut
    expect(result.current.cmsPosts.length).toBeGreaterThanOrEqual(1);
  });

  it('handleCreateOrEditPostSubmit crée un nouvel article', () => {
    seedPosts(samplePosts);
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminBlog(vi.fn(), showToast));

    act(() => {
      result.current.setPostTitle('Nouvel Article');
      result.current.setPostExcerpt('Résumé du nouvel article');
      result.current.setPostContent('Contenu complet du nouvel article.');
      result.current.setPostCategory('Partenariats');
    });

    act(() => {
      result.current.handleCreateOrEditPostSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.cmsPosts).toHaveLength(3);
    expect(result.current.cmsPosts[0].title).toBe('Nouvel Article');
    expect(result.current.cmsPosts[0].category).toBe('Partenariats');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('publiée'),
      'success',
    );
    // Formulaire réinitialisé
    expect(result.current.postTitle).toBe('');
    expect(result.current.postExcerpt).toBe('');
    expect(result.current.postContent).toBe('');
  });

  it('handleCreateOrEditPostSubmit rejette si champs manquants', () => {
    seedPosts(samplePosts);
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminBlog(vi.fn(), showToast));

    act(() => {
      result.current.setPostTitle('Titre seul');
      // Pas d'excerpt ni de content
    });

    act(() => {
      result.current.handleCreateOrEditPostSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('renseigner'),
      'error',
    );
    expect(result.current.cmsPosts).toHaveLength(2); // Pas d'ajout
  });

  it('handleCreateOrEditPostSubmit modifie un article existant', () => {
    seedPosts(samplePosts);
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminBlog(vi.fn(), showToast));

    act(() => {
      result.current.startEditPost(samplePosts[0]);
    });

    act(() => {
      result.current.setPostTitle('Article Un Modifié');
    });

    act(() => {
      result.current.handleCreateOrEditPostSubmit({ preventDefault: vi.fn() } as any);
    });

    expect(result.current.cmsPosts).toHaveLength(2);
    expect(result.current.cmsPosts[0].title).toBe('Article Un Modifié');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('modifiée'),
      'success',
    );
    expect(result.current.selectedPostToEdit).toBeNull();
  });

  it('handleToggleCMSStatus bascule le statut de Publié à Brouillon', () => {
    // Posts seedés avec le champ status
    const postsWithStatus = samplePosts.map(p => ({ ...p, status: 'Publié' }));
    seedPosts(postsWithStatus as any);

    const { result } = renderHook(() => useAdminBlog(vi.fn(), vi.fn()));

    act(() => {
      result.current.handleToggleCMSStatus('post-1');
    });

    const toggled = result.current.cmsPosts.find(p => p.id === 'post-1');
    expect((toggled as any).status).toBe('Brouillon');
  });

  it('handleDeletePost appelle triggerConfirm puis supprime', () => {
    seedPosts(samplePosts);
    let confirmCallback: (() => void) | null = null;
    const triggerConfirm = vi.fn((_t: string, _m: string, cb: () => void) => { confirmCallback = cb; });
    const showToast = vi.fn();

    const { result } = renderHook(() => useAdminBlog(triggerConfirm, showToast));

    act(() => { result.current.handleDeletePost('post-1'); });
    expect(triggerConfirm).toHaveBeenCalled();

    act(() => { confirmCallback!(); });

    expect(result.current.cmsPosts).toHaveLength(1);
    expect(result.current.cmsPosts[0].id).toBe('post-2');
    expect(showToast).toHaveBeenCalledWith(
      expect.stringContaining('supprimée'),
      'success',
    );
  });

  it('startEditPost remplit le formulaire avec les données de l\'article', () => {
    seedPosts(samplePosts);

    const { result } = renderHook(() => useAdminBlog(vi.fn(), vi.fn()));

    act(() => {
      result.current.startEditPost(samplePosts[1]);
    });

    expect(result.current.selectedPostToEdit?.id).toBe('post-2');
    expect(result.current.postTitle).toBe('Article Deux');
    expect(result.current.postExcerpt).toBe('Résumé deux');
    expect(result.current.postContent).toBe("Contenu complet de l'article deux.");
    expect(result.current.postCategory).toBe('Environnement');
  });

  it('persiste les articles dans localStorage après création', () => {
    seedPosts([]);
    const { result } = renderHook(() => useAdminBlog(vi.fn(), vi.fn()));

    act(() => {
      result.current.setPostTitle('Article Persisté');
      result.current.setPostExcerpt('Résumé');
      result.current.setPostContent('Contenu.');
    });

    act(() => {
      result.current.handleCreateOrEditPostSubmit({ preventDefault: vi.fn() } as any);
    });

    const stored = JSON.parse(localStorage.getItem('mfg_blog_posts') || '[]');
    expect(stored).toHaveLength(1);
    expect(stored[0].title).toBe('Article Persisté');
  });
});
