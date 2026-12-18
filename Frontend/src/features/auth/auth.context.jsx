import { createContext, useState, useEffect } from "react";
import { authApi } from "../../services/api";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => { 
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const refreshUser = async () => {
        try {
            const data = await authApi.getMe();
            const fetched = data?.user || data?.data;
            if (fetched) {
                setUser(fetched);
                return fetched;
            }
            return null;
        } catch (err) {
            console.error("refreshUser error:", err);
            return null;
        }
    };

    useEffect(() => {
        let isMounted = true;
        const fetchInitialUser = async () => {
            try {
                const data = await authApi.getMe();
                if (isMounted) {
                    const fetched = data?.user || data?.data;
                    setUser(fetched || null);
                }
            } catch (err) {
                if (isMounted) {
                    setUser(null);
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchInitialUser();

        return () => {
            isMounted = false;
        };
    }, []);

    return (
        <AuthContext.Provider value={{ user, setUser, loading, setLoading, refreshUser }}>
            {children}
        </AuthContext.Provider>
    );
};
