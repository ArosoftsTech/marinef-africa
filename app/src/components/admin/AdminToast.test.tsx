import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AdminToast from './AdminToast';

describe('AdminToast', () => {
  const defaultProps = {
    toastMessage: 'Opération réussie !',
    toastType: 'success' as const,
    setToastMessage: vi.fn(),
  };

  it('renders nothing when toastMessage is null', () => {
    const { container } = render(
      <AdminToast {...defaultProps} toastMessage={null} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders the toast message text', () => {
    render(<AdminToast {...defaultProps} />);
    expect(screen.getByText('Opération réussie !')).toBeInTheDocument();
  });

  it('renders success style by default', () => {
    const { container } = render(<AdminToast {...defaultProps} />);
    const toastDiv = container.querySelector('.bg-emerald-500');
    expect(toastDiv).toBeInTheDocument();
  });

  it('renders error style when toastType is error', () => {
    const { container } = render(
      <AdminToast {...defaultProps} toastType="error" />
    );
    const toastDiv = container.querySelector('.bg-rose-500');
    expect(toastDiv).toBeInTheDocument();
  });

  it('renders info style when toastType is info', () => {
    const { container } = render(
      <AdminToast {...defaultProps} toastType="info" />
    );
    const toastDiv = container.querySelector('.bg-\\[\\#C9A84C\\]');
    expect(toastDiv).toBeInTheDocument();
  });

  it('calls setToastMessage(null) when dismiss button is clicked', () => {
    const setToastMessage = vi.fn();
    render(<AdminToast {...defaultProps} setToastMessage={setToastMessage} />);

    const dismissBtn = screen.getByText('✕');
    fireEvent.click(dismissBtn);

    expect(setToastMessage).toHaveBeenCalledWith(null);
  });

  it('renders CheckCircle icon', () => {
    render(<AdminToast {...defaultProps} />);
    // CheckCircle from lucide-react renders a svg
    const svg = document.querySelector('svg');
    expect(svg).toBeInTheDocument();
  });
});
