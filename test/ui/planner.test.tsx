import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, test, vi } from 'vitest'
import { FortnightNav } from '../../src/components/FortnightNav.tsx'
import { RangeForm } from '../../src/components/RangeForm.tsx'
import { WeekSection } from '../../src/components/WeekSection.tsx'
import { defaultTemplates as t } from '../../src/tools/defaults.ts'
import { START, workdays, type Days } from '../../src/tools/time.ts'

const MONDAY = '2027-01-04'
const dates = workdays(MONDAY, '2027-01-08')
const modified = { ...t.normal[1], pm: { start: '13:30', end: '18:30', pause: '' }, updated: true }

const week = (days: Days = {}) => {
  const save = vi.fn()
  render(<WeekSection monday={MONDAY} days={days} templates={t} save={save} />)
  return save
}
const kind = () => screen.getByRole<HTMLSelectElement>('combobox', { name: 'Type de la semaine 1' })
const visibleResets = () =>
  screen
    .getAllByRole('button', { name: /^Revenir au template :/ })
    .filter((button) => !button.classList.contains('hidden'))

describe('semaine', () => {
  test('affiche le total et l’écart à 37 h', () => {
    week({ '2027-01-05': modified })
    expect(screen.getByText(/^Total/).textContent).toBe('Total 38:00 · écart +1:00')
  })

  test('marque un jour saisi à la main', () => {
    const save = week()
    fireEvent.change(screen.getAllByLabelText('début')[0], { target: { value: '09:00' } })
    expect(save).toHaveBeenCalledWith({ [MONDAY]: { ...t.normal[0], am: { ...t.normal[0].am, start: '09:00' }, updated: true } })
  })

  test('changer le type conserve les jours modifiés', () => {
    const save = week({ '2027-01-05': modified })
    fireEvent.change(kind(), { target: { value: 'vacances' } })
    expect(Object.keys(save.mock.calls[0][0])).toEqual(dates.filter((d) => d !== '2027-01-05'))
  })

  test('affiche « mixte » quand les types diffèrent', () => {
    week({ '2027-01-05': t.vacances[1] })
    expect(kind().value).toBe('mixte')
  })

  test('seul un jour modifié propose le retour au template', () => {
    week({ '2027-01-05': modified })
    expect(visibleResets()).toHaveLength(1)
  })

  test('le retour au template suit le type de la semaine', () => {
    const days = Object.fromEntries(dates.map((d, i) => [d, t.vacances[i]]))
    const save = week({ ...days, '2027-01-05': modified })
    fireEvent.click(visibleResets()[0])
    fireEvent.click(screen.getByRole('button', { name: 'Revenir au template' }))
    expect(save).toHaveBeenCalledWith({ '2027-01-05': t.vacances[1] })
  })

  test('dans une semaine mixte, le jour revient à son propre type', () => {
    const save = week({ '2027-01-04': t.vacances[0], '2027-01-05': modified })
    fireEvent.click(visibleResets()[0])
    fireEvent.click(screen.getByRole('button', { name: 'Revenir au template' }))
    expect(save).toHaveBeenCalledWith({ '2027-01-05': t.normal[1] })
  })
})

describe('application sur une période', () => {
  const form = (days: Days = {}) => {
    const save = vi.fn()
    const { container } = render(<RangeForm days={days} templates={t} save={save} />)
    const [from, to] = container.querySelectorAll('input[type=date]')
    const fill = (a: string, b: string) => {
      fireEvent.change(from, { target: { value: a } })
      fireEvent.change(to, { target: { value: b } })
    }
    return { save, fill }
  }
  const apply = () => screen.getByRole<HTMLButtonElement>('button', { name: 'Appliquer', hidden: true })

  test('« Appliquer » demande une période valide', () => {
    const { fill } = form()
    expect(apply().disabled).toBe(true)
    fill('2027-01-08', '2027-01-04')
    expect(apply().disabled).toBe(true)
    fill('2027-01-04', '2027-01-08')
    expect(apply().disabled).toBe(false)
  })

  test('conserve les jours modifiés et le dit', () => {
    const { save, fill } = form({ '2027-01-05': modified })
    fill('2027-01-04', '2027-01-08')
    fireEvent.click(apply())
    expect(Object.keys(save.mock.calls[0][0])).toHaveLength(4)
    expect(screen.getByText('4 jour(s) remplacé(s) par le template vacances. 1 jour(s) modifié(s) conservé(s).')).toBeTruthy()
  })
})

describe('navigation entre quinzaines', () => {
  test('pas de quinzaine avant le début', () => {
    render(<FortnightNav fortnight={START} today={START} onChange={() => {}} />)
    expect(screen.getByRole<HTMLButtonElement>('button', { name: '← Précédente' }).disabled).toBe(true)
  })

  test('précédente, suivante, aujourd’hui', () => {
    const onChange = vi.fn()
    render(<FortnightNav fortnight="2027-02-01" today="2027-03-03" onChange={onChange} />)
    for (const name of ['← Précédente', 'Suivante →', 'Aujourd’hui']) {
      fireEvent.click(screen.getByRole('button', { name }))
    }
    expect(onChange.mock.calls).toEqual([['2027-01-18'], ['2027-02-15'], ['2027-03-01']])
  })
})
