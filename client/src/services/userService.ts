import { api, initializeCsrf, rootApi } from "./api";

export const userService = {
  async me() {
    const { data } = await api.get("/user");
    return data;
  },

  async resendVerification() {
    return rootApi.post("/email/verification-notification");
  },

  async updateProfileInfor(payload: any) {
    // payload ={email, name}
    await initializeCsrf();
    const { data } = await rootApi.put("user/profile-information", payload);
    return data;
  },
};
