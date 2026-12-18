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

  it('успешное копирование', async () => {
    writeText.mockResolvedValue();
    render(<CopyEmail email={EMAIL} />);
    const button = screen.getByRole('button', { name: EMAIL });

    fireEvent.click(button);

    expect(await screen.findByText('Скопировано!')).toBeInTheDocument();
    expect(writeText).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith(EMAIL);
    expect(
      screen.getByRole('button', { name: /ministrov2018@gmail\.com/ })
    ).toHaveAttribute('title', 'Скопировано!');
  });

  it('ошибка `writeText`', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    render(<CopyEmail email={EMAIL} />);
    const button = screen.getByRole('button', { name: EMAIL });

    fireEvent.click(button);

    // даёт отработать catch отклонённого промиса
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    expect(screen.queryByText('Скопировано!')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: EMAIL })).toHaveAttribute(
      'title',
      'Скопировать email'
    );
  });
});
