<script setup>
import { reactive } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const auth = useAuthStore();
const router = useRouter();
const form = reactive({ email: "", password: "" });

async function submit() {
  try {
    await auth.login(form.email, form.password);
    router.push("/");
  } catch {
    // error message already set on auth.error, shown below
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1>Stock System</h1>
      <p class="auth-subtitle">Sign in to your account</p>

      <form @submit.prevent="submit" class="flex flex-col gap-1">
        <div class="form-group">
          <label class="form-label" for="email">Email</label>
          <input id="email" v-model="form.email" type="email" class="form-input" placeholder="you@example.com" required autofocus />
        </div>
        <div class="form-group">
          <label class="form-label" for="password">Password</label>
          <input id="password" v-model="form.password" type="password" class="form-input" placeholder="Enter your password" required />
        </div>
        <p v-if="auth.error" class="alert alert-error auth-error">{{ auth.error }}</p>
        <button type="submit" class="btn btn-primary btn-lg">Log In</button>
      </form>

      <p class="auth-link">
        Need an account? <RouterLink to="/register">Register</RouterLink>
      </p>
    </div>
  </div>
</template>