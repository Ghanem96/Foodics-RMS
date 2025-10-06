<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBranchesStore } from '../store/index.js'
import { useBranchActions } from '../composables/useBranchActions.js'

const emit = defineEmits(['close'])

const store = useBranchesStore()
const { loading: actionLoading, enableBranchReservations } = useBranchActions()

const selectedBranches = ref([])

// Get available branches from store
const availableBranches = computed(() => store.availableBranches)
const loading = computed(() => store.loading)

// Check if a branch is selected
const isSelected = (branchId) => {
  return selectedBranches.value.includes(branchId)
}

// Toggle branch selection
const toggleBranch = (branchId) => {
  const index = selectedBranches.value.indexOf(branchId)
  if (index > -1) {
    selectedBranches.value.splice(index, 1)
  } else {
    selectedBranches.value.push(branchId)
  }
}

// Select/deselect all branches
const toggleAll = () => {
  if (selectedBranches.value.length === availableBranches.value.length) {
    selectedBranches.value = []
  } else {
    selectedBranches.value = availableBranches.value.map(branch => branch.id)
  }
}

// Check if all branches are selected
const allSelected = computed(() => {
  return availableBranches.value.length > 0 && 
         selectedBranches.value.length === availableBranches.value.length
})

// Save selected branches (enable reservations)
const saveBranches = async () => {
  const success = await enableBranchReservations(selectedBranches.value)
  if (success) {
    emit('close')
  }
}

// Close modal
const closeModal = () => {
  emit('close')
}

onMounted(() => {
  if (store.branches.length === 0) {
    store.fetchBranches()
  }
})
</script>

<template>
  <!-- Modal Overlay -->
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
    <div class="bg-white rounded-2xl shadow-2xl max-w-3xl w-full max-h-[80vh] flex flex-col" @click.stop>
      <!-- Modal Header -->
      <div class="bg-gradient-to-r from-primary-700 to-primary-900 text-white px-8 py-6 rounded-t-2xl">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-2xl font-bold flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
              </svg>
              Add Branches
            </h2>
            <p class="text-primary-100 text-sm mt-1">Enable reservations for branches</p>
          </div>
          <button
            @click="closeModal"
            class="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition"
          >
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <!-- Modal Body -->
      <div class="flex-1 overflow-y-auto p-8">
        <!-- Loading State -->
        <div v-if="loading" class="text-center py-12">
          <div class="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-900"></div>
          <p class="mt-4 text-gray-600">Loading branches...</p>
        </div>

        <!-- Empty State -->
        <div v-else-if="availableBranches.length === 0" class="text-center py-12">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-24 w-24 mx-auto text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 class="mt-4 text-lg font-medium text-gray-900">All branches already have reservations enabled</h3>
          <p class="mt-2 text-gray-500">There are no branches available to add.</p>
        </div>

        <!-- Branches List -->
        <div v-else>
          <!-- Select All -->
          <div class="mb-4 pb-4 border-b border-gray-200">
            <label class="flex items-center cursor-pointer hover:bg-gray-50 p-3 rounded-lg transition">
              <input
                type="checkbox"
                :checked="allSelected"
                @change="toggleAll"
                class="w-5 h-5 text-primary-900 border-gray-300 rounded focus:ring-2 focus:ring-primary-900 cursor-pointer"
              />
              <span class="ml-3 text-sm font-semibold text-gray-900">
                Select All ({{ availableBranches.length }} branches)
              </span>
            </label>
          </div>

          <!-- Branch Checkboxes -->
          <div class="space-y-2">
            <label
              v-for="branch in availableBranches"
              :key="branch.id"
              class="flex items-start cursor-pointer hover:bg-primary-50 p-4 rounded-lg border border-gray-200 transition"
              :class="{ 'bg-primary-50 border-primary-300': isSelected(branch.id) }"
            >
              <input
                type="checkbox"
                :checked="isSelected(branch.id)"
                @change="toggleBranch(branch.id)"
                class="w-5 h-5 text-primary-900 border-gray-300 rounded focus:ring-2 focus:ring-primary-900 cursor-pointer mt-0.5"
              />
              <div class="ml-3 flex-1">
                <div class="flex items-center justify-between">
                  <span class="font-medium text-gray-900">{{ branch.name }}</span>
                  <span v-if="branch.reference" class="text-sm text-gray-500 ml-2">
                    {{ branch.reference }}
                  </span>
                </div>
                <div class="mt-1 text-sm text-gray-600">
                  <span v-if="branch.address" class="flex items-center mt-1">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {{ branch.address }}
                  </span>
                </div>
              </div>
            </label>
          </div>

          <!-- Selection Summary -->
          <div v-if="selectedBranches.length > 0" class="mt-6 p-4 bg-primary-50 border border-primary-200 rounded-lg">
            <p class="text-sm text-primary-900">
              <span class="font-semibold">{{ selectedBranches.length }}</span> 
              {{ selectedBranches.length === 1 ? 'branch' : 'branches' }} selected
            </p>
          </div>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="bg-gray-50 px-8 py-4 rounded-b-2xl border-t border-gray-200 flex justify-end space-x-3">
        <button
          @click="closeModal"
          :disabled="actionLoading"
          class="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          @click="saveBranches"
          :disabled="actionLoading || selectedBranches.length === 0 || availableBranches.length === 0"
          class="px-6 py-2.5 bg-gradient-to-r from-primary-700 to-primary-900 text-white font-semibold rounded-lg hover:from-primary-800 hover:to-primary-950 transition shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
        >
          {{ actionLoading ? 'Saving...' : 'Enable Reservations' }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Custom scrollbar */
.overflow-y-auto::-webkit-scrollbar {
  width: 8px;
}

.overflow-y-auto::-webkit-scrollbar-track {
  background: #f1f1f1;
}

.overflow-y-auto::-webkit-scrollbar-thumb {
  background: #440099;
  border-radius: 4px;
}

.overflow-y-auto::-webkit-scrollbar-thumb:hover {
  background: #2d0066;
}
</style>
