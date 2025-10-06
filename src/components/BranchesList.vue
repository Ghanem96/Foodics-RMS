<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBranchesStore } from '../store/index.js'
import { useBranchActions } from '../composables/useBranchActions.js'
import AddBranchesModal from './AddBranchesModal.vue'
import BranchSettingsModal from './BranchSettingsModal.vue'

const store = useBranchesStore()
const { loading: actionLoading, disableBranchReservations } = useBranchActions()

const showAddModal = ref(false)
const showSettingsModal = ref(false)
const selectedBranch = ref(null)

// Get filtered branches from store
const filteredBranches = computed(() => store.reservationBranches)
const loading = computed(() => store.loading)

// Count tables that accept reservations
const countReservationTables = (branch) => {
  // Tables are nested under sections
  if (!branch.sections || !Array.isArray(branch.sections)) return 0
  
  let count = 0
  branch.sections.forEach(section => {
    if (section.tables && Array.isArray(section.tables)) {
      count += section.tables.filter(table => table.accepts_reservations === true).length
    }
  })
  
  return count
}

// Open settings modal for a branch
const openSettingsModal = (branch) => {
  selectedBranch.value = branch
  showSettingsModal.value = true
}

// Open add branches modal
const openAddModal = () => {
  showAddModal.value = true
}

// Disable reservations for all branches
const disableAllReservations = async () => {
  const branchIds = filteredBranches.value.map(branch => branch.id)
  await disableBranchReservations(branchIds)
}

// Handle modal close and refresh
const handleModalClose = () => {
  showAddModal.value = false
  showSettingsModal.value = false
  selectedBranch.value = null
}

onMounted(() => {
  store.fetchBranches()
})
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-primary-50 via-purple-50 to-primary-100 p-8">
    <div class="max-w-7xl mx-auto">
      <!-- Header -->
      <div class="bg-white rounded-2xl shadow-xl p-8 mb-6">
        <div class="flex items-center justify-between">
          <div>
            <div class="flex items-center space-x-4 mb-2">
              <img 
                src="https://www.foodics.com/wp-content/uploads/2021/12/foodics-logo.svg" 
                alt="Foodics Logo" 
                class="h-10"
              />
              <div class="h-8 w-px bg-gray-300"></div>
              <h1 class="text-3xl font-bold text-gray-900">
                Branches Management
              </h1>
            </div>
            <p class="text-gray-600 mt-1">Manage restaurant branches and reservation settings</p>
          </div>
          
          <div class="flex space-x-3">
            <button
              @click="openAddModal"
              class="bg-gradient-to-r from-primary-700 to-primary-900 text-white font-semibold py-3 px-6 rounded-lg hover:from-primary-800 hover:to-primary-950 transition duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Add Branches
            </button>
            
            <button
              @click="disableAllReservations"
              :disabled="actionLoading || filteredBranches.length === 0"
              class="bg-red-500 text-white font-semibold py-3 px-6 rounded-lg hover:bg-red-600 transition duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
              </svg>
              {{ actionLoading ? 'Disabling...' : 'Disable Reservations' }}
            </button>
          </div>
        </div>
      </div>

      <!-- Table -->
      <div class="bg-white rounded-2xl shadow-xl overflow-hidden">
        <!-- Loading State -->
        <div v-if="loading" class="p-12 text-center">
          <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-900"></div>
          <p class="mt-4 text-gray-600">Loading branches...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="filteredBranches.length === 0" class="p-12 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-24 w-24 mx-auto text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
          </svg>
          <h3 class="mt-4 text-lg font-medium text-gray-900">No branches with reservations enabled</h3>
          <p class="mt-2 text-gray-500">Add branches to get started</p>
        </div>

        <!-- Branches Table -->
        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-gradient-to-r from-primary-700 to-primary-900 text-white">
              <tr>
                <th class="px-6 py-4 text-left text-sm font-semibold">Branch Name</th>
                <th class="px-6 py-4 text-left text-sm font-semibold">Reference</th>
                <th class="px-6 py-4 text-left text-sm font-semibold">Tables with Reservations</th>
                <th class="px-6 py-4 text-left text-sm font-semibold">Reservation Duration</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-gray-200">
              <tr
                v-for="branch in filteredBranches"
                :key="branch.id"
                @click="openSettingsModal(branch)"
                class="hover:bg-primary-50 cursor-pointer transition-colors duration-150"
              >
                <td class="px-6 py-4">
                  <div class="flex items-center">
                    <div class="bg-primary-100 text-primary-900 rounded-full p-2 mr-3">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                      </svg>
                    </div>
                    <span class="font-medium text-gray-900">{{ branch.name }}</span>
                  </div>
                </td>
                <td class="px-6 py-4">
                  <span class="text-gray-700">{{ branch.reference || 'N/A' }}</span>
                </td>
                <td class="px-6 py-4">
                  <span class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 10h18M3 14h18m-9-4v8m-7 0h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    {{ countReservationTables(branch) }} tables
                  </span>
                </td>
                <td class="px-6 py-4">
                  <span class="text-gray-700">{{ branch.reservation_duration || 'Not set' }}</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <!-- Add Branches Modal -->
    <AddBranchesModal 
      v-if="showAddModal"
      @close="handleModalClose"
    />

    <!-- Branch Settings Modal -->
    <BranchSettingsModal
      v-if="showSettingsModal"
      :branch="selectedBranch"
      @close="handleModalClose"
    />
  </div>
</template>

<style scoped>
/* Custom scrollbar for table */
.overflow-x-auto::-webkit-scrollbar {
  height: 8px;
}

.overflow-x-auto::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.overflow-x-auto::-webkit-scrollbar-thumb {
  background: #440099;
  border-radius: 4px;
}

.overflow-x-auto::-webkit-scrollbar-thumb:hover {
  background: #2d0066;
}
</style>
