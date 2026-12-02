import { describe, it, expect, vi, beforeEach, type Mock } from 'vitest';
import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import MemberProfile from './MemberProfile';

// ============================================================
// Mocks
// ============================================================

const mockSetActiveView = vi.fn();
const mockLogin = vi.fn();
const mockSignup = vi.fn();
const mockLogout = vi.fn();
const mockUpdateProfile = vi.fn();
const mockResetPassword = vi.fn();
const mockAddToast = vi.fn();

// Mock useAuth
vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

// Mock useToast
vi.mock('../components/ui/Toast', () => ({
  useToast: () => ({ addToast: mockAddToast }),
}));

// Mock motion/react
vi.mock('motion/react', () => ({
  motion: {
    div: ({ children, ...props }: any) => {
      const { initial, animate, transition, exit, ...rest } = props;
      return <div {...rest}>{children}</div>;
    },
  },
}));

// Mock lucide-react icons (pas de rendu réel nécessaire en jsdom)
vi.mock('lucide-react', () => {
  const icon = (name: string) =>
    ({ className, ...props }: any) =>
      <svg data-testid={`icon-${name}`} className={className} {...props} />;
  return {
    User: icon('User'),
    Mail: icon('Mail'),
    Phone: icon('Phone'),
    MapPin: icon('MapPin'),
    Calendar: icon('Calendar'),
    Heart: icon('Heart'),
    MessageSquare: icon('MessageSquare'),
    TrendingUp: icon('TrendingUp'),
    Edit2: icon('Edit2'),
    Save: icon('Save'),
    LogOut: icon('LogOut'),
    ShieldCheck: icon('ShieldCheck'),
    Award: icon('Award'),
    Globe: icon('Globe'),
    DollarSign: icon('DollarSign'),
    Clock: icon('Clock'),
    ChevronRight: icon('ChevronRight'),
    Loader2: ({ className, ...props }: any) => (
      <svg data-testid="icon-Loader2" className={className} {...props} />
    ),
    CheckCircle: icon('CheckCircle'),
    Anchor: icon('Anchor'),
    Printer: icon('Printer'),
    Copy: icon('Copy'),
    Lock: icon('Lock'),
    Gavel: icon('Gavel'),
    Check: icon('Check'),
  };
});

import { useAuth } from '../context/AuthContext';

// ============================================================
// Helpers
// ============================================================

const defaultProfile = {
  id: 'local-123',
  email: 'test@marine.org',
  name: 'Test User',
  role: 'member' as const,
  phone: '+22501020304',
  country: 'Côte d\'Ivoire',
  bio: 'Passionné par le développement.',
  createdAt: '2026-01-15T00:00:00.000Z',
};

function mockAuthState(overrides?: Partial<ReturnType<typeof useAuth>>) {
  const defaultState: ReturnType<typeof useAuth> = {
    user: null,
    profile: null,
    loading: false,
    isAuthenticated: false,
    login: mockLogin,
    signup: mockSignup,
    logout: mockLogout,
    updateProfile: mockUpdateProfile,
    resetPassword: mockResetPassword,
    diplomatMenuVisible: false,
    setDiplomatMenuVisible: vi.fn(),
  };
  (useAuth as Mock).mockReturnValue({ ...defaultState, ...overrides });
}

// ============================================================
// Tests
// ============================================================

describe('MemberProfile', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateProfile.mockResolvedValue({});
    mockLogout.mockResolvedValue(undefined);
    mockSetActiveView.mockReset();
  });

  // ─── Loading state ──────────────────────────────────

  describe('État de chargement', () => {
    it('affiche un spinner quand loading=true', () => {
      mockAuthState({ loading: true });

      const { container } = render(<MemberProfile setActiveView={mockSetActiveView} />);

      // Vérifie la présence du spinner (border animé)
      const spinner = container.querySelector('.animate-spin');
      expect(spinner).toBeInTheDocument();
    });

    it('n\'affiche pas le contenu du profil pendant le chargement', () => {
      mockAuthState({ loading: true });

      render(<MemberProfile setActiveView={mockSetActiveView} />);

      expect(screen.queryByText('Mon Profil d\'Impact')).not.toBeInTheDocument();
    });
  });

  // ─── Not authenticated ──────────────────────────────

  describe('Non connecté', () => {
    it('affiche un message d\'accès réservé', () => {
      mockAuthState({ loading: false, isAuthenticated: false, profile: null });

      render(<MemberProfile setActiveView={mockSetActiveView} />);

      expect(screen.getByText('Accès réservé')).toBeInTheDocument();
      expect(screen.getByText(/connecté/)).toBeInTheDocument();
    });

    it('affiche un bouton Se connecter', () => {
      mockAuthState({ loading: false, isAuthenticated: false, profile: null });

      render(<MemberProfile setActiveView={mockSetActiveView} />);

      const loginBtn = screen.getByText('Se connecter');
      expect(loginBtn).toBeInTheDocument();
    });

    it('le bouton Se connecter navigue vers auth', () => {
      mockAuthState({ loading: false, isAuthenticated: false, profile: null });

      render(<MemberProfile setActiveView={mockSetActiveView} />);

      fireEvent.click(screen.getByText('Se connecter'));
      expect(mockSetActiveView).toHaveBeenCalledWith('auth');
    });
  });

  // ─── Authenticated ──────────────────────────────────

  describe('Connecté — affichage du profil', () => {
    beforeEach(() => {
      mockAuthState({ loading: false, isAuthenticated: true, profile: defaultProfile });
    });

    it('affiche le titre de la page', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      expect(screen.getByText('Mon Profil d\'Impact')).toBeInTheDocument();
    });

    it('affiche le nom et l\'email du membre', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      // Name appears in header banner and in interactive card → getAllByText
      const names = screen.getAllByText('Test User');
      expect(names.length).toBeGreaterThanOrEqual(1);
      // L'email apparaît en-tête + infos de contact → getAllByText
      const emails = screen.getAllByText('test@marine.org');
      expect(emails.length).toBeGreaterThanOrEqual(1);
    });

    it('affiche le rôle Membre', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      // Role label appears in card and badge → getAllByText
      const roleLabels = screen.getAllByText('Membre');
      expect(roleLabels.length).toBeGreaterThanOrEqual(1);
    });

    it('affiche l\'initiale dans l\'avatar', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      // Initial appears in header avatar and in interactive card avatar → getAllByText
      const initials = screen.getAllByText('T');
      expect(initials.length).toBeGreaterThanOrEqual(1);
    });

    it('affiche les informations de contact', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      const emails = screen.getAllByText('test@marine.org');
      expect(emails.length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('+22501020304')).toBeInTheDocument();
      // Country appears in contact card and on interactive card → getAllByText
      const countries = screen.getAllByText("Côte d'Ivoire");
      expect(countries.length).toBeGreaterThanOrEqual(1);
    });

    it('affiche la date d\'inscription formatée', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      // La date apparaît en-tête + infos de contact → getAllByText
      const dates = screen.getAllByText(/15 janvier 2026/);
      expect(dates.length).toBeGreaterThanOrEqual(1);
    });

    it('affiche la bio', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      expect(screen.getByText('Passionné par le développement.')).toBeInTheDocument();
    });

    it('affiche les statistiques (total dons)', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      expect(screen.getByText('75 €')).toBeInTheDocument();
      expect(screen.getByText('2 donations effectuées')).toBeInTheDocument();
    });

    it('affiche l\'historique des dons', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      expect(screen.getByText('Historique des dons')).toBeInTheDocument();
      expect(screen.getByText('FEFA – Femmes Entrepreneures')).toBeInTheDocument();
      expect(screen.getByText('CFAE – Chaque Fille à l\'École')).toBeInTheDocument();
    });

    it('affiche les liens rapides', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      expect(screen.getByText('Faire un don')).toBeInTheDocument();
      expect(screen.getByText('Voir les projets')).toBeInTheDocument();
      expect(screen.getByText('Actualités & Blog')).toBeInTheDocument();
      expect(screen.getByText('Tableau de bord Impact')).toBeInTheDocument();
    });

    it('affiche le bouton Déconnexion', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      expect(screen.getByText('Déconnexion sécurisée')).toBeInTheDocument();
    });
  });

  // ─── Quick links navigation ─────────────────────────

  describe('Liens rapides', () => {
    beforeEach(() => {
      mockAuthState({ loading: false, isAuthenticated: true, profile: defaultProfile });
    });

    it('navigue vers donate', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      fireEvent.click(screen.getByText('Faire un don'));
      expect(mockSetActiveView).toHaveBeenCalledWith('donate');
    });

    it('navigue vers projects', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      fireEvent.click(screen.getByText('Voir les projets'));
      expect(mockSetActiveView).toHaveBeenCalledWith('projects');
    });

    it('navigue vers blog', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      fireEvent.click(screen.getByText('Actualités & Blog'));
      expect(mockSetActiveView).toHaveBeenCalledWith('blog');
    });

    it('navigue vers dashboard', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      fireEvent.click(screen.getByText('Tableau de bord Impact'));
      expect(mockSetActiveView).toHaveBeenCalledWith('dashboard');
    });
  });

  // ─── Edit mode ──────────────────────────────────────

  describe('Mode édition', () => {
    beforeEach(() => {
      mockAuthState({ loading: false, isAuthenticated: true, profile: defaultProfile });
    });

    it('bascule en mode édition avec les champs préremplis', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);

      fireEvent.click(screen.getByText('Modifier'));

      // Les champs d'édition sont visibles
      expect(screen.getByDisplayValue('Test User')).toBeInTheDocument();
      expect(screen.getByDisplayValue('+22501020304')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Côte d\'Ivoire')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Passionné par le développement.')).toBeInTheDocument();

      // Le bouton Enregistrer est visible
      expect(screen.getByText('Enregistrer')).toBeInTheDocument();

      // Le bouton Annuler est visible
      expect(screen.getByText('Annuler')).toBeInTheDocument();
    });

    it('annule l\'édition sans sauvegarder', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);

      fireEvent.click(screen.getByText('Modifier'));
      expect(screen.getByText('Enregistrer')).toBeInTheDocument();

      fireEvent.click(screen.getByText('Annuler'));

      // Retour en mode affichage
      expect(screen.getByText('Modifier')).toBeInTheDocument();
      expect(screen.queryByText('Enregistrer')).not.toBeInTheDocument();
      // Les champs originaux sont toujours affichés (name appears in header + card)
      const names = screen.getAllByText('Test User');
      expect(names.length).toBeGreaterThanOrEqual(1);
    });

    it('sauvegarde les modifications', async () => {
      mockUpdateProfile.mockResolvedValue({});

      render(<MemberProfile setActiveView={mockSetActiveView} />);

      fireEvent.click(screen.getByText('Modifier'));

      const nameInput = screen.getByDisplayValue('Test User');
      fireEvent.change(nameInput, { target: { value: 'Updated Name' } });

      fireEvent.click(screen.getByText('Enregistrer'));

      await waitFor(() => {
        expect(mockUpdateProfile).toHaveBeenCalledWith({
          name: 'Updated Name',
          phone: '+22501020304',
          country: "Côte d'Ivoire",
          bio: 'Passionné par le développement.',
          title: '',
          personalPhone: '',
          address: '',
          nationality: '',
          registryReference: '',
        });
      });

      expect(mockAddToast).toHaveBeenCalledWith('success', 'Profil mis à jour', expect.any(String));
    });

    it('affiche une erreur toast si la sauvegarde échoue', async () => {
      mockUpdateProfile.mockResolvedValue({ error: 'Erreur test' });

      render(<MemberProfile setActiveView={mockSetActiveView} />);

      fireEvent.click(screen.getByText('Modifier'));
      fireEvent.click(screen.getByText('Enregistrer'));

      await waitFor(() => {
        expect(mockAddToast).toHaveBeenCalledWith('error', 'Erreur', 'Erreur test');
      });

      // Reste en mode édition
      expect(screen.getByText('Enregistrer')).toBeInTheDocument();
    });
  });

  // ─── Logout ─────────────────────────────────────────

  describe('Déconnexion', () => {
    beforeEach(() => {
      mockAuthState({ loading: false, isAuthenticated: true, profile: defaultProfile });
    });

    it('appelle logout et navigue vers home', async () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);

      fireEvent.click(screen.getByText('Déconnexion sécurisée'));

      await waitFor(() => {
        expect(mockLogout).toHaveBeenCalled();
      });
      expect(mockAddToast).toHaveBeenCalledWith('success', 'Déconnexion réussie', expect.any(String));
      expect(mockSetActiveView).toHaveBeenCalledWith('home');
    });
  });

  // ─── Edge cases ─────────────────────────────────────

  describe('Cas limites', () => {
    it('gère les profils sans téléphone ni pays', () => {
      mockAuthState({
        loading: false,
        isAuthenticated: true,
        profile: { ...defaultProfile, phone: undefined, country: undefined },
      });

      render(<MemberProfile setActiveView={mockSetActiveView} />);

      // phone, personalPhone, country/nationality, address → multiple 'Non renseigné' shown
      expect(screen.getAllByText('Non renseigné').length).toBeGreaterThanOrEqual(2);
    });

    it('gère les profils sans bio', () => {
      mockAuthState({
        loading: false,
        isAuthenticated: true,
        profile: { ...defaultProfile, bio: undefined },
      });

      render(<MemberProfile setActiveView={mockSetActiveView} />);

      // Vérifie que le bloc bio n'est pas rendu
      expect(screen.queryByText('Passionné')).not.toBeInTheDocument();
      // Le reste du profil est toujours là (name appears in header + card)
      const names = screen.getAllByText('Test User');
      expect(names.length).toBeGreaterThanOrEqual(1);
    });

    it('gère setActiveView non fourni', () => {
      mockAuthState({ loading: false, isAuthenticated: true, profile: defaultProfile });

      // Ne devrait pas planter
      expect(() => render(<MemberProfile />)).not.toThrow();
    });

    it('gère les différents rôles', () => {
      const roles = [
        { role: 'donor' as const, label: 'Donateur' },
        { role: 'volunteer' as const, label: 'Bénévole' },
        { role: 'partner' as const, label: 'Partenaire' },
      ];

      roles.forEach(({ role, label }) => {
        mockAuthState({
          loading: false,
          isAuthenticated: true,
          profile: { ...defaultProfile, role },
        });

        const { unmount } = render(<MemberProfile setActiveView={mockSetActiveView} />);
        // Role label appears in both the interactive card and the header badge
        const labels = screen.getAllByText(label);
        expect(labels.length).toBeGreaterThanOrEqual(1);
        unmount();
      });
    });
  });

  // ─── Donation history ───────────────────────────────

  describe('Historique des dons', () => {
    beforeEach(() => {
      mockAuthState({ loading: false, isAuthenticated: true, profile: defaultProfile });
    });

    it('affiche le montant des dons', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      const amounts = screen.getAllByText(/€/);
      expect(amounts.length).toBeGreaterThanOrEqual(2);
    });

    it('affiche les badges de fréquence', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      expect(screen.getByText('Unique')).toBeInTheDocument();
      expect(screen.getByText('Mensuel')).toBeInTheDocument();
    });
  });

  // ─── Stats ──────────────────────────────────────────

  describe('Statistiques', () => {
    beforeEach(() => {
      mockAuthState({ loading: false, isAuthenticated: true, profile: defaultProfile });
    });

    it('affiche les 3 cartes de stats', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      expect(screen.getByText('Total dons')).toBeInTheDocument();
      expect(screen.getByText('Commentaires')).toBeInTheDocument();
      expect(screen.getByText('Projets suivis')).toBeInTheDocument();
    });

    it('affiche les valeurs des stats', () => {
      render(<MemberProfile setActiveView={mockSetActiveView} />);
      expect(screen.getByText('75 €')).toBeInTheDocument();
      expect(screen.getByText('3')).toBeInTheDocument(); // comments
      expect(screen.getByText('2')).toBeInTheDocument(); // projects followed
    });
  });
});
