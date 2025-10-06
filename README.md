# Restaurant Reservation Management System

A modern, scalable Vue 3 application for managing restaurant branch reservations. This application allows administrators to enable/disable reservations for branches, configure reservation settings, and manage table availability with an intuitive interface.

## 🎯 Features

- **Branch Management**: View and filter branches that accept reservations
- **Enable/Disable Reservations**: Bulk enable or disable reservations for multiple branches
- **Reservation Settings**: Configure reservation duration, time slots, and table availability per branch
- **Time Slot Management**: Set up to 3 reservation time slots per day for each day of the week
- **Table Selection**: Multi-select tables that accept reservations
- **Real-time Updates**: Automatic UI refresh after any modifications

## 🏗️ Project Structure

```
restaurant-reservation/
├── src/
│   ├── api.js                      # Axios instance and API service layer
│   ├── components/                  # Vue components
│   │   ├── BranchesList.vue        # Main table showing branches with reservations
│   │   ├── AddBranchesModal.vue    # Modal for enabling reservations on branches
│   │   └── BranchSettingsModal.vue # Modal for configuring branch reservation settings
│   ├── composables/                 # Reusable composition functions
│   │   ├── useNotification.js      # User notification handling
│   │   └── useBranchActions.js     # Branch-related actions with error handling
│   ├── store/                       # Pinia state management
│   │   └── index.js                # Branches store with state, getters, and actions
│   ├── App.vue                      # Root component
│   ├── main.js                      # Application entry point
│   └── style.css                    # Global styles with Tailwind directives
├── public/                          # Static assets
├── index.html                       # HTML entry point
├── tailwind.config.js               # Tailwind CSS configuration
├── postcss.config.js                # PostCSS configuration
├── vite.config.js                   # Vite build configuration
└── package.json                     # Project dependencies and scripts
```

## 🔑 Key Implementation Decisions

### 1. **Vue 3 Composition API**

- Utilized Vue 3's Composition API throughout for better code organization and reusability
- Composables pattern for encapsulating common logic (notifications, branch actions)
- Reactive state management with `ref()` and `computed()`

### 2. **Pinia for State Management**

- **Why Pinia**: Official Vue 3 state management solution, lightweight, and TypeScript-friendly
- Centralized `branches` state for consistent data across components
- Actions for API calls with automatic UI refresh
- Getters for computed filtered data (`reservationBranches`, `availableBranches`)

### 3. **Composables for Reusable Logic**

- **`useNotification.js`**: Encapsulates all user notification logic
- **`useBranchActions.js`**: Contains all branch-related operations (enable, disable, update)
- Benefits:
  - Code reusability across components
  - Separation of concerns
  - Easier testing and maintenance
  - Consistent error handling

### 4. **Service Layer Pattern**

- **`api.js`**: Centralized Axios instance with base configuration
- All API endpoints defined as separate functions
- Single source of truth for API calls
- Easy to modify or mock for testing

### 5. **Minimal Dependencies**

Only essential libraries are used:

- **Vue 3**: Core framework
- **Pinia**: State management (official Vue solution)
- **Axios**: HTTP client (industry standard)
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **Vite**: Fast build tool and dev server

### 6. **Component Architecture**

- **Smart/Container Components**: `BranchesList` - manages state and business logic
- **Modal Components**: `AddBranchesModal`, `BranchSettingsModal` - focused, reusable UI components
- Props down, events up pattern for component communication
- Single Responsibility Principle applied to each component

### 7. **Design Patterns Used**

#### a. **Composables Pattern**

Extracted reusable logic into composable functions that can be shared across components:

```javascript
// Example usage in components
const { loading, updateBranch } = useBranchActions();
const { showSuccess, showError } = useNotification();
```

#### b. **Service Layer Pattern**

API calls are abstracted into service functions:

```javascript
// api.js - Single source of truth for API interactions
export const getBranches = async () => {
  /* ... */
};
export const updateBranchSettings = async (id, settings) => {
  /* ... */
};
```

#### c. **Repository Pattern (via Pinia Store)**

Store acts as a repository for branch data:

```javascript
// Centralized data access and mutations
store.fetchBranches();
store.reservationBranches; // Computed getter
store.refresh();
```

#### d. **Observer Pattern**

Vue's reactivity system and Pinia store implement observer pattern automatically:

- Store state changes automatically update all dependent components
- No manual DOM manipulation required

### 8. **Scalability Considerations**

- **Modular Structure**: Easy to add new features (e.g., new modals, forms)
- **Composables**: New reusable logic can be added without modifying existing code
- **Store Pattern**: Easy to extend with new state slices if needed
- **Component Encapsulation**: Each component is self-contained and maintainable

## 🚀 Setup Instructions

### Prerequisites

- Node.js 18.x or higher (for this setup) or 20.19+/22.12+ (for Vite 7)
- npm 7+ or yarn

### Installation

1. **Clone or navigate to the repository:**

   ```bash
   cd restaurant-reservation
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure API Token:**
   Open `src/api.js` and replace the placeholder token:

   ```javascript
   'Authorization': 'Bearer YOUR_ACTUAL_TOKEN_HERE'
   ```

4. **Start development server:**
   ```bash
   npm run dev
   ```
   The application will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## 📝 API Integration

The application integrates with the Foodics API v5:

- **Base URL**: `https://api.foodics.dev/v5/`
- **Development Proxy**: Configured to use `/api/` to avoid CORS issues
- **Endpoints Used**:
  - `GET /branches?include[0]=sections&include[1]=sections.tables` - Fetch branches with sections and tables
  - `PUT /branches/:id` - Enable/disable reservations or update settings

### CORS Configuration

The Vite dev server is configured with a proxy to bypass CORS restrictions during development:

```javascript
// vite.config.js
server: {
  proxy: {
    '/api': {
      target: 'https://api.foodics.dev/v5',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
      secure: true
    }
  }
}
```

All requests to `/api/*` are proxied to `https://api.foodics.dev/v5/*`

### Expected Data Structure

**Branch Object:**

```javascript
{
  id: "string",
  name: "string",
  reference: "string",
  accepts_reservations: boolean,
  reservation_duration: number,  // in minutes
  reservation_times: {
    saturday: [["09:00", "12:00"], ["18:00", "22:00"]],
    sunday: [["09:00", "12:00"]],
    // ... other days
  },
  tables: [
    {
      id: "string",
      name: "string",
      section_name: "string",
      accepts_reservations: boolean
    }
  ]
}
```

## 🎨 UI/UX Features

- **Modern Design**: Gradient backgrounds, smooth transitions, hover effects
- **Responsive Layout**: Works on mobile, tablet, and desktop
- **Loading States**: Spinners and disabled states during async operations
- **Empty States**: Helpful messages when no data is available
- **Validation**: Form validation with clear error messages
- **Confirmation Dialogs**: Prevents accidental destructive actions
- **Visual Feedback**: Color-coded status indicators and badges

## 🔄 Application Flow

1. **Initial Load**:

   - App loads and BranchesList fetches branches from store
   - Store calls API and caches branch data
   - Only branches with `accepts_reservations: true` are displayed

2. **Adding Branches**:

   - Click "Add Branches" button
   - Modal shows branches where `accepts_reservations: false`
   - Select branches and click "Enable Reservations"
   - API calls are made, store refreshes, modal closes

3. **Configuring Branch Settings**:

   - Click on any branch row
   - Settings modal opens with current configuration
   - Modify duration, tables, and time slots
   - Save triggers API call, store refresh, and modal close

4. **Disabling All Reservations**:
   - Click "Disable Reservations" button
   - Confirmation dialog appears
   - All enabled branches are disabled via API
   - Store refreshes and UI updates

## 🧪 Best Practices Implemented

- ✅ **Separation of Concerns**: UI, business logic, and API calls are separated
- ✅ **DRY Principle**: Reusable logic extracted into composables
- ✅ **Single Responsibility**: Each component has one clear purpose
- ✅ **Error Handling**: Consistent try-catch blocks with user feedback
- ✅ **Loading States**: All async operations show loading indicators
- ✅ **Validation**: Input validation before API calls
- ✅ **Accessibility**: Semantic HTML, proper ARIA labels
- ✅ **Performance**: Computed properties for derived state, efficient re-renders

## 📚 Further Improvements

For production deployment, consider:

1. **Replace `alert()` with Toast Notifications**: Implement a proper toast notification system (e.g., using a lightweight library)
2. **Add Unit Tests**: Test composables, store actions, and utility functions
3. **Add E2E Tests**: Test critical user flows with Playwright or Cypress
4. **Error Boundaries**: Implement Vue error handling for production
5. **Loading Skeletons**: Replace spinners with skeleton screens for better UX
6. **Internationalization (i18n)**: Add multi-language support
7. **Analytics**: Track user interactions and errors
8. **Optimize Bundle Size**: Code splitting and lazy loading for larger applications

## 🤝 Contributing

When adding new features:

1. Follow the existing composables pattern for reusable logic
2. Use the Pinia store for shared state
3. Keep components focused and single-purpose
4. Add proper error handling and loading states
5. Maintain the consistent UI/UX patterns

## 📄 License

This project is private and confidential.

---

**Built with ❤️ using Vue 3, Pinia, and Tailwind CSS**
