import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AdminSidebar from './AdminSidebar';
import type { AdminSubTab, AdminTheme } from '../../pages/admin/AdminShared';

describe('AdminSidebar', () => {
  const defaultProps = {
    activeSubTab: 'stats' as AdminSubTab,
    setActiveSubTab: vi.fn(),
    themeMode: 'dark' as AdminTheme,
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the admin console title', () => {
    render(<AdminSidebar {...defaultProps} />);
    expect(screen.getByText('Gentelella Alela!')).toBeInTheDocument();
  });

  it('renders the admin avatar area with welcome text', () => {
    render(<AdminSidebar {...defaultProps} />);
    expect(screen.getByText('Welcome,')).toBeInTheDocument();
  });

  it('renders all GENERAL sidebar tabs', () => {
    render(<AdminSidebar {...defaultProps} />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText("Carrousel d'Images Hero")).toBeInTheDocument();
    expect(screen.getByText("CMS Dépêches d'Info")).toBeInTheDocument();
    expect(screen.getByText('Programmes Terrain')).toBeInTheDocument();
    expect(screen.getByText('Cooptations & Certifs')).toBeInTheDocument();
    expect(screen.getByText("Coopératives d'Impact (MBD)")).toBeInTheDocument();
    expect(screen.getByText('Membres & Agents Terrain')).toBeInTheDocument();
    expect(screen.getByText('Dirigeants Nationaux (Hub CI)')).toBeInTheDocument();
  });

  it('renders all LIVE ON sidebar tabs', () => {
    render(<AdminSidebar {...defaultProps} />);
    expect(screen.getByText("Pushes d'Urgence")).toBeInTheDocument();
    expect(screen.getByText('Grand-Livre Financier')).toBeInTheDocument();
  });

  it('renders the "Retour Accueil" button', () => {
    render(<AdminSidebar {...defaultProps} />);
    expect(screen.getByText('Retour Accueil')).toBeInTheDocument();
  });

  it('renders the section headers', () => {
    render(<AdminSidebar {...defaultProps} />);
    expect(screen.getByText('GENERAL')).toBeInTheDocument();
    expect(screen.getByText('LIVE ON')).toBeInTheDocument();
  });

  it('highlights the active tab (stats) specifically', () => {
    const { container } = render(<AdminSidebar {...defaultProps} />);
    // The active tab should have bg-[#3E5367] class
    const activeBtns = container.querySelectorAll('.bg-\\[\\#3E5367\\]');
    expect(activeBtns.length).toBeGreaterThanOrEqual(1);
  });

  it('calls setActiveSubTab when a GENERAL tab is clicked (Dashboard)', () => {
    const setActiveSubTab = vi.fn();
    render(<AdminSidebar {...defaultProps} setActiveSubTab={setActiveSubTab} />);

    fireEvent.click(screen.getByText('Dashboard'));
    expect(setActiveSubTab).toHaveBeenCalledWith('stats');
  });

  it('calls setActiveSubTab when a GENERAL tab is clicked (Blog)', () => {
    const setActiveSubTab = vi.fn();
    render(<AdminSidebar {...defaultProps} setActiveSubTab={setActiveSubTab} />);

    fireEvent.click(screen.getByText("CMS Dépêches d'Info"));
    expect(setActiveSubTab).toHaveBeenCalledWith('blog');
  });

  it('calls setActiveSubTab when a LIVE ON tab is clicked', () => {
    const setActiveSubTab = vi.fn();
    render(<AdminSidebar {...defaultProps} setActiveSubTab={setActiveSubTab} />);

    fireEvent.click(screen.getByText("Pushes d'Urgence"));
    expect(setActiveSubTab).toHaveBeenCalledWith('pushes');
  });

  it('calls setActiveView("home") when Retour Accueil is clicked', () => {
    const setActiveView = vi.fn();
    render(<AdminSidebar {...defaultProps} setActiveView={setActiveView} />);

    fireEvent.click(screen.getByText('Retour Accueil'));
    expect(setActiveView).toHaveBeenCalledWith('home');
  });

  it('renders with light theme class', () => {
    const { container } = render(
      <AdminSidebar {...defaultProps} themeMode="light" />
    );
    const aside = container.querySelector('aside');
    expect(aside?.className).toContain('bg-[#2A3F54]');
  });

  it('renders the footer version text', () => {
    render(<AdminSidebar {...defaultProps} />);
    expect(screen.getByText(/Marinef Admin Console/)).toBeInTheDocument();
    expect(screen.getByText(/v5.4/)).toBeInTheDocument();
  });

  it('shows user email name when provided', () => {
    render(<AdminSidebar {...defaultProps} userEmail="testuser@example.com" />);
    expect(screen.getByText('testuser')).toBeInTheDocument();
  });

  it('shows "Admin" when no user email is provided', () => {
    render(<AdminSidebar {...defaultProps} userEmail={null} />);
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });
});
