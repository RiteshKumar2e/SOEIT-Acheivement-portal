import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const saved = sessionStorage.getItem('soeit_user');
        try {
            return saved ? JSON.parse(saved) : null;
        } catch {
            return null;
        }
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const loadUser = useCallback(async () => {
        const token = sessionStorage.getItem('soeit_token');
        
        // Robust check: skip if no token or token is a placeholder string
        if (!token || token === 'null' || token === 'undefined' || token.length < 10) {
            setUser(null);
            setLoading(false);
            return;
        }
        try {
            const { data } = await authAPI.getProfile();
            setUser(data.user);
        } catch {
            sessionStorage.removeItem('soeit_token');
            sessionStorage.removeItem('soeit_user');
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { loadUser(); }, [loadUser]);

    const login = async (credentials) => {
        setError(null);
        const { data } = await authAPI.login(credentials);
        sessionStorage.setItem('soeit_token', data.token);
        sessionStorage.setItem('soeit_user', JSON.stringify(data.user));
        setUser(data.user);
        return data;
    };

    const register = async (userData) => {
        setError(null);
        const { data } = await authAPI.register(userData);
        return data;
    };

    const verifyOTP = async (otpData) => {
        setError(null);
        const { data } = await authAPI.verifyOTP(otpData);
        // Faculty sign-ups get no token until an admin approves the account.
        if (data.pendingApproval) return data;
        sessionStorage.setItem('soeit_token', data.token);
        sessionStorage.setItem('soeit_user', JSON.stringify(data.user));
        setUser(data.user);
        return data;
    };

    const resendOTP = async (email) => {
        setError(null);
        const { data } = await authAPI.resendOTP({ email });
        return data;
    };

    const logout = async () => {
        // Optimistic Logout: Clear instantly for O(1) perceived latency
        sessionStorage.removeItem('soeit_token');
        sessionStorage.removeItem('soeit_user');
        setUser(null);
        window.location.href = '/';
        
        // Fire & forget: Handle server-side session cleanup in background
        try { await authAPI.logout(); } catch (e) { console.debug('Bg Logout sync failed:', e.message); }
    };

    const updateUser = (updatedUser) => {
        setUser(updatedUser);
        sessionStorage.setItem('soeit_user', JSON.stringify(updatedUser));
    };

    const isAdmin = user?.role === 'admin';
    const isFaculty = user?.role === 'faculty';
    const isStudent = user?.role === 'student';
    const isStaff = isAdmin || isFaculty;

    return (
        <AuthContext.Provider value={{ user, loading, error, login, register, verifyOTP, resendOTP, logout, updateUser, isAdmin, isFaculty, isStudent, isStaff, loadUser }}>
            {children}
        </AuthContext.Provider>
    );
};

// The hook lives next to its provider on purpose; fast refresh still works for AuthProvider.
// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
};

export default AuthContext;
