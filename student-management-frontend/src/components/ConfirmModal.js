// ─────────────────────────────────────────────────────────────
// ConfirmModal.js
// Purpose  : Reusable confirmation popup for destructive or
//            reversible actions on a student record.
//
// Props:
//   student   — student object (name, email used for display)
//   onConfirm — callback fired on confirm button click
//   onCancel  — callback fired on cancel / dismiss
//   isLoading — disables confirm button, shows in-progress label
//   mode      — "delete" (default) | "restore" | "permanent"
//               Controls icon, title, description, and button style.
//
// Modes:
//   delete    → soft delete — red button, explains record moves to archive
//   restore   → blue button, explains record returns to active list
//   permanent → darkest red button, skull icon, warns this cannot be undone
// ─────────────────────────────────────────────────────────────

function ConfirmModal({ student, onConfirm, onCancel, isLoading, mode = "delete" }) {
  const isRestore   = mode === "restore";
  const isPermanent = mode === "permanent";

  return (
    <div className="overlay">
      <div className="confirm-box">

        <div className="confirm-icon">
          {isRestore ? "♻️" : isPermanent ? "💀" : "⚠️"}
        </div>

        <div className="confirm-title">
          {isRestore
            ? "Restore Student?"
            : isPermanent
            ? "Permanently Delete?"
            : "Delete Student?"}
        </div>

        <div className="confirm-sub">
          {isRestore ? (
            <>
              Restore <strong>{student.name}</strong> ({student.email}) back
              to the active student list?
            </>
          ) : isPermanent ? (
            <>
              This will <strong>permanently remove</strong>{" "}
              <strong>{student.name}</strong> ({student.email}) from the
              database. This action <strong>cannot be undone</strong> and the
              record cannot be recovered.
            </>
          ) : (
            <>
              You are about to delete <strong>{student.name}</strong> (
              {student.email}). The record will be moved to the deleted archive
              and can be restored at any time.
            </>
          )}
        </div>

        <div style={{ display: "flex", gap: "12px" }}>
          <button
            className={`btn ${isRestore ? "btn-primary" : "btn-danger"}`}
            onClick={onConfirm}
            disabled={isLoading}
            style={isPermanent ? { background: "#7f1d1d", borderColor: "#7f1d1d" } : {}}
          >
            {isLoading
              ? isRestore ? "Restoring..."  : "Deleting..."
              : isRestore ? "♻️ Yes, Restore"
              : isPermanent ? "💀 Yes, Delete Forever"
              : "🗑️ Yes, Delete"}
          </button>
          <button className="btn btn-ghost" onClick={onCancel}>
            Cancel
          </button>
        </div>

      </div>
    </div>
  );
}

export default ConfirmModal;