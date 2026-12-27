// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

afterEach(() => {
  cleanup();
});

function Boom({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Test render failure');
  }
  return <div>Healthy content</div>;
}

describe('ErrorBoundary', () => {
  it('renders children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <Boom shouldThrow={false} />
      </ErrorBoundary>
    );

    expect(screen.getByText('Healthy content')).toBeTruthy();
  });

  it('catches render errors, shows fallback alert, and recovers on Try Again', () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;

    function Wrapper() {
      return <Boom shouldThrow={shouldThrow} />;
    }

    try {
      render(
        <ErrorBoundary>
          <Wrapper />
        </ErrorBoundary>
      );

      expect(screen.getByRole('alert')).toBeTruthy();
      expect(screen.getByText('Something went wrong')).toBeTruthy();
      expect(screen.getByText('Test render failure')).toBeTruthy();

      shouldThrow = false;
      fireEvent.click(screen.getByRole('button', { name: 'Try Again' }));

      expect(screen.getByText('Healthy content')).toBeTruthy();
    } finally {
      errorSpy.mockRestore();
    }
  });
});
