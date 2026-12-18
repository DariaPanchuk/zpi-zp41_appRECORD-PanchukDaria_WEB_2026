import { useState, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Note from "./components/Note";
import CreateArea from "./components/CreateArea";
import AuthForm from "./components/AuthForm";

const API_BASE = import.meta.env.VITE_API_BASE;

function App() {
  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [notes, setNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/me`, { credentials: "include" })
      .then((res) => res.json())
      .then((data) => setUser(data.user))
      .catch((err) => console.error(err))
      .finally(() => setAuthChecked(true));
  }, []);

useEffect(() => {
  if (!user) return;

  let ignore = false;

  async function loadNotes() {
    try {
      const res = await fetch(`${API_BASE}/notes`, { credentials: "include" });
      if (!res.ok) throw new Error("Could not fetch notes");
      const data = await res.json();
      if (!ignore) {
        setNotes(data);
        setError(null);
      }
    } catch (err) {
      if (!ignore) {
        setError("Could not fetch notes.");
        console.error(err);
      }
    } finally {
      if (!ignore) {
        setLoading(false);
      }
    }
  }

  loadNotes();

  return () => {
    ignore = true;
  };
}, [user]);

  async function handleLogout() {
    await fetch(`${API_BASE}/logout`, {
      method: "POST",
      credentials: "include",
    });
    setUser(null);
    setNotes([]);
    setSearchQuery("");
  }

  async function addNote(newNote) {
    try {
      const res = await fetch(`${API_BASE}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(newNote),
      });
      if (!res.ok) throw new Error("Could not add note");
      const savedNote = await res.json();
      setNotes((prev) => [savedNote, ...prev]);
    } catch (err) {
      setError("Could not save note.");
      console.error(err);
    }
  }

  async function updateNote(id, updatedFields) {
    const current = notes.find((n) => n.id === id);
    if (!current) return;
    const payload = { ...current, ...updatedFields };

    try {
      const res = await fetch(`${API_BASE}/notes/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Could not update note");
      const updated = await res.json();
      setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
    } catch (err) {
      setError("Could not update note.");
      console.error(err);
    }
  }

  async function togglePin(id) {
    const current = notes.find((n) => n.id === id);
    if (!current) return;
    await updateNote(id, { pinned: !current.pinned });
  }

  async function deleteNote(id) {
    try {
      const res = await fetch(`${API_BASE}/notes/${id}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Could not delete note");
      setNotes((prev) => prev.filter((n) => n.id !== id));
    } catch (err) {
      setError("Could not delete note.");
      console.error(err);
    }
  }

  if (!authChecked) {
    return (
      <div className="d-flex justify-content-center align-items-center min-vh-100 bg-light">
        <div className="spinner-border text-warning" role="status" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="d-flex flex-column min-vh-100 bg-light">
        <AuthForm onAuthSuccess={setUser} />
        <Footer />
      </div>
    );
  }

  const filteredNotes = notes.filter(
    (note) =>
      note.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      note.content.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const sortedNotes = [...filteredNotes].sort(
    (a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)),
  );

  return (
    <div className="d-flex flex-column min-vh-100 bg-light">
      <Header
        user={user}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        count={notes.length}
        onLogout={handleLogout}
      />

      <main className="container py-4 flex-grow-1">
        {error && (
          <div
            className="alert alert-danger alert-dismissible fade show"
            role="alert"
          >
            {error}
            <button
              type="button"
              className="btn-close"
              onClick={() => setError(null)}
            />
          </div>
        )}

        <CreateArea onAdd={addNote} />

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-warning" role="status" />
          </div>
        ) : sortedNotes.length === 0 ? (
          <div className="text-center text-muted py-5">
            <p className="fs-5 mb-0">
              {searchQuery
                ? "No notes found."
                : "There are no notes yet. Create the first one!"}
            </p>
          </div>
        ) : (
          <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 g-3">
            {sortedNotes.map((noteItem) => (
              <div className="col" key={noteItem.id}>
                <Note
                  note={noteItem}
                  onDelete={deleteNote}
                  onTogglePin={togglePin}
                  onUpdate={updateNote}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default App;
