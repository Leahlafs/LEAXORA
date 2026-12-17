import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { preferencesKey } from './preferences/storage';

beforeEach(() => {
  window.history.replaceState(null, '', '/');
  window.localStorage.clear();
  vi.restoreAllMocks();
});

describe('Base local de LEAXORA', () => {
  it('presenta su estado real sin ofrecer módulos educativos inexistentes', async () => {
    render(<App />);
    const main = screen.getByRole('main');
    expect(screen.getByRole('heading', { level: 1, name: 'Inicio' })).toBeVisible();
    expect(await within(main).findByRole('heading', { name: /Aprender a comprender/ })).toBeVisible();
    expect(within(main).getByText(/Curso local de nueve lecciones/)).toBeVisible();
    expect(screen.queryByRole('button', { name: /iniciar curso|continuar/i })).not.toBeInTheDocument();
  });

  it('ofrece un enlace de salto sin perder la ruta y límites consultables', async () => {
    render(<App />);
    expect(screen.getByRole('link', { name: 'Ir al contenido' })).toHaveAttribute('href', '#main');
    expect(screen.getByRole('main')).toHaveAttribute('id', 'main');
    expect(screen.getByRole('main')).toHaveAttribute('tabindex', '-1');
    fireEvent.click(screen.getByRole('link', { name: 'Ir al contenido' }));
    expect(screen.getByRole('main')).toHaveFocus();
    expect(window.location.hash).toBe('');
    const disclosure = (await screen.findByText('Qué incluye esta base')).closest('details');
    expect(disclosure).not.toHaveAttribute('open');
    fireEvent.click(screen.getByText('Qué incluye esta base'));
    expect(disclosure).toHaveAttribute('open');
    expect(screen.getByText(/Sin cuentas, sincronización entre dispositivos/)).toBeVisible();
  });

  it('abre una dirección directa, cambia de vista y actualiza foco y navegación activa', async () => {
    window.history.replaceState(null, '', '/#/syntax');
    render(<App />);
    expect(await screen.findByText('Ruta de aprendizaje')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Syntax' })).toHaveAttribute('aria-current', 'page');
    act(() => { window.location.hash = '/progreso'; window.dispatchEvent(new HashChangeEvent('hashchange')); });
    expect(await screen.findByText('Tu recorrido empieza aquí')).toBeVisible();
    expect(screen.getByRole('main')).toHaveFocus();
    expect(document.title).toBe('Mi progreso · LEAXORA');
  });

  it('recupera el tema guardado y conserva datos ajenos al cambiarlo', async () => {
    window.localStorage.setItem(preferencesKey, JSON.stringify({ version: 1, theme: 'sakura' }));
    window.localStorage.setItem('leaxora-demo-v1', 'fixture: no modificar');
    const first = render(<App />);
    await screen.findByText('Qué incluye esta base');
    expect(document.documentElement.dataset.theme).toBe('sakura');
    fireEvent.change(screen.getByLabelText('Apariencia · CHROMA'), { target: { value: 'ocean' } });
    expect(screen.getByText('Tema guardado en este navegador.')).toBeVisible();
    first.unmount();
    render(<App />);
    expect(document.documentElement.dataset.theme).toBe('ocean');
    expect(window.localStorage.getItem('leaxora-demo-v1')).toBe('fixture: no modificar');
  });

  it('aplica un tema sin afirmar guardado cuando storage falla', async () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('Fixture: cuota agotada'); });
    render(<App />);
    await screen.findByText('Qué incluye esta base');
    fireEvent.change(screen.getByLabelText('Apariencia · CHROMA'), { target: { value: 'sakura' } });
    expect(document.documentElement.dataset.theme).toBe('sakura');
    expect(screen.getByText(/no se pudo acceder al guardado local/)).toBeVisible();
    expect(screen.queryByText('Tema guardado en este navegador.')).not.toBeInTheDocument();
  });

  it('ofrece retorno seguro para rutas desconocidas', () => {
    window.history.replaceState(null, '', '/#/no-existe');
    render(<App />);
    expect(screen.getByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Volver a Inicio' })).toHaveAttribute('href', '#/inicio');
  });
});
