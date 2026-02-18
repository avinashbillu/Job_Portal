import { useState, useEffect } from 'react';
import adminApi from '../../services/adminApi';
import Pagination from '../../components/Pagination';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const fetchUsers = async (pageNo) => {
    setLoading(true);
    try {
      const response = await adminApi.getUsers(pageNo, 10);
      const data = response.data || response;
      setUsers(data.content || []);
      setTotalPages(data.totalPages || 0);
      setPage(pageNo);
    } catch (err) {
      setError('Failed to fetch users.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers(0);
  }, []);

  const handleToggleStatus = async (id) => {
    try {
      await adminApi.toggleUserStatus(id);
      // Refresh list to show updated status
      fetchUsers(page);
    } catch (err) {
      alert('Failed to update user status.');
      console.error(err);
    }
  };

  if (loading && users.length === 0) return <div className="spinner"></div>;

  return (
    <div>
      <div className="page-header">
        <h1>User Management</h1>
        <p>Manage users and their account status</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-container">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`badge badge-primary`}>{user.role}</span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          user.active ? 'badge-success' : 'badge-danger'
                        }`}
                      >
                        {user.active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td>
                      <button
                        className={`btn btn-sm ${
                          user.active ? 'btn-danger' : 'btn-success'
                        }`}
                        onClick={() => handleToggleStatus(user.id)}
                      >
                        {user.active ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="text-center p-4">
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination
          currentPage={page}
          totalPages={totalPages}
          onPageChange={fetchUsers}
        />
      </div>
    </div>
  );
};

export default Users;
