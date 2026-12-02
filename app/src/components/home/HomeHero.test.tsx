import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import HomeHero from './HomeHero';
import type { HomeState } from './useHomeState';

// Mock Logo component
vi.mock('../Logo', () => ({
  Logo: ({ variant }: any) => <div data-testid="logo-symbol">{variant}</div>,
}));

function createMockState(overrides?: Partial<HomeState>): HomeState {
  return {

    projectThemeFilter: 'all',
    setProjectThemeFilter: vi.fn(),
    quickActionsOpen: false,
    setQuickActionsOpen: vi.fn(),
    selectedAxe: null,
    setSelectedAxe: vi.fn(),
    simulationLogs: [],
    isSimulating: false,
    successMessage: null,
    runSimulation: vi.fn(),
    slides: [
      {
        id: 'slide-1',
        title: 'Titre Slide 1',
        subtitle: 'Abidjan, Cocody · Côte d\'Ivoire',
        imageUrl: 'https://example.com/slide1.jpg',
        description: 'Description slide 1',
        primaryBtnText: 'Découvrir nos projets',
        secondaryBtnText: 'Faire un Don d\'Impact',
      },
      {
        id: 'slide-2',
        title: 'Titre Slide 2',
        subtitle: 'Grand-Bassam · Côte d\'Ivoire',
        imageUrl: 'https://example.com/slide2.jpg',
        description: 'Description slide 2',
        primaryBtnText: 'Voir les projets',
        secondaryBtnText: 'Donner maintenant',
      },
      {
        id: 'slide-3',
        title: 'Titre Slide 3',
        subtitle: 'Yamoussoukro · Côte d\'Ivoire',
        imageUrl: 'https://example.com/slide3.jpg',
        description: 'Description slide 3',
        primaryBtnText: 'Explorer',
        secondaryBtnText: 'Soutenir',
      },
    ],
    currentSlideIndex: 0,
    setCurrentSlideIndex: vi.fn(),
    testimonialIndex: 0,
    setTestimonialIndex: vi.fn(),
    testimonials: [],
    handleNextTestimonial: vi.fn(),
    handlePrevTestimonial: vi.fn(),
    filteredProjects: [],
    language: 'FR',
    ...overrides,
  };
}

function mockSetActiveView() {
  return vi.fn() as unknown as (v: string) => void;
}

describe('HomeHero', () => {
  const defaultProps = (stateOverrides?: Partial<HomeState>) => ({
    s: createMockState(stateOverrides),
    setActiveView: mockSetActiveView(),
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the hero section', () => {
    render(<HomeHero {...defaultProps()} />);
    const section = document.getElementById('hero-banner-viewport');
    expect(section).toBeInTheDocument();
  });

  it('renders the first slide title as the active slide initially', () => {
    render(<HomeHero {...defaultProps()} />);
    expect(screen.getByText('Titre Slide 1')).toBeInTheDocument();
  });

  it('renders the slide subtitle', () => {
    render(<HomeHero {...defaultProps()} />);
    expect(screen.getByText("Abidjan, Cocody · Côte d'Ivoire")).toBeInTheDocument();
  });

  it('renders the slide description in quotes', () => {
    render(<HomeHero {...defaultProps()} />);
    expect(screen.getByText('"Description slide 1"')).toBeInTheDocument();
  });

  it('renders primary and secondary CTA buttons', () => {
    render(<HomeHero {...defaultProps()} />);
    expect(screen.getByText('Découvrir nos projets')).toBeInTheDocument();
    expect(screen.getByText("Faire un Don d'Impact")).toBeInTheDocument();
  });

  it('renders the Logo component', () => {
    render(<HomeHero {...defaultProps()} />);
    expect(screen.getByTestId('logo-symbol')).toBeInTheDocument();
  });

  it('renders dot indicators for 3 slides', () => {
    render(<HomeHero {...defaultProps()} />);
    // There should be 3 dot indicators
    const dots = screen.getAllByRole('button').filter(
      btn => !btn.querySelector('svg') && btn.className.includes('rounded-full')
    );
    // We need to count the slide dots specifically
    // The dots are in the bottom area and are just small divs
    // Let's just check there are 3 slide indicators by checking
    // the slides mapping
    const slideIndicators = document.querySelectorAll('[class*="bottom-14"] button');
    expect(slideIndicators.length).toBe(3);
  });

  it('calls setCurrentSlideIndex with prev index on left arrow click', () => {
    const setCurrentSlideIndex = vi.fn();
    render(<HomeHero s={createMockState({ setCurrentSlideIndex, currentSlideIndex: 1 })} setActiveView={mockSetActiveView()} />);

    const allButtons = document.querySelectorAll('button');
    const leftNavBtn = Array.from(allButtons).find(btn =>
      btn.className.includes('left-2')
    );

    expect(leftNavBtn).toBeTruthy();
    if (leftNavBtn) {
      fireEvent.click(leftNavBtn);
      expect(setCurrentSlideIndex).toHaveBeenCalledWith(0); // (1 - 1 + 3) % 3 = 0
    }
  });

  it('calls setCurrentSlideIndex with next index on right arrow click', () => {
    const setCurrentSlideIndex = vi.fn();
    render(<HomeHero s={createMockState({ setCurrentSlideIndex, currentSlideIndex: 0 })} setActiveView={mockSetActiveView()} />);

    const allBtns = document.querySelectorAll('button');
    const rightNavBtn = Array.from(allBtns).find(btn =>
      btn.className.includes('right-2') || btn.className.includes('right-')
    );

    expect(rightNavBtn).toBeTruthy();
    if (rightNavBtn) {
      fireEvent.click(rightNavBtn);
      expect(setCurrentSlideIndex).toHaveBeenCalledWith(1); // (0 + 1) % 3 = 1
    }
  });

  it('calls setCurrentSlideIndex with dot index when a dot is clicked', () => {
    const setCurrentSlideIndex = vi.fn();
    render(<HomeHero s={createMockState({ setCurrentSlideIndex })} setActiveView={mockSetActiveView()} />);

    const slideIndicators = document.querySelectorAll('[class*="bottom-14"] button');
    expect(slideIndicators.length).toBe(3);

    fireEvent.click(slideIndicators[2]);
    expect(setCurrentSlideIndex).toHaveBeenCalledWith(2);
  });

  it('calls setActiveView("projects") when primary CTA is clicked', () => {
    const setActiveView = mockSetActiveView();
    render(<HomeHero s={createMockState()} setActiveView={setActiveView} />);

    fireEvent.click(screen.getByText('Découvrir nos projets'));
    expect(setActiveView).toHaveBeenCalledWith('projects');
  });

  it('calls setActiveView("donate") when secondary CTA is clicked', () => {
    const setActiveView = mockSetActiveView();
    render(<HomeHero s={createMockState()} setActiveView={setActiveView} />);

    fireEvent.click(screen.getByText("Faire un Don d'Impact"));
    expect(setActiveView).toHaveBeenCalledWith('donate');
  });

  it('renders the scroll indicator text', () => {
    render(<HomeHero {...defaultProps()} />);
    expect(screen.getByText('Scroller pour Découvrir')).toBeInTheDocument();
  });

  it('renders subtitle text from current slide', () => {
    const s = createMockState({ currentSlideIndex: 1 });
    render(<HomeHero s={s} setActiveView={mockSetActiveView()} />);

    expect(screen.getByText("Grand-Bassam · Côte d'Ivoire")).toBeInTheDocument();
    expect(screen.getByText('Titre Slide 2')).toBeInTheDocument();
    expect(screen.getByText('"Description slide 2"')).toBeInTheDocument();
  });
});
