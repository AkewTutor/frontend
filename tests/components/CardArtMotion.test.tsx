import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it } from 'vitest';

import CardArtMotion from '@/components/common/CardArtMotion';

it('pauses only its own illustration and resumes without remounting the artwork', () => {
  render(
    <>
      <CardArtMotion>
        <svg data-testid="first-art" />
      </CardArtMotion>
      <CardArtMotion top>
        <svg data-testid="second-art" />
      </CardArtMotion>
    </>
  );
  const first = screen.getByTestId('first-art');
  const second = screen.getByTestId('second-art');
  const [pause] = screen.getAllByRole('button', { name: 'Pause card animation' });
  fireEvent.click(pause);
  expect(first.parentElement).toHaveAttribute('data-paused', 'true');
  expect(second.parentElement).toHaveAttribute('data-paused', 'false');
  fireEvent.click(screen.getByRole('button', { name: 'Play card animation' }));
  expect(first.parentElement).toHaveAttribute('data-paused', 'false');
  expect(screen.getByTestId('first-art')).toBe(first);
});
