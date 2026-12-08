import { useState } from "react";
import "./Apikeys.css";

const ApiKeys = ({ apiKeys = [], onCreate, onCopy, onRevoke, onDelete }) => {
  const [showCreate, setShowCreate] = useState(false);
  const [newName, setNewName] = useState("");
  const [newChannel, setNewChannel] = useState("Email");
  const [nameError, setNameError] = useState("");

  const sanitizeName = (value) =>
    value.replace(/[^a-zA-Z0-9 _-]/g, "").slice(0, 100);

  const handleCreate = async () => {
    const name = newName.trim();

    if (!name) {
      setNameError("Enter an API key name.");
      return;
    }

    if (name.length < 3 || name.length > 100) {
      setNameError("API key name must be between 3 and 100 characters.");
      return;
    }

    if (!/^[a-zA-Z0-9][a-zA-Z0-9 _-]*$/.test(name)) {
      setNameError(
        "API key name can contain letters, numbers, spaces, hyphens and underscores."
      );
      return;
    }

    try {
      await onCreate({
        name,
        channel: newChannel,
      });

      setNewName("");
      setNameError("");
      setShowCreate(false);
    } catch {
      // Parent component handles API errors.
      // Keep the form open when creation fails.
    }
  };

  return (
    <section className="section">
      <div className="section-header">
        <div>
          <h2 className="section-title">API keys</h2>
          <p className="section-desc">
            Keys are shown once when created. Revoke a key to stop it immediately.
          </p>
        </div>

        <button
          className="btn-primary"
          onClick={() => {
            setNameError("");
            setShowCreate(true);
          }}
        >
          + Create API Key
        </button>
      </div>

      {showCreate && (
        <div className="create-form">
          <input
            type="text"
            placeholder="Key name (e.g. Order alerts)"
            aria-label="API key name"
            aria-invalid={Boolean(nameError)}
            aria-describedby={nameError ? "api-key-name-error" : undefined}
            value={newName}
            maxLength={100}
            onChange={(e) => {
              setNewName(sanitizeName(e.target.value));
              setNameError("");
            }}
          />

          <input
            type="text"
            placeholder="Last used"
            aria-label="Last used"
            value="Never"
            readOnly
          />

          <select
            value={newChannel}
            onChange={(e) => setNewChannel(e.target.value)}
          >
            <option value="Email">Email</option>
            <option value="SMS">SMS</option>
          </select>

          <button className="btn-primary" onClick={handleCreate}>
            Create
          </button>

          <button
            className="btn-secondary"
            onClick={() => {
              setShowCreate(false);
              setNewName("");
              setNameError("");
            }}
          >
            Cancel
          </button>
        </div>
      )}

      {nameError && (
        <p
          id="api-key-name-error"
          className="api-key-name-error"
          role="alert"
        >
          {nameError}
        </p>
      )}

      <div className="table-wrapper">
        <table className="data-table">
          <thead>
            <tr>
              <th>NAME</th>
              <th>KEY</th>
              <th>CHANNEL</th>
              <th>CREATED</th>
              <th>LAST USED</th>
              <th>STATUS</th>
              <th>ACTIONS</th>
            </tr>
          </thead>

          <tbody>
            {apiKeys.map((key) => (
              <tr key={key.id}>
                <td className="name-cell">{key.name}</td>
                <td className="key-cell">{key.key}</td>
                <td>{key.channel}</td>
                <td>{key.created}</td>
                <td>{key.lastUsed}</td>

                <td>
                  <span
                    className={`status-badge ${key.status.toLowerCase()}`}
                  >
                    {key.status}
                  </span>
                </td>

                <td className="actions-cell">
                  {key.status === "Active" ? (
                    <>
                      <button
                        className="btn-link"
                        onClick={() => onCopy(key.fullKey)}
                      >
                        Copy
                      </button>

                      <button
                        className="btn-link danger"
                        onClick={() => onRevoke(key.id)}
                      >
                        Revoke
                      </button>
                    </>
                  ) : key.status === "Revoked" ? (
                    <button
                      className="btn-link danger"
                      onClick={() => onDelete(key.id)}
                    >
                      Delete
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
};

export default ApiKeys;