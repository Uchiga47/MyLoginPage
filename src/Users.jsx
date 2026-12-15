import React, { useState, useEffect } from "react";

function Users({ refresh }) {
    const [users, setUsers] = useState([]);
    const [message, setMessage] = useState("Loading users...");
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState("");
    const [editEmail, setEditEmail] = useState("");

    const fetchUsers = () => {
        fetch("http://localhost:5001/users")
            .then(response => {
                if (!response.ok) throw new Error("Failed to retrieve users");
                return response.json();
            })
            .then(data => {
                setUsers(data);
                setMessage("");
            })
            .catch(error => {
                console.error(error);
                setMessage("Could not load users");
            });
    };

    useEffect(() => {
        fetchUsers();
    }, [refresh]);

    const startEdit = (user) => {
        setEditingId(user.id);
        setEditName(user.name || "");
        setEditEmail(user.email);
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
            const response = await fetch(`http://localhost:5001/users/${id}`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: editName, email: editEmail })
            });
            const data = await response.json();
            setMessage(data.message);
            setEditingId(null);
            fetchUsers();
        } catch (error) {
            console.error(error);
            setMessage("Could not update user.");
        }
    };

    const deleteUser = async (id) => {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        try {
            const response = await fetch(`http://localhost:5001/users/${id}`, {
                method: "DELETE"
            });
            const data = await response.json();
            setMessage(data.message);
            fetchUsers();
        } catch (error) {
            console.error(error);
            setMessage("Could not delete user.");
        }
    };

    return (
        <div>
            <h2>Registered Users</h2>
            {message && <p>{message}</p>}
            <ul>
                {users.map((user) => (
                    <li key={user.id}>
                        {editingId === user.id ? (
                            <>
                                <input
                                    type="text"
                                    value={editName}
                                    placeholder="Name"
                                    onChange={(e) => setEditName(e.target.value)}
                                />
                                <input
                                    type="email"
                                    value={editEmail}
                                    placeholder="Email"
                                    onChange={(e) => setEditEmail(e.target.value)}
                                />
                                <button onClick={() => saveEdit(user.id)}>Save</button>
                                <button onClick={cancelEdit}>Cancel</button>
                            </>
                        ) : (
                            <>
                                <span>{user.name ? `${user.name} — ` : ""}{user.email}</span>
                                <button onClick={() => startEdit(user)}>Edit</button>
                                <button onClick={() => deleteUser(user.id)}>Delete</button>
                            </>
                        )}
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default Users;
