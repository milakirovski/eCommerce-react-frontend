import { useState, type FormEvent } from 'react';
import { useAuth } from '../context/AuthContext';
import client from '../api/client';
import './AccountPage.css';

export default function AccountPage() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState(user?.full_name ?? '');
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      await client.patch('/auth/me/', { full_name: fullName });
      setSuccess('Profile updated.');
    } catch {
      setError('Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <h1 className="page-title">My Account</h1>

      <div className="account-card">
        <div className="account-info">
          <p><strong>Email:</strong> {user?.email}</p>
        </div>

        <form onSubmit={handleSubmit} className="account-form">
          <h2>Edit Profile</h2>
          {success && <div className="form-success">{success}</div>}
          {error && <div className="form-error">{error}</div>}
          <label>
            Full Name
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
            />
          </label>
          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
