import { useContext } from "react";
import { AuthContext } from "../auth.context";
import { authApi } from "../../../services/api";

export const useAuth = () => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }

    const { user, setUser, loading, setLoading, refreshUser } = context;

    const handleLogin = async ({ email, password }) => {
        setLoading(true);
        try {
            const data = await authApi.login({ email, password });
            if (data && data.user) {
                setUser(data.user);
                return { success: true };
            }
            return {
                success: false,
                message: data?.message || "Login failed. Please check your credentials."
            };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || err.message || "Login failed. Please check your credentials."
            };
        } finally {
            setLoading(false);
        }
    };

    const handleRegister = async ({ username, email, password, fullName, collegeName, targetJobRole }) => {
        setLoading(true);
        try {
            const data = await authApi.register({ username, email, password, fullName, collegeName, targetJobRole });
            if (data && data.user) {
                setUser(data.user);
                return { success: true };
            }
            return {
                success: false,
                message: data?.message || "Registration failed."
            };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || err.message || "Registration failed."
            };
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        setLoading(true);
        try {
            await authApi.logout();
        } catch (err) {
            console.error("Logout error:", err);
        } finally {
            setUser(null);
            setLoading(false);
        }
    };

    const handleUpdateProfile = async (profileData) => {
        try {
            const data = await authApi.updateProfile(profileData);
            if (data && data.user) {
                setUser(data.user);
                return { success: true, user: data.user };
            }
            return { success: false, message: data?.message || "Failed to update profile." };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || err.message || "Failed to update profile."
            };
        }
    };

    return {
        user,
        loading,
        handleRegister,
        handleLogin,
        handleLogout,
        handleUpdateProfile,
        refreshUser
    };
};
