import type { Day, Kind, Templates } from './time.ts'

// Valeurs de départ génériques (37 h). Les horaires réels se saisissent dans
// l'application et restent dans Firestore.
const week = (kind: Kind): Day[] =>
  ['17:30', '17:30', '17:30', '17:30', '16:30'].map((end, index) => ({
    kind,
    am: { start: '08:30', end: index === 4 ? '12:30' : '12:00', pause: '' },
    pm: { start: '13:30', end, pause: '' },
  }))

export const defaultTemplates: Templates = {
  normal: week('normal'),
  vacances: week('vacances'),
}
