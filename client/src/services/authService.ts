import type UserSignup from "@/Typescript/UserSignup";
import { initializeCsrf, rootApi } from "./api";

export const authuser = {
  async signup(userData: UserSignup) {
    try {
      await initializeCsrf();

      const { data } = await rootApi.post("/register", userData);
      return data.user;
    } catch (error: any) {
      throw new Error(error?.response?.data?.message || "Signup failed");
    }
  },

  async login(userData: UserSignup) {
    try {
      await initializeCsrf();

      const { data } = await rootApi.post("/login", userData);
      return data.user;
    } catch (error: any) {
      throw new Error(
        error?.response?.data?.message || error?.message || "Login failed",
      );
    }
  },

  async logout() {
    try {
      const { data } = await rootApi.post("/logout");
      return data?.message || "Logged out successfully";
    } catch (error: any) {
      throw new Error(
        error?.response?.data?.message || error?.message || "Logout failed",
      );
    }
  },

  async forgotPassword(email: any) {
    await initializeCsrf();
    const { data } = await rootApi.post("/forgot-password", email);
    return data;
  },

  async resetPassword(payload: any) {
    await initializeCsrf();
    const { data } = await rootApi.post("/reset-password", payload);
    return data;
  },

  async updatePassword(payload: any) {
    await initializeCsrf();
    const { data } = await rootApi.put("/user/password", payload);
    return data;
  },
};
