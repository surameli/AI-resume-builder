import { useState } from 'react';
import {
  Bell, Check, KeyRound, Lock, LogOut, Mail, ShieldCheck,
  User as UserIcon,
} from 'lucide-react';
import Alert from '../../components/common/Alert.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import * as authService from '../../services/auth.service.js';
import * as profileService from '../../services/profile.service.js';

const Toggle = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-brand-orange' : 'bg-brand-border'}`}
  >
    <span className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-5' : ''}`} />
  </button>
);

const Settings = () => {
  const { user, updateUser, logout } = useAuth();
  const profile = user?.profile ?? {};
  const [activeTab, setActiveTab] = useState('account');
  const [account, setAccount] = useState({
    firstName: profile.firstName ?? '',
    lastName: profile.lastName ?? '',
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [notifications, setNotifications] = useState({
    jobUpdates: true,
    resumeTips: true,
    productNews: false,
  });
  const [accountMessage, setAccountMessage] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const saveAccount = async (event) => {
    event.preventDefault();
    setError('');
    setAccountMessage('');
    setSaving(true);
    try {
      const res = await profileService.updateProfile({
        ...profile,
        firstName: account.firstName,
        lastName: account.lastName,
      });
      const updated = res.data.data.profile;
      updateUser({ profile: { ...profile, ...updated } });
      setAccountMessage('Account details saved.');
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Unable to save account details.');
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    setError('');
    setPasswordMessage('');
    if (passwords.newPassword !== passwords.confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    setSaving(true);
    try {
      await authService.changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setPasswordMessage('Password changed successfully.');
    } catch (err) {
      setError(err?.response?.data?.message ?? 'Unable to change password.');
    } finally {
      setSaving(false);
    }
  };

  const signOut = async () => {
    await logout();
  };

  const tabs = [
    { id: 'account', label: 'Account', icon: UserIcon },
    { id: 'security', label: 'Security', icon: Lock },
    { id: 'notifications', label: 'Notifications', icon: Bell },
  ];

  return (
    <div className="animate-fade-in max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-brand-text">Settings</h1>
        <p className="text-brand-muted text-sm mt-1">Manage your account, security, and preferences.</p>
      </div>

      {error && <Alert type="error" message={error} dismissible className="mb-5" />}

      <div className="flex flex-col md:flex-row gap-5">
        <aside className="md:w-56 shrink-0">
          <nav className="card p-2 flex md:block gap-1 overflow-x-auto">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => { setActiveTab(id); setError(''); setAccountMessage(''); setPasswordMessage(''); }}
                className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap md:w-full transition-colors ${
                  activeTab === id
                    ? 'bg-brand-orange/10 text-brand-orange'
                    : 'text-brand-muted hover:text-brand-text hover:bg-brand-bg'
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>
        </aside>

        <main className="flex-1 min-w-0 space-y-5">
          {activeTab === 'account' && (
            <form onSubmit={saveAccount} className="card">
              <div className="flex items-start justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-lg font-semibold">Account information</h2>
                  <p className="text-sm text-brand-muted mt-1">Your basic account details.</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                  <UserIcon className="w-5 h-5 text-brand-orange" />
                </div>
              </div>

              {accountMessage && <Alert type="success" message={accountMessage} className="mb-5" />}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="form-label" htmlFor="firstName">First name</label>
                  <input id="firstName" className="form-input" value={account.firstName}
                    onChange={(e) => setAccount((v) => ({ ...v, firstName: e.target.value }))} />
                </div>
                <div>
                  <label className="form-label" htmlFor="lastName">Last name</label>
                  <input id="lastName" className="form-input" value={account.lastName}
                    onChange={(e) => setAccount((v) => ({ ...v, lastName: e.target.value }))} />
                </div>
              </div>

              <div className="mt-4">
                <label className="form-label" htmlFor="email">Email address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-brand-muted" />
                  <input id="email" className="form-input pl-9" value={user?.email ?? ''} disabled />
                </div>
              </div>

              <div className="mt-6 pt-5 border-t border-brand-border flex justify-end">
                <button type="submit" className="btn-primary" disabled={saving}>
                  {saving ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </form>
          )}

          {activeTab === 'security' && (
            <div className="space-y-5">
              <form onSubmit={changePassword} className="card">
                <div className="flex items-start justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-lg font-semibold">Password</h2>
                    <p className="text-sm text-brand-muted mt-1">Use a strong password to keep your account secure.</p>
                  </div>
                  <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                    <KeyRound className="w-5 h-5 text-brand-orange" />
                  </div>
                </div>

                {passwordMessage && <Alert type="success" message={passwordMessage} className="mb-5" />}

                <div className="space-y-4">
                  <div>
                    <label className="form-label" htmlFor="currentPassword">Current password</label>
                    <input id="currentPassword" type="password" className="form-input" autoComplete="current-password"
                      value={passwords.currentPassword}
                      onChange={(e) => setPasswords((v) => ({ ...v, currentPassword: e.target.value }))} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="form-label" htmlFor="newPassword">New password</label>
                      <input id="newPassword" type="password" className="form-input" autoComplete="new-password"
                        value={passwords.newPassword}
                        onChange={(e) => setPasswords((v) => ({ ...v, newPassword: e.target.value }))} />
                    </div>
                    <div>
                      <label className="form-label" htmlFor="confirmPassword">Confirm password</label>
                      <input id="confirmPassword" type="password" className="form-input" autoComplete="new-password"
                        value={passwords.confirmPassword}
                        onChange={(e) => setPasswords((v) => ({ ...v, confirmPassword: e.target.value }))} />
                    </div>
                  </div>
                </div>

                <div className="mt-6 pt-5 border-t border-brand-border flex justify-end">
                  <button type="submit" className="btn-primary" disabled={saving}>Update password</button>
                </div>
              </form>

              <section className="card">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-green-50 flex items-center justify-center">
                    <ShieldCheck className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold">Account protection</h3>
                    <p className="text-xs text-brand-muted mt-0.5">
                      Email verification: {user?.isEmailVerified ? 'Verified' : 'Not verified'}
                    </p>
                  </div>
                  {user?.isEmailVerified && <Check className="w-4 h-4 text-green-600 ml-auto" />}
                </div>
              </section>
            </div>
          )}

          {activeTab === 'notifications' && (
            <section className="card">
              <div className="flex items-start justify-between gap-4 mb-2">
                <div>
                  <h2 className="text-lg font-semibold">Email notifications</h2>
                  <p className="text-sm text-brand-muted mt-1">Choose which updates you receive by email.</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                  <Bell className="w-5 h-5 text-brand-orange" />
                </div>
              </div>

              {[
                ['jobUpdates', 'Job application updates', 'Status changes and reminders for tracked applications.'],
                ['resumeTips', 'Resume recommendations', 'Tips and improvements based on your profile.'],
                ['productNews', 'Product news', 'New features, templates, and CareerCraft updates.'],
              ].map(([key, title, description]) => (
                <div key={key} className="flex items-center justify-between gap-4 py-5 border-b last:border-b-0 border-brand-border">
                  <div>
                    <p className="text-sm font-medium text-brand-text">{title}</p>
                    <p className="text-xs text-brand-muted mt-1">{description}</p>
                  </div>
                  <Toggle checked={notifications[key]} label={title}
                    onChange={(value) => setNotifications((v) => ({ ...v, [key]: value }))} />
                </div>
              ))}
            </section>
          )}

          <section className="card flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold">Session</p>
              <p className="text-xs text-brand-muted mt-1">Sign out of this device.</p>
            </div>
            <button type="button" onClick={signOut} className="btn-secondary text-red-600">
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Settings;
