import { ref } from 'vue'
import { useBranchesStore } from '../store/index.js'
import { enableReservations, disableReservations, updateBranchSettings, updateTable } from '../api.js'
import { useNotification } from './useNotification.js'

/**
 * Composable for branch-related actions
 * Encapsulates common branch operations with proper error handling
 */
export function useBranchActions() {
    const store = useBranchesStore()
    const { showSuccess, showError, showConfirm, showWarning } = useNotification()
    const loading = ref(false)

    /**
     * Enable reservations for multiple branches
     */
    const enableBranchReservations = async (branchIds) => {
        if (!branchIds || branchIds.length === 0) {
            showError('No branches selected')
            return false
        }

        loading.value = true
        try {
            const promises = branchIds.map(id => enableReservations(id))
            await Promise.all(promises)

            await store.refresh()
            showSuccess(`Successfully enabled reservations for ${branchIds.length} branch(es)!`)
            return true
        } catch (error) {
            console.error('Failed to enable reservations:', error)
            showError('Failed to enable reservations. Please try again.')
            return false
        } finally {
            loading.value = false
        }
    }

    /**
     * Disable reservations for multiple branches
     */
    const disableBranchReservations = async (branchIds) => {
        if (!branchIds || branchIds.length === 0) {
            return false
        }

        if (!showConfirm('Are you sure you want to disable reservations for all selected branches?')) {
            return false
        }

        loading.value = true
        try {
            const promises = branchIds.map(id => disableReservations(id))
            await Promise.all(promises)

            await store.refresh()
            showSuccess('Reservations disabled successfully!')
            return true
        } catch (error) {
            console.error('Failed to disable reservations:', error)
            showError('Failed to disable reservations. Please try again.')
            return false
        } finally {
            loading.value = false
        }
    }

    /**
     * Update branch settings and tables
     */
    const updateBranch = async (branchId, settings, selectedTables = [], allTables = []) => {
        loading.value = true
        try {
            // Update branch settings (duration and times)
            await updateBranchSettings(branchId, settings)

            // Update only tables that have changed their accepts_reservations status
            if (allTables.length > 0) {
                const tablesToUpdate = allTables.filter(table => {
                    const shouldAcceptReservations = selectedTables.includes(table.id)
                    const currentlyAccepts = table.accepts_reservations === true
                    return shouldAcceptReservations !== currentlyAccepts
                })

                if (tablesToUpdate.length > 0) {
                    const tablePromises = tablesToUpdate.map(table =>
                        updateTable(table.id, selectedTables.includes(table.id))
                    )
                    await Promise.all(tablePromises)
                }
            }

            await store.refresh()
            showSuccess('Branch settings updated successfully!')
            return true
        } catch (error) {
            console.error('Failed to update settings:', error)
            showError('Failed to update settings. Please try again.')
            return false
        } finally {
            loading.value = false
        }
    }

    return {
        loading,
        enableBranchReservations,
        disableBranchReservations,
        updateBranch
    }
}

