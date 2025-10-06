import { defineStore } from 'pinia'
import { getBranches } from '../api.js'

export const useBranchesStore = defineStore('branches', {
    state: () => ({
        branches: [],
        loading: false,
        error: null
    }),

    getters: {
        // Get branches that accept reservations
        reservationBranches: (state) => {
            return state.branches.filter(branch => branch.accepts_reservations === true)
        },

        // Get branches that don't accept reservations
        availableBranches: (state) => {
            return state.branches.filter(branch => branch.accepts_reservations === false)
        },

        // Get branch by ID
        getBranchById: (state) => (id) => {
            return state.branches.find(branch => branch.id === id)
        }
    },

    actions: {
        // Fetch branches from API
        async fetchBranches() {
            this.loading = true
            this.error = null

            try {
                const response = await getBranches()
                this.branches = response.data || []
                return this.branches
            } catch (error) {
                this.error = error.message || 'Failed to fetch branches'
                console.error('Error fetching branches:', error)
                throw error
            } finally {
                this.loading = false
            }
        },

        // Refresh branches (alias for fetchBranches)
        async refresh() {
            return await this.fetchBranches()
        },

        // Update a specific branch in the state
        updateBranch(branchId, updates) {
            const index = this.branches.findIndex(branch => branch.id === branchId)
            if (index !== -1) {
                this.branches[index] = { ...this.branches[index], ...updates }
            }
        },

        // Clear branches
        clearBranches() {
            this.branches = []
            this.error = null
        }
    }
})
