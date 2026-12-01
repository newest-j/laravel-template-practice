import { defineStore } from "pinia";
import { ref, computed } from "vue";
import { paymentService } from "@/services/paymentService";
import type Payment from "@/Typescript/Payment";

export const usePaymentStore = defineStore("payment", () => {
  // State
  const isLoading = ref(false);
  const error = ref<string | null>(null);
  const paymentData = ref<any>(null);
  const subscriptionData = ref<any>(null);
  const transactionStatus = ref<string | null>(null);
  const flowType = ref<"redirect" | null>(null);

  // Computed
  const hasSubscription = computed<boolean>(
    () => !!subscriptionData.value?.active
  );

  // Actions
  const clearError = () => {
    error.value = null;
  };

  const resetPayment = () => {
    paymentData.value = null;
    subscriptionData.value = null;
    transactionStatus.value = null;
    error.value = null;
    flowType.value = null;
  };

  const initializePayment = async (payload: Payment) => {
    isLoading.value = true;

    try {
      const link = await paymentService.initializePayment(payload);
      flowType.value = "redirect";
      window.location.href = link;
      return true;
    } catch (err: any) {
      error.value = err.message || "Payment initialization failed";
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  const verifyPayment = async (transactionId: string) => {
    isLoading.value = true;
    clearError();

    try {
      const response = await paymentService.verifyPayment(transactionId);
      // const status = response?.status;
      // transactionStatus.value =
      //   status === "successful" ? "success" : status || null;
      paymentData.value = response || null;
      return response;
    } catch (err: any) {
      error.value = err.message || "Payment verification failed";
      transactionStatus.value = "failed";
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const getTrasactionDetails = async (transactionId: string) => {
    isLoading.value = true;
    clearError();
    try {
      const response = await paymentService.transactionDetails(transactionId);
      // const status = response?.status;
      // transactionStatus.value =
      //   status === "successful" ? "success" : status || null;
      paymentData.value = response;
      return response;
    } catch (err: any) {
      error.value = err.message || "Payment details not found";
      transactionStatus.value = "failed";
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  const checkSubscription = async (transactionId: string) => {
    isLoading.value = true;
    clearError();
    try {
      const response = await paymentService.checkSubscription(transactionId);
      subscriptionData.value = response;
    } catch (err: any) {
      error.value = err.message || "Payment subscription not found";
      return null;
    } finally {
      isLoading.value = false;
    }
  };

  return {
    // State
    isLoading,
    error,
    paymentData,
    transactionStatus,
    flowType,
    subscriptionData,

    // Computed
    hasSubscription,
    // Actions
    clearError,
    resetPayment,
    initializePayment,
    verifyPayment,
    getTrasactionDetails,
    checkSubscription,
  };
});
