<script setup>
import { ref, provide } from 'vue'
import BranchesList from './components/BranchesList.vue'
import ToastContainer from './components/ToastContainer.vue'

const toastContainer = ref(null)

// Provide toast methods to all child components
provide('toast', {
  success: (message, duration = 3000) => toastContainer.value?.addToast(message, 'success', duration),
  error: (message, duration = 4000) => toastContainer.value?.addToast(message, 'error', duration),
  warning: (message, duration = 3500) => toastContainer.value?.addToast(message, 'warning', duration),
  info: (message, duration = 3000) => toastContainer.value?.addToast(message, 'info', duration)
})
</script>

<template>
  <BranchesList />
  <ToastContainer ref="toastContainer" />
</template>

