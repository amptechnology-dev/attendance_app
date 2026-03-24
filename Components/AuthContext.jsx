import React, { createContext, useState, useEffect, useCallback, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { sessionEventEmitter } from "./AppSessionEmitter";

export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [isLoading, setIsLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [user, setUser] = useState(null);

  const refreshInProgress = useRef(false);
  const refreshPromise = useRef(null);

  useEffect(() => {
    const loadSession = async () => {
      const [[, storedAccess], [, storedRefresh], [, storedLoggedIn]] = await AsyncStorage.multiGet([
        "accessToken",
        "refreshToken",
        "isLoggedIn",
      ]);
      setAccessToken(storedAccess);
      setRefreshToken(storedRefresh);
      setIsLoggedIn(storedLoggedIn === "true");
      setIsLoading(false);
      console.log(storedAccess)
    };
    loadSession();
  }, []);

  useEffect(() => {
    const onSessionExpired = () => logout();
    sessionEventEmitter.on("sessionExpired", onSessionExpired);
    return () => sessionEventEmitter.off("sessionExpired", onSessionExpired);
  }, []);

  const login = async (staffId, password) => {
    setIsLoading(true);
    try {
      const response = await axios.post(
        "https://attendance-backend.amptechnology.in/api/auth/staff",
        { staffId, password }
      );

      const data = response.data?.data;
      if (response.status === 200 && data?.accessToken && data?.refreshToken) {
        await AsyncStorage.multiSet([
          ["accessToken", data.accessToken],
          ["refreshToken", data.refreshToken],
          ["isLoggedIn", "true"],
        ]);
        setAccessToken(data.accessToken);
        setRefreshToken(data.refreshToken);
        setIsLoggedIn(true);
        return true;
      }
      return false;
    } catch (error) {
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = useCallback(async () => {
    setIsLoading(true);
    await AsyncStorage.multiRemove(["accessToken", "refreshToken"]);
    await AsyncStorage.setItem("isLoggedIn", "false");
    setAccessToken(null);
    setRefreshToken(null);
    setIsLoggedIn(false);
    setUser(null);
    setIsLoading(false);
  }, []);

  const refreshAccessToken = useCallback(async () => {
    if (!refreshToken) return false;

    if (refreshInProgress.current) {
      return refreshPromise.current;
    }

    refreshInProgress.current = true;
    refreshPromise.current = (async () => {
      try {
        const response = await axios.post(
          "https://attendance-backend.amptechnology.in/api/auth/staff/refresh-token",
          { refreshToken },
          { headers: { "Content-Type": "application/json" } }
        );

        if (response.status === 200 && response.data?.accessToken) {
          const { accessToken: newAccess, refreshToken: newRefresh } = response.data;

          await AsyncStorage.multiSet([
            ["accessToken", newAccess],
            ["refreshToken", newRefresh],
          ]);
          setAccessToken(newAccess);
          setRefreshToken(newRefresh);

          return newAccess;
        }

        throw new Error("Token refresh failed");
      } catch (error) {
        logout();
        return false;
      } finally {
        refreshInProgress.current = false;
      }
    })();

    return refreshPromise.current;
  }, [refreshToken, logout]);

  const fetchWithAuth = useCallback(
    async (url, options = {}) => {
      let token = accessToken;
      const isMultipart = options.multipart === true;
      const clonedOptions = { ...options };
      delete clonedOptions.multipart;

      const setAuthHeader = (headers = {}) => ({
        ...(headers || {}),
        Authorization: `Bearer ${token}`,
      });

      const retryWithNewToken = async (retryFn) => {
        const newToken = await refreshAccessToken();
        if (!newToken) throw new Error("Session expired");

        token = newToken;
        return await retryFn();
      };

      if (isMultipart) {
        try {
          const axiosOptions = {
            method: clonedOptions.method || "POST",
            url,
            data: clonedOptions.body,
            headers: setAuthHeader({
              Accept: "application/json",
              ...(clonedOptions.headers || {}),
            }),
          };
          delete axiosOptions.headers["Content-Type"];

          const response = await axios(axiosOptions);

          return {
            ok: true,
            status: response.status,
            data: response.data,
            json: async () => response.data,
          };
        } catch (err) {
          if (err.response?.status === 401) {
            return await retryWithNewToken(() =>
              axios({
                ...axiosOptions,
                headers: setAuthHeader({
                  Accept: "application/json",
                  ...(clonedOptions.headers || {}),
                }),
              }).then((res) => ({
                ok: true,
                status: res.status,
                data: res.data,
                json: async () => res.data,
              }))
            );
          }

          return {
            ok: false,
            status: err.response?.status || 500,
            data: err.response?.data || {},
            json: async () => err.response?.data || {},
          };
        }
      }

      try {
        const fetchOptions = {
          ...clonedOptions,
          headers: setAuthHeader({
            "Content-Type": "application/json",
            Accept: "application/json",
            ...(clonedOptions.headers || {}),
          }),
        };

        let response = await fetch(url, fetchOptions);

        if (response.status === 401) {
          return await retryWithNewToken(async () => {
            fetchOptions.headers.Authorization = `Bearer ${token}`;
            return await fetch(url, fetchOptions);
          });
        }

        return response;
      } catch (err) {
        throw err;
      }
    },
    [accessToken, refreshAccessToken]
  );

  return (
    <AuthContext.Provider
      value={{
        isLoading,
        isLoggedIn,
        accessToken,
        refreshToken,
        user,
        login,
        logout,
        fetchWithAuth,
        refreshAccessToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
