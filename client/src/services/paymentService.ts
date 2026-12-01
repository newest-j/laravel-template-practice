import type Payment from "@/Typescript/Payment";
import { rootApi } from "./api";

export const paymentService = {
  async initializePayment(payload: Payment) {
    const { data } = await rootApi.post("/pay", payload).catch((error) => {
      console.error("Payment initialization error:", error);
      throw new Error(
        error?.response?.data?.message || "Payment initialization failed",
      );
    });
    const link =
      data?.link || data?.data?.link || data?.redirect_url || data?.redirect;
    if (!link) throw new Error("Payment link not received");
    return link;
  },

  async verifyPayment(transactionId: string) {
    try {
      const { data } = await rootApi.get(
        `/callback?transaction_id=${transactionId}`,
      );
      return data;
    } catch (error: any) {
      console.error("Payment verification error:", error);
      throw new Error(
        error?.response?.data?.message || "Payment verification failed",
      );
    }
  },

  async transactionDetails(transactionId: string) {
    try {
      const { data } = await rootApi.get(
        `/transaction?transaction_id=${transactionId}`,
      );
      return data;
    } catch (error: any) {
      console.error("Fetching details failed:", error);
      throw new Error(
        error?.response?.data?.message || "No Payment details data",
      );
    }
  },

  async checkSubscription(transactionId: string) {
    try {
      const { data } = await rootApi.get(
        `/subscription?transaction_id=${transactionId}`,
      );
      return data;
    } catch (error: any) {
      console.error("subscription check failed:", error);
      throw new Error(
        error?.response?.data?.message || "No subscription  data",
      );
    }
  },
};
