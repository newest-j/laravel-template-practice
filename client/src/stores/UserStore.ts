import { defineStore } from "pinia";
import { ref, reactive, computed } from "vue";
import Swal from "sweetalert2";
import { useToast } from "vue-toastification";
import type UserSignup from "@/Typescript/UserSignup";
import type CurrentUser from "@/Typescript/CurrentUser";
import { authuser } from "@/services/authService";
import { userService } from "@/services/userService";
import { browserTimeZone } from "@/utils/Datetime";

export const useUserAuthStore = defineStore("authstore", () => {
  // ===== State =====
  const isLoading = ref(false);
  const resend = reactive({
    sending: false,
    lastSentAt: null as number | null,
  });
  const timezone = ref(browserTimeZone());

  const currentUser = ref<null | CurrentUser>(null);

  // ===== Getters =====
  const isAuthenticated = computed<boolean>(() => !!currentUser.value);
  const isVerified = computed<boolean>(
    () => !!currentUser.value?.email_verified_at,
  );
  const needsVerification = computed<boolean>(
    () => isAuthenticated.value && !isVerified.value,
  );
  const canResend = computed<boolean>(() => {
    if (!needsVerification.value) return false;
    if (!resend.lastSentAt) return true;
    return Date.now() - resend.lastSentAt > 60000; // 60s throttle
  });
  const activeTimezone = computed<string>(
    () => timezone.value || browserTimeZone(),
  );

  // ===== Actions =====
  const fetchCurrentUser = async () => {
    try {
      const data = await userService.me();
      currentUser.value = data;
      return data;
    } catch {
      currentUser.value = null;
      return null;
    }
  };

  const resendVerification = async () => {
    if (!canResend.value) return false;
    resend.sending = true;
    try {
      await userService.resendVerification();
      resend.lastSentAt = Date.now();
    } finally {
      resend.sending = false;
    }
  };

  const setTimezone = (tz: string) => {
    timezone.value = tz;
  };

  const createUser = async (userData: UserSignup) => {
    const toast = useToast();
    isLoading.value = true;
    try {
      const postResponse = await authuser.signup(userData);
      if (postResponse) {
        currentUser.value = postResponse;
        toast.success("Account created successfully!");

        return postResponse;
      }
    } catch (err: any) {
      console.error("Error creating user:", err);
      toast.error("Failed to create user. " + (err.message || ""));
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const loginUser = async (userData: UserSignup) => {
    const toast = useToast();
    isLoading.value = true;
    try {
      const postResponse = await authuser.login(userData);
      if (postResponse) {
        currentUser.value = postResponse;
        toast.success("Login successful!");
        return postResponse;
      }
    } catch (err: any) {
      console.error("Error logging in:", err);
      toast.error("Login failed" + " " + (err.message || ""));
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const logout = async (router: any) => {
    const toast = useToast();

    const result = await Swal.fire({
      title: "Are you sure?",
      text: "You’ll be logged out of your account.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, log me out",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return false;

    isLoading.value = true;
    try {
      const response = await authuser.logout();
      if (response) {
        toast.success("You have been logged out successfully!");
        currentUser.value = null;
        if (router) router.replace("/login");
        return response;
      }
    } catch (err: any) {
      console.error("logout failed", err);
      // logout does not need to be block even it there is an error it must still work

      // await Swal.fire({
      //   icon: "error",
      //   title: "Logout failed",
      //   text: "Please try again later.",
      //   confirmButtonText: "OK",
      // });
      return false;
    } finally {
      currentUser.value = null;
      toast.success("You have been logged out successfully!");
      if (router) router.replace("/login");
      isLoading.value = false;
    }
  };

  const requestPasswordReset = async (emailParam: string) => {
    const toast = useToast();
    isLoading.value = true;
    try {
      await authuser.forgotPassword({ email: emailParam });
      toast.success("Password reset link sent to email.");
      return true;
    } catch (err: any) {
      toast.error("Unable to send reset link. " + (err.message || ""));
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const performPasswordReset = async (payload: {
    token: string;
    email: string;
    password: string;
    password_confirmation: string;
  }) => {
    const toast = useToast();
    isLoading.value = true;
    try {
      await authuser.resetPassword(payload);
      toast.success("Password has been reset. You can log in now.");
      return true;
    } catch (err: any) {
      toast.error("Reset failed. " + (err.message || ""));
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const changePassword = async (payload: {
    current_password: string;
    password: string;
    password_confirmation: string;
  }) => {
    const toast = useToast();
    isLoading.value = true;
    try {
      await authuser.updatePassword(payload);
      toast.success("Password updated successfully.");
      return true;
    } catch (err: any) {
      toast.error(err?.message || "Unable to update password");
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const changeProfileInformation = async (payload: UserSignup) => {
    const toast = useToast();
    isLoading.value = true;
    try {
      await userService.updateProfileInfor(payload);
      toast.success("Profile updated successfully.");
      return true;
    } catch (err: any) {
      toast.error(err?.message || "Unable to update profile");
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  // ===== Return all state, getters, actions =====
  return {
    // state
    isLoading,
    resend,
    timezone,
    currentUser,

    // getters
    isAuthenticated,
    isVerified,
    needsVerification,
    canResend,
    activeTimezone,

    // actions
    fetchCurrentUser,
    resendVerification,
    setTimezone,
    createUser,
    loginUser,
    logout,
    requestPasswordReset,
    performPasswordReset,
    changePassword,
    changeProfileInformation,
  };
});
