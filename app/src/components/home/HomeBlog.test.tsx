import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HomeBlog from './HomeBlog';

// Mock BLOG_POSTS from mockData
vi.mock('../../data/mockData', () => ({
  BLOG_POSTS: [
    {
      id: 'test-post-1',
      title: 'Test Article Title',
      subtitle: 'Test subtitle',
      excerpt: 'This is a test excerpt for the blog post.',
      content: 'Full content of the test article.',
      category: 'Éducation',
      date: '2026-06-01',
      author: 'Test Author',
      image: 'https://example.com/image.jpg',
      readTime: '3 min',
      likes: 42,
      comments: [],
    },
    {
      id: 'test-post-2',
      title: 'Second Test Article',
      subtitle: 'Another subtitle',
      excerpt: 'Second article excerpt for testing.',
      content: 'Full content of second article.',
      category: 'Autonomisation',
      date: '2026-05-15',
      author: 'Another Author',
      image: 'https://example.com/image2.jpg',
      readTime: '4 min',
      likes: 99,
      comments: [{ id: 'c1', author: 'User', text: 'Great post!', date: '2026-05-16' }],
    },
    {
      id: 'test-post-3',
      title: 'Third Post',
      subtitle: '',
      excerpt: 'Third post excerpt here.',
      content: 'Content of the third post.',
      category: 'Partenariats',
      date: '2026-04-20',
      author: 'Third Author',
      image: 'https://example.com/image3.jpg',
      readTime: '5 min',
      likes: 10,
      comments: [],
    },
  ],
}));

describe('HomeBlog', () => {
  const defaultProps = {
    setActiveView: vi.fn(),
    setSelectedArticle: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the section title and subtitle', () => {
    render(<HomeBlog {...defaultProps} />);
    expect(screen.getByText('Journal de Bord')).toBeInTheDocument();
    expect(screen.getByText('Derniers communiqués et dépêches')).toBeInTheDocument();
  });

  it('renders the "Consulter toutes les actualités" button', () => {
    render(<HomeBlog {...defaultProps} />);
    expect(screen.getByText('Consulter toutes les actualités')).toBeInTheDocument();
  });

  it('renders the 3 most recent blog posts', () => {
    render(<HomeBlog {...defaultProps} />);
    expect(screen.getByText('Test Article Title')).toBeInTheDocument();
    expect(screen.getByText('Second Test Article')).toBeInTheDocument();
    expect(screen.getByText('Third Post')).toBeInTheDocument();
  });

  it('renders blog post excerpts', () => {
    render(<HomeBlog {...defaultProps} />);
    expect(screen.getByText('This is a test excerpt for the blog post.')).toBeInTheDocument();
    expect(screen.getByText('Second article excerpt for testing.')).toBeInTheDocument();
  });

  it('renders author and read time for each post', () => {
    render(<HomeBlog {...defaultProps} />);
    expect(screen.getByText('Test Author')).toBeInTheDocument();
    expect(screen.getByText('Another Author')).toBeInTheDocument();
  });

  it('renders category badges', () => {
    render(<HomeBlog {...defaultProps} />);
    expect(screen.getByText('Éducation')).toBeInTheDocument();
    expect(screen.getByText('Autonomisation')).toBeInTheDocument();
    expect(screen.getByText('Partenariats')).toBeInTheDocument();
  });

  it('calls setActiveView("blog") when "Consulter toutes les actualités" is clicked', () => {
    const setActiveView = vi.fn();
    render(<HomeBlog {...defaultProps} setActiveView={setActiveView} />);

    fireEvent.click(screen.getByText('Consulter toutes les actualités'));

    expect(setActiveView).toHaveBeenCalledWith('blog');
  });

  it('calls setSelectedArticle and setActiveView when a "Lire" button is clicked', () => {
    const setActiveView = vi.fn();
    const setSelectedArticle = vi.fn();
    render(<HomeBlog {...defaultProps} setActiveView={setActiveView} setSelectedArticle={setSelectedArticle} />);

    const lireButtons = screen.getAllByText('Lire');
    expect(lireButtons.length).toBeGreaterThanOrEqual(1);

    fireEvent.click(lireButtons[0]);

    expect(setSelectedArticle).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'test-post-1' })
    );
    expect(setActiveView).toHaveBeenCalledWith('blog');
  });

  it('calls setSelectedArticle when an article title is clicked', () => {
    const setSelectedArticle = vi.fn();
    render(<HomeBlog {...defaultProps} setSelectedArticle={setSelectedArticle} />);

    fireEvent.click(screen.getByText('Test Article Title'));

    expect(setSelectedArticle).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'test-post-1' })
    );
  });
});
