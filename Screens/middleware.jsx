import AsyncStorage from "@react-native-async-storage/async-storage";
import axios from "axios";
import { sessionEventEmitter } from "../Components/AppSessionEmitter";

let isRefreshing = false;
let refreshSubscribers = [];

function onAccessTokenFetched(newToken) {
  refreshSubscribers.forEach((cb) => cb(newToken));
  refreshSubscribers = [];
}

function addRefreshSubscriber(callback) {
  refreshSubscribers.push(callback);
}

export async function refreshAccessToken(refreshToken) {
  try {
    const response = await axios.post(
      "https://attendance-backend.amptechnology.in/api/auth/staff/refresh-token",
      { refreshToken },
      {
        headers: { "Content-Type": "application/json" },
      }
    );

    if (response.status === 200) {
      const { accessToken, refreshToken: newRefresh } = response.data;

      await AsyncStorage.setItem("accessToken", accessToken);
      await AsyncStorage.setItem("refreshToken", newRefresh);
      await AsyncStorage.setItem("isLoggedIn", "true");

      onAccessTokenFetched(accessToken);
      return accessToken;
    } else {
      throw new Error("Failed to refresh token");
    }
  } catch (error) {
    await AsyncStorage.multiRemove(["accessToken", "refreshToken"]);
    await AsyncStorage.setItem("isLoggedIn", "false");

    sessionEventEmitter.emit("sessionExpired");
    throw error;
  }
}

export async function fetchWithAuth(url, options = {}) {
  let accessToken = await AsyncStorage.getItem("accessToken");
  const refreshToken = await AsyncStorage.getItem("refreshToken");

  options.headers = {
    ...options.headers,
    Authorization: `Bearer ${accessToken}`,
    "Content-Type": "application/json",
  };

  let response = await fetch(url, options);

  if (response.status === 401 && refreshToken) {
    if (!isRefreshing) {
      isRefreshing = true;

      try {
        accessToken = await refreshAccessToken(refreshToken);
      } catch (e) {
        return response;
      } finally {
        isRefreshing = false;
      }
    }

    return new Promise((resolve) => {
      addRefreshSubscriber(async (newToken) => {
        options.headers.Authorization = `Bearer ${newToken}`;
        const retryResponse = await fetch(url, options);
        resolve(retryResponse);
      });
    });
  }

  return response;
}
