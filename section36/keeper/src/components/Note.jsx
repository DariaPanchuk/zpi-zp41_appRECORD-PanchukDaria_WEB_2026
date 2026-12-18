import { useState } from "react";

function Note({ note, onDelete, onTogglePin, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState({
    title: note.title,
    content: note.content,
  });

  function startEditing() {
    setDraft({ title: note.title, content: note.content });
    setIsEditing(true);
  }

  async function handleSave() {
    await onUpdate(note.id, {
      title: draft.title,
      content: draft.content,
    });
    setIsEditing(false);
  }

  const formattedDate = note.created_at
    ? new Date(note.created_at).toLocaleDateString("uk-UA")
    : "";

  return (
    <div
      className={`card h-100 shadow-sm ${
        note.pinned ? "border-warning border-2" : "border-0"
      }`}
      style={{ backgroundColor: note.color || "#ffffff" }}
    >
      <div className="card-body d-flex flex-column">
        {isEditing ? (
          <>
            <input
              type="text"
              className="form-control form-control-sm mb-2"
              value={draft.title}
              onChange={(e) => setDraft({ ...draft, title: e.target.value })}
              placeholder="Title"
            />
            <textarea
              className="form-control form-control-sm mb-3 flex-grow-1"
              rows={4}
              value={draft.content}
              onChange={(e) => setDraft({ ...draft, content: e.target.value })}
              placeholder="Note content..."
            />
            <div className="d-flex justify-content-end gap-2">
              <button
                className="btn btn-sm btn-outline-secondary"
                onClick={() => setIsEditing(false)}
              >
                Cancel
              </button>
              <button className="btn btn-sm btn-success" onClick={handleSave}>
                Save
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
              <h5 className="card-title mb-0 text-break">
                {note.title || "No title"}
              </h5>
              <button
                className={`btn btn-sm p-1 border-0 ${
                  note.pinned ? "opacity-100" : "opacity-50"
                }`}
                onClick={() => onTogglePin(note.id)}
                title={note.pinned ? "Unpin" : "Pin"}
              >
                📌
              </button>
            </div>

            <p
              className="card-text flex-grow-1 text-break"
              style={{ whiteSpace: "pre-wrap" }}
            >
              {note.content}
            </p>

            <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top border-dark-subtle">
              <small className="text-muted">{formattedDate}</small>
              <div className="d-flex gap-1">
                <button
                  className="btn btn-sm btn-outline-secondary border-0"
                  onClick={startEditing}
                  title="Edit"
                >
                  ✏️
                </button>
                <button
                  className="btn btn-sm btn-outline-danger border-0"
                  onClick={() => onDelete(note.id)}
                  title="Delete"
                >
                  🗑️
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export default Note;
