import { useState } from "react";

const COLORS = [
  "#ffffff",
  "#fff3cd",
  "#d1e7dd",
  "#cfe2ff",
  "#f8d7da",
  "#e2d9f3",
];

function CreateArea({ onAdd }) {
  const [isExpanded, setExpanded] = useState(false);
  const [note, setNote] = useState({
    title: "",
    content: "",
    color: "#ffffff",
  });

  function handleChange(event) {
    const { name, value } = event.target;
    setNote((prev) => ({ ...prev, [name]: value }));
  }

  async function submitNote(event) {
    event.preventDefault();
    if (!note.title.trim() && !note.content.trim()) return;

    await onAdd(note);
    setNote({ title: "", content: "", color: "#ffffff" });
    setExpanded(false);
  }

  return (
    <div className="row justify-content-center mb-4">
      <div className="col-12 col-md-8 col-lg-6">
        <form
          onSubmit={submitNote}
          className="card shadow-sm border-0"
          style={{ backgroundColor: note.color }}
        >
          <div className="card-body">
            {isExpanded && (
              <input
                name="title"
                className="form-control border-0 bg-transparent fw-semibold fs-5 shadow-none px-0 mb-2"
                onChange={handleChange}
                value={note.title}
                placeholder="Title"
                autoComplete="off"
              />
            )}

            <textarea
              name="content"
              className="form-control border-0 bg-transparent shadow-none px-0"
              style={{ resize: "none" }}
              onClick={() => setExpanded(true)}
              onChange={handleChange}
              value={note.content}
              placeholder="Create a note..."
              rows={isExpanded ? 3 : 1}
            />

            {isExpanded && (
              <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top">
                <div className="d-flex gap-2">
                  {COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setNote((prev) => ({ ...prev, color }))}
                      className={`rounded-circle border ${
                        note.color === color
                          ? "border-dark border-2"
                          : "border-secondary-subtle"
                      }`}
                      style={{
                        width: "22px",
                        height: "22px",
                        backgroundColor: color,
                        cursor: "pointer",
                      }}
                      title="Select Color"
                    />
                  ))}
                </div>

                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    onClick={() => setExpanded(false)}
                  >
                    Collapse
                  </button>
                  <button
                    type="submit"
                    className="btn btn-sm btn-warning fw-semibold px-3"
                  >
                    Add
                  </button>
                </div>
              </div>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateArea;
