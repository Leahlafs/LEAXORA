import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { App } from './App';

describe('Base local de LEAXORA', () => {
  it('presenta su estado real sin ofrecer módulos educativos inexistentes', () => {
    render(<App />);
    const main = screen.getByRole('main');
    expect(within(main).getByRole('heading', { level: 1 })).toBeVisible();
    expect(within(main).getByText(/Las lecciones y las evaluaciones todavía no están disponibles/)).toBeVisible();
    expect(screen.queryByRole('button', { name: /iniciar curso|continuar/i })).not.toBeInTheDocument();
  });

  it('ofrece un enlace de salto a un destino enfocable y límites consultables', () => {
    render(<App />);
    expect(screen.getByRole('link', { name: 'Ir al contenido' })).toHaveAttribute('href', '#main');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1');
    const disclosure = screen.getByText('Qué incluye esta base').closest('details');
    expect(disclosure).not.toHaveAttribute('open');
    fireEvent.click(screen.getByText('Qué incluye esta base'));
    expect(disclosure).toHaveAttribute('open');
    expect(screen.getByText(/Sin cuentas, guardado de progreso/)).toBeVisible();
  });
});
