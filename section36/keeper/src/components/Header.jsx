function Header({ user, searchQuery, onSearchChange, count, onLogout }) {
  return (
    <nav className="navbar navbar-light bg-warning border-bottom sticky-top shadow-sm">
      <div className="container d-flex justify-content-between align-items-center gap-3 flex-wrap">
        <div className="d-flex align-items-center gap-2">
          <span className="navbar-brand mb-0 h1 fw-bold">Keeper</span>
          {user && (
            <span className="badge rounded-pill text-bg-dark fs-6 px-3 py-2">
              {count}
            </span>
          )}
        </div>

        {user && (
          <div className="d-flex align-items-center gap-3 flex-grow-1 justify-content-end flex-wrap">
            <div className="input-group" style={{ maxWidth: "300px" }}>
              <input
                type="text"
                className="form-control form-control-sm"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Notes search..."
              />
              {searchQuery && (
                <button
                  className="btn btn-sm btn-outline-secondary"
                  type="button"
                  onClick={() => onSearchChange("")}
                >
                  ✕
                </button>
              )}
            </div>

            <div className="d-flex align-items-center gap-2">
              <span className="text-muted fs-6 fw-semibold">
                {user.username}
              </span>
              <button
                className="btn btn-sm btn-outline-dark"
                onClick={onLogout}
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default Header;
