function today() {
  return new Date().toISOString().slice(0, 10)
}

export default function JournalEntryForm({ onCreate }) {
  const handleSubmit = (e) => {
    e.preventDefault()
    const form = e.target
    onCreate({ date: form.date.value, contenu: form.contenu.value })
    form.reset()
  }

  return (
    <form className="bg-white rounded-xl shadow-sm p-4 flex flex-col gap-2" onSubmit={handleSubmit}>
      <input
        name="date"
        type="date"
        defaultValue={today()}
        className="rounded border border-slate-200 p-2 text-sm self-start"
        required
      />
      <textarea
        name="contenu"
        placeholder="Compte-rendu / retour du promoteur..."
        className="rounded border border-slate-200 p-2 text-sm"
        rows={3}
        required
      />
      <button className="self-start px-4 py-2 rounded-lg bg-indigo-500 text-white text-sm">
        Ajouter au journal
      </button>
    </form>
  )
}
