import { inject } from 'vue'

/**
 * Composable for handling user notifications
 * Provides consistent notification handling across the application
 */
export function useNotification() {
    const toast = inject('toast')

    const showSuccess = (message) => {
        if (toast) {
            toast.success(message)
        } else {
            alert(message)
        }
    }

    const showError = (message) => {
        if (toast) {
            toast.error(message)
        } else {
            alert(`Error: ${message}`)
        }
    }

    const showWarning = (message) => {
        if (toast) {
            toast.warning(message)
        } else {
            alert(message)
        }
    }

    const showInfo = (message) => {
        if (toast) {
            toast.info(message)
        } else {
            alert(message)
        }
    }

    const showConfirm = (message) => {
        return confirm(message)
    }

    return {
        showSuccess,
        showError,
        showWarning,
        showInfo,
        showConfirm
    }
}

