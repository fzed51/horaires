import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { DayRow } from '../../src/components/DayRow.tsx'
import { defaultTemplates as t } from '../../src/tools/defaults.ts'

const day = t.normal[0]
const EXTRA = { start: '20:00', end: '21:00', pause: '' }
const RESET_NAME = 'Revenir au template : lundi'
const reset = () => screen.getByRole('button', { name: RESET_NAME })

describe('saisie d’un jour', () => {
  test('affiche le nom et le total', () => {
    render(<DayRow label="lundi" day={day} onChange={() => {}} />)
    expect(screen.getByText('lundi')).toBeTruthy()
    expect(screen.getByRole('status').textContent).toBe('7:30')
  })

  test('transmet une heure saisie', () => {
    const onChange = vi.fn()
    render(<DayRow label="lundi" day={day} onChange={onChange} />)
    fireEvent.change(screen.getAllByLabelText('début')[0], { target: { value: '09:00' } })
    expect(onChange).toHaveBeenCalledWith({ ...day, am: { ...day.am, start: '09:00' } })
  })

  test('ajoute et supprime un créneau', () => {
    const onChange = vi.fn()
    const { rerender } = render(<DayRow label="lundi" day={day} onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: '+ créneau' }))
    expect(onChange).toHaveBeenLastCalledWith({ ...day, extra: [{ start: '', end: '', pause: '' }] })

    rerender(<DayRow label="lundi" day={{ ...day, extra: [EXTRA] }} onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: 'Supprimer : Supplément du lundi' }))
    expect(onChange).toHaveBeenLastCalledWith({ ...day, extra: [] })
  })
})

describe('retour au template', () => {
  test('sans onReset, le bouton est masqué mais garde sa place', () => {
    render(<DayRow label="lundi" day={day} onChange={() => {}} />)
    expect(reset().classList.contains('hidden')).toBe(true)
  })

  test('demande une confirmation avant de réinitialiser', () => {
    const onReset = vi.fn()
    render(<DayRow label="lundi" day={day} onChange={() => {}} onReset={onReset} />)
    expect(reset().classList.contains('hidden')).toBe(false)

    fireEvent.click(reset())
    expect(screen.getByRole('dialog').textContent).toContain('La saisie de ce jour sera perdue.')
    expect(onReset).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Revenir au template' }))
    expect(onReset).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  test('« Annuler » ferme la fenêtre sans réinitialiser', () => {
    const onReset = vi.fn()
    render(<DayRow label="lundi" day={day} onChange={() => {}} onReset={onReset} />)
    fireEvent.click(reset())
    fireEvent.click(screen.getByRole('button', { name: 'Annuler' }))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onReset).not.toHaveBeenCalled()
  })

  test('la fermeture de la fenêtre (Échap) annule', () => {
    const onReset = vi.fn()
    render(<DayRow label="lundi" day={day} onChange={() => {}} onReset={onReset} />)
    fireEvent.click(reset())
    fireEvent(screen.getByRole('dialog'), new Event('close'))
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(onReset).not.toHaveBeenCalled()
  })
})
