import { lazy, Suspense } from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { LoadingState, PageBoundary } from './States';

it('anuncia la carga real y la sustituye al resolver el módulo', async () => {
  let resolve!: (value: { default: () => React.JSX.Element }) => void;
  const View = lazy(() => new Promise<{ default: () => React.JSX.Element }>((done) => { resolve = done; }));
  render(<Suspense fallback={<LoadingState />}><View /></Suspense>);
  expect(screen.getByRole('status')).toHaveTextContent('Cargando vista…');
  await act(async () => { resolve({ default: () => <p>Vista de prueba cargada</p> }); });
  expect(screen.getByText('Vista de prueba cargada')).toBeVisible();
  expect(screen.queryByRole('status')).not.toBeInTheDocument();
});

it('muestra recuperación ante un fallo y no expone el error interno', () => {
  const errorLog = vi.spyOn(console, 'error').mockImplementation(() => {});
  const retry = vi.fn();
  const Broken = (): never => { throw new Error('Fixture privada de fallo'); };
  try {
    render(<PageBoundary onRetry={retry}><Broken /></PageBoundary>);
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo abrir esta vista');
    expect(screen.queryByText('Fixture privada de fallo')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Recargar página' }));
    expect(retry).toHaveBeenCalledOnce();
  } finally { errorLog.mockRestore(); }
});
