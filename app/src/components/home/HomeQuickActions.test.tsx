import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import HomeQuickActions from './HomeQuickActions';
import type { HomeState } from './useHomeState';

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
    slides: [],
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

describe('HomeQuickActions', () => {
  const defaultProps = (overrides?: Partial<HomeState>) => ({
    s: createMockState(overrides),
    setActiveView: vi.fn() as (v: string) => void,
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('renders the FAB button (closed state)', () => {
    render(<HomeQuickActions {...defaultProps()} />);
    expect(screen.getByTitle('Actions Rapides')).toBeInTheDocument();
  });

  it('shows action buttons when quickActionsOpen is true', () => {
    const s = createMockState({ quickActionsOpen: true });
    render(<HomeQuickActions s={s} setActiveView={vi.fn() as (v: string) => void} />);

    expect(screen.getByText('Faire un Don')).toBeInTheDocument();
    expect(screen.getByText('Devenir Volontaire')).toBeInTheDocument();
    expect(screen.getByText('Nous Contacter')).toBeInTheDocument();
  });

  it('hides action buttons when quickActionsOpen is false', () => {
    render(<HomeQuickActions {...defaultProps({ quickActionsOpen: false })} />);

    expect(screen.queryByText('Faire un Don')).not.toBeInTheDocument();
    expect(screen.queryByText('Devenir Volontaire')).not.toBeInTheDocument();
    expect(screen.queryByText('Nous Contacter')).not.toBeInTheDocument();
  });

  it('toggles quickActionsOpen when FAB is clicked (open -> close)', () => {
    const s = createMockState({ quickActionsOpen: true });
    const setQuickActionsOpen = vi.fn();
    render(<HomeQuickActions s={{ ...s, setQuickActionsOpen }} setActiveView={vi.fn()} />);

    // FAB shows X icon in open state
    const fabLabel = screen.getByTitle('Actions Rapides');
    fireEvent.click(fabLabel);

    expect(setQuickActionsOpen).toHaveBeenCalledWith(false);
  });

  it('toggles quickActionsOpen when FAB is clicked (closed -> open)', () => {
    const s = createMockState({ quickActionsOpen: false });
    const setQuickActionsOpen = vi.fn();
    render(<HomeQuickActions s={{ ...s, setQuickActionsOpen }} setActiveView={vi.fn()} />);

    fireEvent.click(screen.getByTitle('Actions Rapides'));

    expect(setQuickActionsOpen).toHaveBeenCalledWith(true);
  });

  it('calls setActiveView("donate") and closes when Don button is clicked', () => {
    const s = createMockState({ quickActionsOpen: true });
    const setActiveView = vi.fn();
    const setQuickActionsOpen = vi.fn();
    render(<HomeQuickActions s={{ ...s, setQuickActionsOpen }} setActiveView={setActiveView} />);

    fireEvent.click(screen.getByTitle('Faire un Don'));

    expect(setActiveView).toHaveBeenCalledWith('donate');
    expect(setQuickActionsOpen).toHaveBeenCalledWith(false);
  });

  it('calls setActiveView("portal") when Volontaire button is clicked', () => {
    const s = createMockState({ quickActionsOpen: true });
    const setActiveView = vi.fn();
    render(<HomeQuickActions s={s} setActiveView={setActiveView} />);

    fireEvent.click(screen.getByTitle('Devenir Volontaire'));

    expect(setActiveView).toHaveBeenCalledWith('portal');
  });

  it('renders with the correct section id', () => {
    render(<HomeQuickActions {...defaultProps()} />);
    expect(document.getElementById('quick-actions-fab')).toBeInTheDocument();
  });

  // ─── Boutons d'action restants ───────────────────────

  describe('boutons d action restants', () => {
    it('calls setActiveView("contact") when Contact button is clicked', () => {
      const s = createMockState({ quickActionsOpen: true });
      const setActiveView = vi.fn();
      render(<HomeQuickActions s={s} setActiveView={setActiveView} />);
      fireEvent.click(screen.getByTitle('Nous Contacter'));
      expect(setActiveView).toHaveBeenCalledWith('contact');
    });

    it('les boutons d action ont le bon style de fond (Don=rose, Volontaire=ambre, Contact=sky)', () => {
      const s = createMockState({ quickActionsOpen: true });
      render(<HomeQuickActions s={s} setActiveView={vi.fn()} />);
      const donBtn = screen.getByTitle('Faire un Don');
      const volontaireBtn = screen.getByTitle('Devenir Volontaire');
      const contactBtn = screen.getByTitle('Nous Contacter');
      expect(donBtn.className).toContain('bg-rose-500');
      expect(volontaireBtn.className).toContain('bg-[#C9A84C]');
      expect(contactBtn.className).toContain('bg-sky-500');
    });
  });

  // ─── Styling du FAB selon etat ───────────────────────

  describe('styling du FAB selon etat', () => {
    it('affiche l icone X et le fond [#0D2B45] quand ouvert', () => {
      render(<HomeQuickActions {...defaultProps({ quickActionsOpen: true })} />);
      const fab = screen.getByTitle('Actions Rapides');
      expect(fab.className).toContain('bg-[#0D2B45]');
    });

    it('affiche l icone Zap et le fond gradient quand ferme', () => {
      render(<HomeQuickActions {...defaultProps({ quickActionsOpen: false })} />);
      const fab = screen.getByTitle('Actions Rapides');
      expect(fab.className).toContain('from-[#0D2B45]');
      expect(fab.className).toContain('to-[#1A4A6B]');
    });

    it('affiche une icone differente selon etat', () => {
      const { rerender } = render(<HomeQuickActions {...defaultProps({ quickActionsOpen: false })} />);
      const fabClosed = screen.getByTitle('Actions Rapides');
      expect(fabClosed.textContent).toBe(''); // Zap rend un SVG

      rerender(<HomeQuickActions {...defaultProps({ quickActionsOpen: true })} />);
      const fabOpen = screen.getByTitle('Actions Rapides');
      expect(fabOpen.innerHTML).toContain('svg');
    });
  });

  // ─── Drag and Drop ───────────────────────────────────

  describe('drag and drop', () => {
    function dispatchMouseEvent(type: string, clientX: number, clientY: number) {
      fireEvent(window, new MouseEvent(type, { clientX, clientY, buttons: type === 'mousemove' ? 1 : 0 }));
    }

    it('ne toggle pas apres un drag (moved > 3px)', () => {
      const s = createMockState({ quickActionsOpen: false });
      const setQuickActionsOpen = vi.fn();
      render(<HomeQuickActions s={{ ...s, setQuickActionsOpen }} setActiveView={vi.fn()} />);

      const fab = screen.getByTitle('Actions Rapides');

      // Mouse down on FAB
      fireEvent.mouseDown(fab, { clientX: 100, clientY: 200, button: 0 });

      // Mouse move (more than 3px threshold)
      act(() => { dispatchMouseEvent('mousemove', 150, 250); });

      // Mouse up
      act(() => { dispatchMouseEvent('mouseup', 150, 250); });

      // Click on FAB should NOT toggle because dragRef.current.moved is true
      act(() => { fireEvent.click(fab); });
      expect(setQuickActionsOpen).not.toHaveBeenCalled();
    });

    it('met a jour la position pendant le drag', () => {
      const s = createMockState({ quickActionsOpen: false });
      render(<HomeQuickActions s={s} setActiveView={vi.fn()} />);

      const container = document.getElementById('quick-actions-fab')!;
      const initialStyle = container.style.cssText;

      fireEvent.mouseDown(container, { clientX: 100, clientY: 200, button: 0 });

      act(() => { dispatchMouseEvent('mousemove', 200, 300); });

      expect(container.style.position).toBe('fixed');
      // La position doit avoir change
      expect(container.style.cssText).not.toBe(initialStyle);
    });

    it('appelle preventDefault sur le MouseEvent (via Event.prototype)', () => {
      const preventDefaultSpy = vi.spyOn(MouseEvent.prototype, 'preventDefault').mockImplementation(() => {});
      const s = createMockState({ quickActionsOpen: false });
      render(<HomeQuickActions s={s} setActiveView={vi.fn()} />);

      const container = document.getElementById('quick-actions-fab')!;
      fireEvent.mouseDown(container, { clientX: 100, clientY: 200, button: 0 });

      expect(preventDefaultSpy).toHaveBeenCalled();
      preventDefaultSpy.mockRestore();
    });

    it('ne dragge pas avec le bouton non primaire', () => {
      const s = createMockState({ quickActionsOpen: false });
      render(<HomeQuickActions s={s} setActiveView={vi.fn()} />);

      const container = document.getElementById('quick-actions-fab')!;
      const initialStyle = container.style.cssText;

      fireEvent.mouseDown(container, { clientX: 100, clientY: 200, button: 2 });
      act(() => { dispatchMouseEvent('mousemove', 200, 300); });

      // La position ne doit pas avoir change
      expect(container.style.cssText).toBe(initialStyle);
    });

    it('toggle normal si pas de deplacement (click simple sans drag)', () => {
      const s = createMockState({ quickActionsOpen: false });
      const setQuickActionsOpen = vi.fn();
      render(<HomeQuickActions s={{ ...s, setQuickActionsOpen }} setActiveView={vi.fn()} />);

      const fab = screen.getByTitle('Actions Rapides');
      fireEvent.mouseDown(fab, { clientX: 100, clientY: 200, button: 0 });
      act(() => { dispatchMouseEvent('mouseup', 100, 200); });

      act(() => { fireEvent.click(fab); });
      expect(setQuickActionsOpen).toHaveBeenCalledWith(true);
    });
  });

  // ─── Event listeners ─────────────────────────────────

  describe('event listeners', () => {
    it('ajoute les listeners mousemove et mouseup au montage', () => {
      const addSpy = vi.spyOn(window, 'addEventListener');
      render(<HomeQuickActions {...defaultProps()} />);
      expect(addSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
      expect(addSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
      addSpy.mockRestore();
    });

    it('nettoie les listeners au demontage', () => {
      const removeSpy = vi.spyOn(window, 'removeEventListener');
      const { unmount } = render(<HomeQuickActions {...defaultProps()} />);
      unmount();
      expect(removeSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
      expect(removeSpy).toHaveBeenCalledWith('mouseup', expect.any(Function));
      removeSpy.mockRestore();
    });
  });
});
