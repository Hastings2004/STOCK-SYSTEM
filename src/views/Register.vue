<script setup>
import { reactive } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "../stores/auth";

const auth = useAuthStore();
const router = useRouter();
const form = reactive({ name: "", email: "", password: "", password_confirmation: "" });

async function submit() {
  try {
    await auth.register({ ...form });
    router.push("/");
  } catch {
    // error shown below via auth.error
  }
}
</script>

<template>
  <div class="auth-page">
    <div class="auth-card">
      <h1>Create Account</h1>
      <p class="auth-subtitle">Register a new account</p>

      <form @submit.prevent="submit" class="flex flex-col gap-1">
        <div class="form-group">
          <label class="form-label" for="name">Name</label>
          <input id="name" v-model="form.name" type="text" class="form-input" placeholder="Your name" />
        </div>
        <div class="form-group">
          <label class="form-label" for="email">Email</label>
          <input id="email" v-model="form.email" type="email" class="form-input" placeholder="you@example.com" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="password">Password</label>
          <input id="password" v-model="form.password" type="password" class="form-input" placeholder="Min 8 characters" required />
        </div>
        <div class="form-group">
          <label class="form-label" for="password_confirmation">Confirm Password</label>
          <input id="password_confirmation" v-model="form.password_confirmation" type="password" class="form-input" placeholder="Confirm your password" required />
        </div>
        <p v-if="auth.error" class="alert alert-error auth-error">{{ auth.error }}</p>
        <button type="submit" class="btn btn-primary btn-lg">Register</button>
      </form>

      <p class="auth-link">
        Already have an account? <RouterLink to="/login">Log in</RouterLink>
      </p>
    </div>
  </div>
</template>