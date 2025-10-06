import axios from 'axios'

// Create Axios instance with base configuration
// Using proxy to avoid CORS issues in development
const api = axios.create({
    baseURL: '/api/',
    headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiJ9.eyJhdWQiOiI4Zjc4NjY2NC0wMDg4LTRhMDMtYmFkMi0zOTQ5OGRjNTViYjMiLCJqdGkiOiI1YjhjMTlhZjg0ZjdhMTk3NjhmNWVjOTM5MmE3YjE2ODdiNjZhMzg3YzJhZjEzMDk4YjZkY2MwMDQ4MDI2NjI4NzkzMDlhMDkxYTliM2Q5ZiIsImlhdCI6MTc1ODYzMTYzMS45Nzg4NjYsIm5iZiI6MTc1ODYzMTYzMS45Nzg4NjYsImV4cCI6MTkxNjM5ODAzMS45NDYwNjIsInN1YiI6IjllMTE1ZDRkLTQ4YzMtNGM0YS1iYTAzLWMxMTFkNWYwZjAyYSIsInNjb3BlcyI6W10sImJ1c2luZXNzIjoiOTdhNTcxNDYtZTBhZC00ZGQ5LWE1NGUtNDk3YTIyY2I2Yzc1IiwicmVmZXJlbmNlIjoiMjg3NDM1In0.UD94xXrQlYUyGwDlJ4PfVUnm_EHlG3Ws0JdU8oSFH33c9JcPVRblvDzsx9hezTuC7qey03rid57LhLVD1PuFNhCLmzwyL0PCHKebY2teyp_KQlzaKpzzHnvl4U-N2yTXeppy9qgILaIaEPZZuj5ItvVazij1sN9Yh7AURQ-Z1cwVUpdV64BMTZvf5crzxubg_iYsCHwNhZLUljz1wE8hQH0iGDNWsDVCWXGqYDvAIdZ0jPChYlynsXZM_io36BjDGM1z0QxWiV9vFVw2RF-NLH9SYc0EbaJy08BmG99lmc3EKaH9-H6KaHRvFI7jOWbCaBHh1ipISQF--uUay9gpmXeO5IrUVd7WryhT_oP1XFNxrvrLm7Ao5PWtpAw5GroYnHyJ4XGJmBOrJzHiceXKP_IBaLdh-oef4XzKBVv_MuowwkbvVF4RaHcEMD0FfFyVvgxNoOYygFnh4FRMKM_jpqOn_2sJ94SYALCanxRpPcaRjqUvhOcJzyORVz6oLLDNIBbFUSNt27NVu-bKUdpKV8k3VbaOZA1DMy3vTDOHeSA8eF6D1wDmDIwUOA2Jhs4x-p4qJcQOCWWGZPtMF6sw6oHdIdr-onTx42_Xu98gQOsGArakWUdtAhQL7HfhpFzczpiZSvy5QQfRKomluG0I6BuMZtWiHOYOND6tttPgg2M'
    }
})

// Get all branches with sections and tables included
export const getBranches = async () => {
    try {
        const response = await api.get('branches', {
            params: {
                'include[0]': 'sections',
                'include[1]': 'sections.tables'
            }
        })
        return response.data
    } catch (error) {
        console.error('Error fetching branches:', error)
        throw error
    }
}

// Enable reservations for a branch
export const enableReservations = async (branchId) => {
    try {
        const response = await api.put(`branches/${branchId}`, {
            accepts_reservations: true
        })
        return response.data
    } catch (error) {
        console.error('Error enabling reservations:', error)
        throw error
    }
}

// Disable reservations for a branch
export const disableReservations = async (branchId) => {
    try {
        const response = await api.put(`branches/${branchId}`, {
            accepts_reservations: false
        })
        return response.data
    } catch (error) {
        console.error('Error disabling reservations:', error)
        throw error
    }
}

// Update branch settings
export const updateBranchSettings = async (branchId, payload) => {
    try {
        const response = await api.put(`branches/${branchId}`, payload)
        return response.data
    } catch (error) {
        console.error('Error updating branch settings:', error)
        console.error('Error response:', error.response?.data)
        throw error
    }
}

// Update table reservation status
export const updateTable = async (tableId, accepts_reservations) => {
    try {
        const response = await api.put(`tables/${tableId}`, { accepts_reservations })
        return response.data
    } catch (error) {
        console.error('Error updating table:', error)
        console.error('Error response:', error.response?.data)
        throw error
    }
}

export default api

