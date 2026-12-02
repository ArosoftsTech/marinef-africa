import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HomePartners from './HomePartners';
import * as db from '../../lib/db';
import { INITIAL_PARTNERS } from '../../data/partnersData';

// Mock matchMedia for window
beforeEach(() => {
  window.matchMedia = vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  }));
});

describe('HomePartners Component', () => {
  it('renders the partners section with title and subtitle', () => {
    render(<HomePartners />);

    expect(screen.getByRole('heading', { name: /Nos partenaires/i })).toBeInTheDocument();
    expect(screen.getByText(/Alliances & Écosystème/i)).toBeInTheDocument();
    expect(document.getElementById('partners-section')).toBeInTheDocument();
  });

  it('renders custom title when prop is provided', () => {
    render(<HomePartners title="Alliances Stratégiques 2026" />);

    expect(screen.getByRole('heading', { name: /Alliances Stratégiques 2026/i })).toBeInTheDocument();
  });

  it('renders partner category filter tabs', () => {
    render(<HomePartners />);

    expect(screen.getByRole('tab', { name: /Tous les partenaires/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Institutionnels/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Banques & Finance/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Entreprises/i })).toBeInTheDocument();
  });

  it('renders example partners with alt text on logos', () => {
    render(<HomePartners />);

    const bankLogo = screen.getAllByAltText(/Partenaire exemple — Banque Maritime de Développement/i);
    expect(bankLogo.length).toBeGreaterThan(0);
  });

  it('toggles pause and play button on click', () => {
    render(<HomePartners />);

    const pauseBtn = screen.getByRole('button', { name: /Mettre en pause le défilement automatique/i });
    expect(pauseBtn).toBeInTheDocument();
    expect(pauseBtn).toHaveAttribute('aria-pressed', 'false');

    // Click to pause
    fireEvent.click(pauseBtn);

    const playBtn = screen.getByRole('button', { name: /Reprendre le défilement automatique/i });
    expect(playBtn).toBeInTheDocument();
    expect(playBtn).toHaveAttribute('aria-pressed', 'true');
  });

  it('does NOT render the section if no active partners exist', () => {
    vi.spyOn(db, 'getPartners').mockReturnValueOnce([]);

    const { container } = render(<HomePartners />);
    expect(container.firstChild).toBeNull();
  });

  it('filters partners when a category tab is clicked', () => {
    render(<HomePartners />);

    const bankTab = screen.getByRole('tab', { name: /Banques & Finance/i });
    fireEvent.click(bankTab);

    // Active tab is now Banques
    expect(bankTab).toHaveAttribute('aria-selected', 'true');

    // Check that bank partner is rendered
    expect(screen.getAllByAltText(/Banque Maritime/i).length).toBeGreaterThan(0);
  });
});

