<script setup>
import { ref, computed, onMounted } from 'vue'
import { useBranchActions } from '../composables/useBranchActions.js'
import { useNotification } from '../composables/useNotification.js'

const props = defineProps({
  branch: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['close'])

const { loading: saving, updateBranch } = useBranchActions()
const { showError } = useNotification()
const reservationDuration = ref(props.branch.reservation_duration || 60)
const selectedTables = ref([])

// Days of the week (Saturday to Friday)
const daysOfWeek = ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday']

// Initialize time slots for each day
const timeSlots = ref({
  Saturday: [],
  Sunday: [],
  Monday: [],
  Tuesday: [],
  Wednesday: [],
  Thursday: [],
  Friday: []
})

// Get tables list with section and table name (from nested sections.tables)
const tablesList = computed(() => {
  if (!props.branch.sections || !Array.isArray(props.branch.sections)) return []
  
  const tables = []
  props.branch.sections.forEach(section => {
    if (section.tables && Array.isArray(section.tables)) {
      section.tables.forEach(table => {
        tables.push({
          id: table.id,
          label: `${section.name || 'No Section'} - ${table.name || 'Unnamed Table'}`
        })
      })
    }
  })
  
  return tables
})

// Check if table is selected
const isTableSelected = (tableId) => {
  return selectedTables.value.includes(tableId)
}

// Toggle table selection
const toggleTable = (tableId) => {
  const index = selectedTables.value.indexOf(tableId)
  if (index > -1) {
    selectedTables.value.splice(index, 1)
  } else {
    selectedTables.value.push(tableId)
  }
}

// Add new time slot to a day
const addSlot = (day) => {
  if (timeSlots.value[day].length < 3) {
    timeSlots.value[day].push({ start: '', end: '' })
  }
}

// Remove time slot from a day
const removeSlot = (day, index) => {
  timeSlots.value[day].splice(index, 1)
}

// Apply Saturday slots to all other days
const applySaturdayToAll = () => {
  if (!confirm('This will overwrite time slots for all other days with Saturday\'s slots. Continue?')) {
    return
  }
  
  const saturdaySlots = JSON.parse(JSON.stringify(timeSlots.value.Saturday))
  daysOfWeek.forEach(day => {
    if (day !== 'Saturday') {
      timeSlots.value[day] = JSON.parse(JSON.stringify(saturdaySlots))
    }
  })
}

// Validate time slot
const isValidSlot = (slot) => {
  return slot.start && slot.end && slot.start < slot.end
}

// Save settings
const saveSettings = async () => {
  // Validate
  if (!reservationDuration.value || reservationDuration.value <= 0) {
    showError('Please enter a valid reservation duration.')
    return
  }

  // Build reservation_times object
  const reservationTimes = {}
  let hasInvalidSlots = false
  
  daysOfWeek.forEach(day => {
    const daySlots = timeSlots.value[day].filter(slot => slot.start && slot.end)
    
    // Validate slots
    for (const slot of daySlots) {
      if (slot.start >= slot.end) {
        hasInvalidSlots = true
      }
    }
    
    if (daySlots.length > 0) {
      reservationTimes[day.toLowerCase()] = daySlots.map(slot => [slot.start, slot.end])
    }
  })

  if (hasInvalidSlots) {
    showError('Some time slots have invalid times. End time must be after start time.')
    return
  }

  const settings = {
    reservation_duration: reservationDuration.value,
    reservation_times: reservationTimes
  }

  // Get all tables from all sections
  const allTables = []
  if (props.branch.sections && Array.isArray(props.branch.sections)) {
    props.branch.sections.forEach(section => {
      if (section.tables && Array.isArray(section.tables)) {
        allTables.push(...section.tables)
      }
    })
  }

  const success = await updateBranch(props.branch.id, settings, selectedTables.value, allTables)
  if (success) {
    emit('close')
  }
}

// Close modal
const closeModal = () => {
  emit('close')
}

// Initialize data from branch
onMounted(() => {
  // Initialize reservation duration
  if (props.branch.reservation_duration) {
    reservationDuration.value = props.branch.reservation_duration
  }

  // Initialize selected tables (from nested sections.tables)
  if (props.branch.sections && Array.isArray(props.branch.sections)) {
    const selectedIds = []
    props.branch.sections.forEach(section => {
      if (section.tables && Array.isArray(section.tables)) {
        section.tables.forEach(table => {
          if (table.accepts_reservations) {
            selectedIds.push(table.id)
          }
        })
      }
    })
    selectedTables.value = selectedIds
  }

  // Initialize time slots from reservation_times
  if (props.branch.reservation_times) {
    daysOfWeek.forEach(day => {
      const dayKey = day.toLowerCase()
      if (props.branch.reservation_times[dayKey]) {
        timeSlots.value[day] = props.branch.reservation_times[dayKey].map(slot => ({
          start: slot[0],
          end: slot[1]
        }))
      }
    })
  }
})
</script>

<template>
  <!-- Modal Overlay -->
  <div class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 overflow-y-auto">
    <div class="bg-white rounded-2xl shadow-2xl max-w-5xl w-full my-8" @click.stop>
      <!-- Modal Header -->
      <div class="bg-gradient-to-r from-primary-700 to-primary-900 text-white px-8 py-6 rounded-t-2xl">
        <div class="flex items-center justify-between">
          <div>
            <h2 class="text-2xl font-bold flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-7 w-7 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Branch Settings
            </h2>
            <p class="text-primary-100 text-sm mt-1">{{ branch.name }}</p>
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
      <div class="p-8 max-h-[70vh] overflow-y-auto">
        <div class="space-y-8">
          <!-- Reservation Duration -->
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">
              Reservation Duration (minutes)
            </label>
          <input
            v-model.number="reservationDuration"
            type="number"
            min="15"
            step="15"
            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-900 focus:border-transparent transition"
            placeholder="e.g., 60"
          />
            <p class="mt-1 text-sm text-gray-500">How long each reservation slot lasts</p>
          </div>

          <!-- Tables Selection -->
          <div>
            <label class="block text-sm font-semibold text-gray-900 mb-2">
              Available Tables for Reservations
            </label>
            <div class="border border-gray-300 rounded-lg p-4 max-h-48 overflow-y-auto bg-gray-50">
              <div v-if="tablesList.length === 0" class="text-center text-gray-500 py-4">
                No tables available
              </div>
              <div v-else class="space-y-2">
                <label
                  v-for="table in tablesList"
                  :key="table.id"
                  class="flex items-center cursor-pointer hover:bg-white p-2 rounded transition"
                  :class="{ 'bg-white': isTableSelected(table.id) }"
                >
                  <input
                    type="checkbox"
                    :checked="isTableSelected(table.id)"
                    @change="toggleTable(table.id)"
                    class="w-4 h-4 text-primary-900 border-gray-300 rounded focus:ring-2 focus:ring-primary-900 cursor-pointer"
                  />
                  <span class="ml-2 text-sm text-gray-700">{{ table.label }}</span>
                </label>
              </div>
            </div>
            <p class="mt-1 text-sm text-gray-500">
              {{ selectedTables.length }} table(s) selected
            </p>
          </div>

          <!-- Reservation Times by Day -->
          <div>
            <h3 class="text-sm font-semibold text-gray-900 mb-4">Reservation Time Slots</h3>
            <div class="space-y-6">
              <div v-for="day in daysOfWeek" :key="day" class="border border-gray-200 rounded-lg p-4 bg-gray-50">
                <div class="flex items-center justify-between mb-3">
                  <h4 class="font-semibold text-gray-900 flex items-center">
                    <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2 text-primary-900" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    {{ day }}
                  </h4>
                  <div class="flex items-center space-x-2">
                    <button
                      v-if="day === 'Saturday'"
                      @click="applySaturdayToAll"
                      class="text-xs bg-blue-500 text-white px-3 py-1.5 rounded hover:bg-blue-600 transition"
                    >
                      Apply to All Days
                    </button>
                    <button
                      @click="addSlot(day)"
                      :disabled="timeSlots[day].length >= 3"
                      class="text-sm bg-primary-900 text-white px-3 py-1.5 rounded hover:bg-primary-950 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      + Add Slot
                    </button>
                  </div>
                </div>

                <!-- Time Slots -->
                <div v-if="timeSlots[day].length === 0" class="text-center text-gray-400 py-4 text-sm">
                  No time slots. Click "Add Slot" to create one.
                </div>
                <div v-else class="space-y-2">
                  <div
                    v-for="(slot, index) in timeSlots[day]"
                    :key="index"
                    class="flex items-center space-x-2 bg-white p-3 rounded-lg border border-gray-200"
                  >
                    <div class="flex-1 flex items-center space-x-2">
                      <div class="flex-1">
                        <label class="block text-xs text-gray-600 mb-1">Start Time</label>
                        <input
                          v-model="slot.start"
                          type="time"
                          class="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary-900 focus:border-transparent text-sm"
                        />
                      </div>
                      <span class="text-gray-400 mt-5">→</span>
                      <div class="flex-1">
                        <label class="block text-xs text-gray-600 mb-1">End Time</label>
                        <input
                          v-model="slot.end"
                          type="time"
                          class="w-full px-3 py-2 border border-gray-300 rounded focus:ring-2 focus:ring-primary-900 focus:border-transparent text-sm"
                        />
                      </div>
                    </div>
                    <button
                      @click="removeSlot(day, index)"
                      class="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded transition mt-5"
                      title="Remove slot"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
                <p class="mt-2 text-xs text-gray-500">Maximum 3 slots per day</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Modal Footer -->
      <div class="bg-gray-50 px-8 py-4 rounded-b-2xl border-t border-gray-200 flex justify-end space-x-3">
        <button
          @click="closeModal"
          :disabled="saving"
          class="px-6 py-2.5 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-100 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          @click="saveSettings"
          :disabled="saving"
          class="px-6 py-2.5 bg-gradient-to-r from-primary-700 to-primary-900 text-white font-semibold rounded-lg hover:from-primary-800 hover:to-primary-950 transition shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none"
        >
          {{ saving ? 'Saving...' : 'Save Settings' }}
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
