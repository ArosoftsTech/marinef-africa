import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { OrganigramMember } from '../../../types';
import MemberCarousel from './MemberCarousel';

const SAMPLE_MEMBERS: OrganigramMember[] = [
  {
    id: 'm1',
    name: 'Koura Niele Ouattara',
    position: 'Présidente',
    level: 0,
    sortOrder: 0,
    photo: '/team/koura-niele-ouattara.png',
    shortBio: 'Coordination stratégique et partenariats internationaux.',
    linkedinUrl: 'https://linkedin.com/in/koura',
    xUrl: 'https://x.com/koura',
  },
  {
    id: 'm2',
    name: 'Mme Popo née Ouattara Anne Siwagnomete',
    position: 'Santé, Éducation et Actions Sociales',
    level: 3,
    sortOrder: 1,
    // Sans photo PNG et sans réseaux sociaux
  },
];

describe('MemberCarousel (arches colorées)', () => {
  it('expose une région carrousel accessible et rend les membres honnêtement', () => {
    const onOpen = vi.fn();
    render(<MemberCarousel members={SAMPLE_MEMBERS} resetKey="all" onOpen={onOpen} />);

    const region = screen.getByRole('region', { name: /Membres du bureau/i });
    expect(region).toHaveAttribute('aria-roledescription', 'carrousel');

    // Membre avec PNG → image présente ; membre sans PNG → initiales PO en repli
    expect(screen.getByAltText(/Portrait de Koura Niele Ouattara/i)).toBeInTheDocument();
    expect(screen.getByText('PO')).toBeInTheDocument();

    // Membre 1 a ses réseaux sociaux, membre 2 n'en a aucun → une seule liste sociale
    const socialLists = screen.getAllByRole('list');
    expect(socialLists).toHaveLength(1);
  });

  it('ouvre la fiche au clic sur la carte mais pas au clic sur un réseau social', () => {
    const onOpen = vi.fn();
    render(<MemberCarousel members={SAMPLE_MEMBERS} resetKey="all" onOpen={onOpen} />);

    const linkedinLink = screen.getByRole('link', { name: /LinkedIn de Koura Niele Ouattara/i });
    expect(linkedinLink).toHaveAttribute('target', '_blank');
    expect(linkedinLink).toHaveAttribute('rel', 'noopener noreferrer');

    fireEvent.click(linkedinLink);
    expect(onOpen).not.toHaveBeenCalled();

    const cardButton = screen.getByRole('button', {
      name: /Ouvrir la fiche de Koura Niele Ouattara/i,
    });
    fireEvent.click(cardButton);
    expect(onOpen).toHaveBeenCalledTimes(1);
    expect(onOpen).toHaveBeenCalledWith(SAMPLE_MEMBERS[0]);
  });

  it('n’ouvre pas la fiche après un glissement de plus de 8 px', () => {
    const onOpen = vi.fn();
    const { container } = render(
      <MemberCarousel members={SAMPLE_MEMBERS} resetKey="all" onOpen={onOpen} />,
    );
    const scroller = container.querySelector('.member-carousel-scroller')!;
    fireEvent.pointerDown(scroller, { pointerType: 'mouse', button: 0, clientX: 200 });
    fireEvent.pointerMove(scroller, { pointerType: 'mouse', clientX: 160 }); // 40px > 8px
    fireEvent.pointerUp(scroller);

    const cardButton = screen.getByRole('button', {
      name: /Ouvrir la fiche de Koura Niele Ouattara/i,
    });
    fireEvent.click(cardButton);
    expect(onOpen).not.toHaveBeenCalled();
  });
});
