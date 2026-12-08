import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import '../../utils/i18n/index';
import CopyEmail from './CopyEmail';

const EMAIL = 'ministrov2018@gmail.com';
let writeText;

describe('CopyEmail', () => {
  beforeEach(() => {
    writeText = vi.fn();
    vi.stubGlobal('navigator', { clipboard: { writeText } });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('до клика', () => {
    render(<CopyEmail email={EMAIL} />);
    const button = screen.getByRole('button', { name: EMAIL });

    expect(button).toHaveAttribute('title', 'Скопировать email');
    expect(screen.queryByText('Скопировано!')).not.toBeInTheDocument();
  });
});

console.warn(fireEvent, waitFor);
