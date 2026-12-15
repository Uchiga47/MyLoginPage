import { useState, useEffect } from "react";
import { api } from "./api";

function Users() {
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("Loading users...");
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");

  const fetchUsers = async () => {
    try {
      const data = await api("/users");
      setUsers(data);
      setMessage("");
    } catch (error) {
      console.error(error);
      setMessage("Could not load users");
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const startEdit = (user) => {
    setEditingId(user.id);
    setEditName(user.name || "");
    setEditEmail(user.email);
    setMessage("");
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditName("");
    setEditEmail("");
  };

  const saveEdit = async (id) => {
    if (!editEmail) {
      setMessage("Email cannot be empty.");
      return;
    }
    try {
      const data = await api(`/users/${id}`, {
        method: "PUT",
        body: JSON.stringify({ name: editName, email: editEmail })
      });
      setMessage(data.message);
      setEditingId(null);
      fetchUsers();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      const data = await api(`/users/${id}`, { method: "DELETE" });
      setMessage(data.message);
      fetchUsers();
    } catch (error) {
      setMessage(error.message);
    }
  };

  return (
    <section className="users-card">
      <h2>Registered users</h2>
      {message && <p className="status status-info">{message}</p>}
      {users.length === 0 && !message ? (
        <p className="status status-info">No users yet.</p>
      ) : (
        <ul className="user-list">
          {users.map((user) => (
            <li className="user-row" key={user.id}>
              {editingId === user.id ? (
                <div className="user-edit">
                  <input
                    className="input"
                    type="text"
                    value={editName}
                    placeholder="Name"
                    onChange={(e) => setEditName(e.target.value)}
                  />
                  <input
                    className="input"
                    type="email"
                    value={editEmail}
                    placeholder="Email"
                    onChange={(e) => setEditEmail(e.target.value)}
                  />
                  <div className="user-actions">
                    <button
                      className="btn btn-primary btn-small"
                      type="button"
                      onClick={() => saveEdit(user.id)}
                    >
                      Save
                    </button>
                    <button
                      className="btn btn-secondary btn-small"
                      type="button"
                      onClick={cancelEdit}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="user-info">
                    <span className="user-name">{user.name || "Unnamed user"}</span>
                    <span className="user-email">{user.email}</span>
                  </div>
                  <div className="user-actions">
                    <button
                      className="btn btn-secondary btn-small"
                      type="button"
                      onClick={() => startEdit(user)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-secondary btn-small danger"
                      type="button"
                      onClick={() => deleteUser(user.id)}
                    >
                      Delete
                    </button>
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default Users;
