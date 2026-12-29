import { TemplateEditor } from '../components/TemplateEditor.tsx'
import { useStoreContext } from '../context/store-context.ts'

export function TemplatesPage() {
  const { settings, error, saveSettings } = useStoreContext()

  if (error) return <p role="alert">Erreur : {error}</p>
  if (!settings) return <p>Chargement…</p>

  const { templates } = settings

  return (
    <>
      {(['normal', 'vacances'] as const).map((kind) => (
        <TemplateEditor
          key={kind}
          kind={kind}
          week={templates[kind]}
          onChange={(week) =>
            saveSettings({ ...settings, templates: { ...templates, [kind]: week } })
          }
        />
      ))}
    </>
  )
}
