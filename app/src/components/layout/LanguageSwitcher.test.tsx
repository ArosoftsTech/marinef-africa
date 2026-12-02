import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from '../../i18n';
import { LanguageSwitcher } from './LanguageSwitcher';

// Initialiser i18n avec les ressources en ligne (pas de HTTP backend dans les tests)
beforeEach(() => {
  // Mock window.matchMedia pour jsdom
  vi.stubGlobal('matchMedia', vi.fn((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })));

  i18n.init({
    lng: 'fr',
    fallbackLng: 'fr',
    supportedLngs: ['fr', 'en', 'ja'],
    ns: ['common'],
    defaultNS: 'common',
    resources: {
      fr: {
        common: {
          languageSwitcher: 'Sélecteur de langue',
          currentLanguage: 'Langue actuelle : {{language}}',
        },
      },
      en: {
        common: {
          languageSwitcher: 'Language selector',
          currentLanguage: 'Current language: {{language}}',
        },
      },
      ja: {
        common: {
          languageSwitcher: '言語選択',
          currentLanguage: '現在の言語: {{language}}',
        },
      },
    },
    interpolation: { escapeValue: false },
  });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('LanguageSwitcher', () => {
  it('menu fermé au chargement (langue française)', () => {
    const { container } = render(
      <I18nextProvider i18n={i18n}>
        <LanguageSwitcher />
      </I18nextProvider>
    );

    const menu = container.querySelector('#language-switcher-menu');
    expect(menu).toBeInTheDocument();
    expect(menu).toHaveClass('visibility-hidden');
    expect(menu).not.toHaveClass('visibility-visible');
    expect(container.querySelector('[data-open]')).toBeNull();
    expect(screen.getByRole('button', { expanded: false })).toBeInTheDocument();
  });

  it('menu ouvert au clic, fermé au second clic', () => {
    const { container } = render(
      <I18nextProvider i18n={i18n}>
        <LanguageSwitcher />
      </I18nextProvider>
    );

    const button = screen.getByRole('button', { expanded: false });
    const menu = container.querySelector('#language-switcher-menu');

    // Premier clic : ouvre
    fireEvent.click(button);
    expect(menu).toHaveClass('visibility-visible');
    expect(menu).not.toHaveClass('visibility-hidden');
    expect(button).toHaveAttribute('aria-expanded', 'true');

    // Second clic : ferme
    fireEvent.click(button);
    expect(menu).toHaveClass('visibility-hidden');
    expect(menu).not.toHaveClass('visibility-visible');
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('fermeture au clic sur une langue', () => {
    const { container } = render(
      <I18nextProvider i18n={i18n}>
        <LanguageSwitcher />
      </I18nextProvider>
    );

    const button = screen.getByRole('button', { expanded: false });
    const menu = container.querySelector('#language-switcher-menu');

    fireEvent.click(button);
    expect(menu).toHaveClass('visibility-visible');

    // Clic sur "English"
    const englishOption = screen.getByRole('menuitemradio', { name: 'English' });
    fireEvent.click(englishOption);

    expect(menu).toHaveClass('visibility-hidden');
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('fermeture à la touche Échap', () => {
    const { container } = render(
      <I18nextProvider i18n={i18n}>
        <LanguageSwitcher />
      </I18nextProvider>
    );

    const button = screen.getByRole('button', { expanded: false });
    const menu = container.querySelector('#language-switcher-menu');

    fireEvent.click(button);
    expect(menu).toHaveClass('visibility-visible');

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(menu).toHaveClass('visibility-hidden');
    expect(button).toHaveAttribute('aria-expanded', 'false');
  });

  it('affiche les 3 langues avec noms dans leur propre langue', () => {
    const { container } = render(
      <I18nextProvider i18n={i18n}>
        <LanguageSwitcher />
      </I18nextProvider>
    );

    const button = screen.getByRole('button', { expanded: false });
    fireEvent.click(button);

    const labels = Array.from(container.querySelectorAll('button[role="menuitemradio"] span[translate="no"]'))
      .map((el) => el.textContent);
    expect(labels).toEqual(['Français', 'English', '日本語']);
  });

  it('les noms de langue portent translate="no"', () => {
    const { container } = render(
      <I18nextProvider i18n={i18n}>
        <LanguageSwitcher />
      </I18nextProvider>
    );

    const button = screen.getByRole('button', { expanded: false });
    fireEvent.click(button);

    const spans = container.querySelectorAll('span[translate="no"]');
    expect(spans.length).toBeGreaterThan(0);
    for (const span of spans) {
      expect(span.getAttribute('translate')).toBe('no');
    }
  });
});
