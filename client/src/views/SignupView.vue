<template>
  <div class="signup-container">
    <div class="form-card">
      <h2>Create an Account</h2>
      <form @submit.prevent="onSubmit">
        <div class="form-group">
          <label for="name">Full Name</label>
          <input
            id="name"
            type="text"
            placeholder="John Doe"
            v-model="name"
            autocomplete="name"
            @blur="validateName(name)"
          />
          <small v-if="error.name" class="err">{{
            error.name
          }}</small>
        </div>

        <div class="form-group">
          <label for="email">Email Address</label>
          <input
            id="email"
            type="email"
            placeholder="you@example.com"
            v-model.trim="email"
            autocomplete="email"
            @blur="validateEmail(email)"
          />
          <small v-if="error.email" class="err">{{
            error.email
          }}</small>
        </div>

        <div class="form-group">
          <label for="password">Password</label>
          <input
            id="password"
            type="password"
            placeholder="Test1234#"
            v-model="password"
            autocomplete="new-password"
            @blur="validatePassword(password)"
          />
          <small v-if="error.password" class="err">{{
            error.password
          }}</small>
        </div>

        <div class="form-group">
          <label for="confirmPassword">Confirm Password</label>
          <input
            id="confirmPassword"
            name="password_confirmation"
            type="password"
            placeholder="••••••••"
            v-model="confirmPassword"
            autocomplete="new-password"
            @blur="validateConfirmPassword(password, confirmPassword)"
          />
          <small v-if="error.confirmPassword" class="err">{{
            error.confirmPassword
          }}</small>
        </div>

        <button type="submit" class="signup-btn" :disabled="userAuth.isLoading">
          <span v-if="!userAuth.isLoading">Sign Up</span>
          <span v-else>Processing...</span>
        </button>

        <p class="login-link">
          Already have an account?
          <router-link :to="{ name: 'login' }">Log in</router-link>
        </p>

        <button type="button" class="google-btn" @click="continueWithGoogle">
          Signup with Google
        </button>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useToast } from "vue-toastification";
import { useValidation } from "@/composables/useValidation";
import { ref } from "vue";
import { useUserAuthStore } from "../stores/UserStore";
import { useRouter } from "vue-router";

const userAuth = useUserAuthStore();
const name = ref("");
const email = ref("");
const password = ref("");
const confirmPassword = ref("");
const { error, clearErrors, validateName, validateEmail, validatePassword, validateConfirmPassword } = useValidation();
const toast = useToast();
const router = useRouter();

const onSubmit = async () => {
  validateName(name.value);
  validateEmail(email.value);
  validatePassword(password.value);
  validateConfirmPassword(password.value, confirmPassword.value);
  if (error.name || error.email || error.password || error.confirmPassword) {
    toast.error("Please fix the validation errors");
    return;
  }

  const user = await userAuth.createUser({
    name: name.value,
    email: email.value,
    password: password.value,
    password_confirmation: confirmPassword.value,
  });
  if (user) {
    name.value = "";
    email.value = "";
    password.value = "";
    confirmPassword.value = "";
    clearErrors();
    await router.replace("/dashboard");
  }
};

const continueWithGoogle = () => {
  // this window.location gets the read only object property of the currecnt location and the href route to the url provide
  // so basically this get the current url and replace it with the provided url routing it there
  window.location.href = "http://localhost:8000/auth/redirect/signup";
};
</script>

<style scoped>
.signup-container {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  background: #f5f7fa;
  padding: 1rem;
}

.form-card {
  background: #fff;
  padding: 2rem;
  border-radius: 12px;
  max-width: 400px;
  width: 100%;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.08);
}

h2 {
  text-align: center;
  margin-bottom: 1.5rem;
  color: #333;
}

.form-group {
  margin-bottom: 1rem;
}

label {
  display: block;
  margin-bottom: 0.4rem;
  font-weight: 600;
  color: #444;
}

input {
  width: 100%;
  padding: 0.7rem;
  border: 1px solid #ccc;
  border-radius: 8px;
  outline: none;
  transition: border 0.3s;
}

input:focus {
  border-color: #4f46e5;
}

.signup-btn {
  width: 100%;
  padding: 0.8rem;
  background: #4f46e5;
  color: #fff;
  font-weight: 600;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.3s;
}
.google-btn {
  cursor: pointer;
}

.signup-btn:hover {
  background: #4338ca;
}

.login-link {
  text-align: center;
  margin-top: 1rem;
  font-size: 0.9rem;
  color: #555;
}

.login-link a {
  color: #4f46e5;
  text-decoration: none;
}

.login-link a:hover {
  text-decoration: underline;
}

.err {
  color: #d93025;
  font-size: 0.75rem;
  display: block;
  margin-top: 0.25rem;
}
button[disabled] {
  opacity: 0.7;
  cursor: not-allowed;
}
</style>
