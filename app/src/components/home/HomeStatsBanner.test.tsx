import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import HomeStatsBanner from './HomeStatsBanner';

describe('HomeStatsBanner', () => {
  it('renders the 4 statistics with correct values and labels', () => {
    render(<HomeStatsBanner />);

    expect(screen.getByText('★ 3')).toBeInTheDocument();
    expect(screen.getByText("Projets Active d'Urgence")).toBeInTheDocument();

    expect(screen.getByText('★ 8 000+')).toBeInTheDocument();
    expect(screen.getByText('Bénéficiaires Directes')).toBeInTheDocument();

    expect(screen.getByText('★ 5')).toBeInTheDocument();
    expect(screen.getByText('Océans Unis sous un Dôme')).toBeInTheDocument();

    expect(screen.getByText('★ 1')).toBeInTheDocument();
    expect(screen.getByText('Fondation Souveraine')).toBeInTheDocument();
  });

  it('renders the section with correct id', () => {
    render(<HomeStatsBanner />);
    const section = document.getElementById('statistics-banner');
    expect(section).toBeInTheDocument();
  });

  it('renders 4 stat items and 3 separator lines (on md+)', () => {
    const { container } = render(<HomeStatsBanner />);
    // 4 stat items inside flex-wrap container
    const statLabels = container.querySelectorAll('.flex-col.items-center');
    expect(statLabels.length).toBe(4);
    // 3 separator divs
    const separators = container.querySelectorAll('.w-px.h-8');
    expect(separators.length).toBe(3);
  });
});
