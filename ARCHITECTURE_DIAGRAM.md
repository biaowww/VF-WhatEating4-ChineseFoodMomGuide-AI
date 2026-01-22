# Architecture Diagram
## 妈，吃啥？(Mom, What's for Dinner?)

---

## 🏗️ Current Architecture (As-Is)

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                     index.html                           │  │
│  │  • Tailwind CSS CDN                                      │  │
│  │  • Google Fonts                                          │  │
│  │  • Custom 3D CSS                                         │  │
│  │  • React ESM Imports                                     │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
│                       ▼                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   index.tsx                              │  │
│  │  ReactDOM.createRoot('#root')                            │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
│                       ▼                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   App.tsx (720 lines!)                   │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  STATE (20+ useState hooks)                        │  │  │
│  │  │  • view, history, selectedCategory                 │  │  │
│  │  │  • profile, editingMember                          │  │  │
│  │  │  • suggestions, isLoading                          │  │  │
│  │  │  • boughtItems, favorites, todayMenu              │  │  │
│  │  │  • flippedIndex, expandedIndex                     │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                            │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  11 VIEWS (inline JSX)                             │  │  │
│  │  │  1. HOME              - Landing                    │  │  │
│  │  │  2. PROFILE_LIST      - Family profiles            │  │  │
│  │  │  3. PROFILE_EDIT      - Edit member                │  │  │
│  │  │  4. GROUP_PICKER      - Ingredient category        │  │  │
│  │  │  5. SUB_PICKER        - Specific ingredient        │  │  │
│  │  │  6. METHOD_PICKER     - Cooking method             │  │  │
│  │  │  7. SPECIAL_PICKER    - Special care               │  │  │
│  │  │  8. SPECIAL_SUB_PICKER- Specific condition         │  │  │
│  │  │  9. RESULTS           - Recipe cards (3D flip)     │  │  │
│  │  │  10. SHOPPING_LIST    - Basket + AI suggestions    │  │  │
│  │  │  11. FAVORITES        - Saved recipes              │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                            │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  LOGIC (inline functions)                          │  │  │
│  │  │  • navigateTo(), goBack(), reset()                 │  │  │
│  │  │  • toggleBought(), toggleFavorite()                │  │  │
│  │  │  • calculateBMI(), updateBasketAI()                │  │  │
│  │  │  • 3 useEffects (localStorage, geolocation, AI)    │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
│                       ▼                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              services/geminiService.ts                   │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  ⚠️  const ai = new GoogleGenAI({                  │  │  │
│  │  │       apiKey: process.env.API_KEY  // ⚠️ EXPOSED! │  │  │
│  │  │     })                                             │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  │                                                            │  │
│  │  • getDishSuggestions()        → 3 recipes               │  │
│  │  • getSmartSuggestionsFromBought() → meal ideas          │  │
│  │  • getSingleDishDetail()       → detailed recipe         │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
└───────────────────────┼─────────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────────────────┐
        │      EXTERNAL APIS (Direct Calls)     │
        ├───────────────────────────────────────┤
        │  • Google Gemini AI                   │
        │    (gemini-3-flash-preview)           │
        │                                       │
        │  • OpenStreetMap Nominatim API        │
        │    (reverse geocoding)                │
        │                                       │
        │  • YouTube (via videoQuery links)     │
        └───────────────────────────────────────┘

        ┌───────────────────────────────────────┐
        │      BROWSER STORAGE                  │
        ├───────────────────────────────────────┤
        │  localStorage: 'mommy_care_v11'       │
        │  • User profiles                      │
        │  • Health conditions                  │
        │  • Favorites                          │
        │  • Shopping cart                      │
        └───────────────────────────────────────┘
```

### **Key Problems:**
- 🔴 **Monolithic App.tsx** - All logic in one 720-line file
- 🔴 **Exposed API Key** - Client-side Gemini API key
- 🔴 **No Separation of Concerns** - UI, logic, state mixed
- 🟡 **Direct API Calls** - No caching, rate limiting, error handling

---

## 🎯 Proposed Architecture (To-Be)

```
┌─────────────────────────────────────────────────────────────────┐
│                         USER BROWSER                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                     index.html                           │  │
│  │  • Installed Tailwind (not CDN)                          │  │
│  │  • Optimized fonts                                       │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
│                       ▼                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                   main.tsx                               │  │
│  │  ┌────────────────────────────────────────────────────┐  │  │
│  │  │  <ErrorBoundary>                                   │  │  │
│  │  │    <StateProvider>                                 │  │  │
│  │  │      <App />                                       │  │  │
│  │  │    </StateProvider>                                │  │  │
│  │  │  </ErrorBoundary>                                  │  │  │
│  │  └────────────────────────────────────────────────────┘  │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
│                       ▼                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │              App.tsx (Router - 100 lines)                │  │
│  │  • Route configuration                                   │  │
│  │  • Lazy loading                                          │  │
│  │  • Global layouts                                        │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
│         ┌─────────────┴─────────────┐                          │
│         ▼                           ▼                          │
│  ┌─────────────┐            ┌─────────────┐                   │
│  │   VIEWS     │            │   STORE     │                   │
│  │  (Lazy)     │◄───────────┤  (Zustand)  │                   │
│  ├─────────────┤            ├─────────────┤                   │
│  │ HomePage    │            │ profile     │                   │
│  │ ProfileList │            │ recipes     │                   │
│  │ ProfileEdit │            │ cart        │                   │
│  │ GroupPicker │            │ favorites   │                   │
│  │ SubPicker   │            │ ui          │                   │
│  │ MethodPicker│            └─────────────┘                   │
│  │ ResultsView │                    │                          │
│  │ ShoppingList│                    │                          │
│  │ Favorites   │                    │                          │
│  └──────┬──────┘                    │                          │
│         │                           │                          │
│         └──────────┬────────────────┘                          │
│                    ▼                                            │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │               COMPONENTS (Reusable)                      │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  • DishCard.tsx        • BackButton.tsx                  │  │
│  │  • FavoriteCard.tsx    • LoadingOverlay.tsx              │  │
│  │  • ProfileForm.tsx     • ErrorMessage.tsx                │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
│                       ▼                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                     HOOKS                                │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  • useRecipes()      - Fetch recipes                     │  │
│  │  • useGeolocation()  - GPS + reverse geocoding           │  │
│  │  • useLocalStorage() - Persist state                     │  │
│  │  • useBasketAI()     - Smart suggestions                 │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
│                       ▼                                         │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │                 SERVICES (API Client)                    │  │
│  ├──────────────────────────────────────────────────────────┤  │
│  │  api.ts:                                                 │  │
│  │  • fetchRecipes()     → POST /api/recipes                │  │
│  │  • fetchSuggestions() → POST /api/suggestions            │  │
│  │  • fetchDishDetail()  → POST /api/dish-detail            │  │
│  │                                                            │  │
│  │  geolocation.ts:                                          │  │
│  │  • getCurrentLocation() → Browser Geolocation API         │  │
│  │  • reverseGeocode()     → OpenStreetMap API               │  │
│  │                                                            │  │
│  │  ⚠️  NO API KEYS - All calls go through backend          │  │
│  └────────────────────┬─────────────────────────────────────┘  │
│                       │                                         │
└───────────────────────┼─────────────────────────────────────────┘
                        │
                        │ HTTPS
                        ▼
        ┌───────────────────────────────────────┐
        │    BACKEND (Serverless Functions)     │
        ├───────────────────────────────────────┤
        │  /api/recipes                         │
        │  /api/suggestions                     │
        │  /api/dish-detail                     │
        │                                       │
        │  ✅ API Key stored in env vars        │
        │  ✅ Rate limiting (10 req/min)        │
        │  ✅ Input validation                  │
        │  ✅ Error handling                    │
        │  ✅ Caching (15 min TTL)              │
        └────────────────┬──────────────────────┘
                         │
                         ▼
        ┌───────────────────────────────────────┐
        │      EXTERNAL APIS (Server-Side)      │
        ├───────────────────────────────────────┤
        │  • Google Gemini AI                   │
        │    (with retry logic)                 │
        └───────────────────────────────────────┘

        ┌───────────────────────────────────────┐
        │      BROWSER STORAGE                  │
        ├───────────────────────────────────────┤
        │  Zustand persist:                     │
        │  • User profiles                      │
        │  • Favorites                          │
        │  • Cart items                         │
        │                                       │
        │  IndexedDB (future):                  │
        │  • Cached recipes                     │
        │  • Offline queue                      │
        └───────────────────────────────────────┘
```

### **Key Improvements:**
- ✅ **Separated Concerns** - Views, logic, state isolated
- ✅ **Secure API Calls** - Backend proxy hides API key
- ✅ **State Management** - Centralized with Zustand
- ✅ **Error Handling** - Error boundaries + graceful fallbacks
- ✅ **Performance** - Lazy loading, code splitting, memoization
- ✅ **Testability** - Each layer independently testable

---

## 🔄 Data Flow Diagram

### **Current (Simplified)**
```
User Action
    │
    ▼
App.tsx (all logic)
    │
    ├──► useState (20+ hooks)
    │
    ├──► localStorage
    │
    └──► geminiService.ts ──► Gemini API (⚠️ exposed key)
            │
            ▼
        UI Update
```

### **Proposed**
```
User Action
    │
    ▼
View Component
    │
    ▼
Custom Hook (useRecipes, etc.)
    │
    ├──► Zustand Store (update state)
    │       │
    │       └──► Persist to localStorage
    │
    └──► API Service (api.ts)
            │
            ▼
    Backend Function (rate-limited, validated)
            │
            ▼
    Gemini API (✅ secure)
            │
            ▼
    Response parsed
            │
            ▼
    Store updated
            │
            ▼
    View re-renders (optimized)
```

---

## 📦 Component Hierarchy (Proposed)

```
App (Router)
├── ErrorBoundary
│   └── StateProvider (Zustand)
│       │
│       ├── HomePage
│       │   ├── CategoryCard (x3)
│       │   └── ProfileSummary
│       │
│       ├── ProfileListView
│       │   ├── BackButton
│       │   ├── ProfileCard (x N)
│       │   └── AddProfileButton
│       │
│       ├── ProfileEditView
│       │   ├── BackButton
│       │   ├── ProfileForm
│       │   └── ConditionList
│       │
│       ├── GroupPickerView
│       │   ├── BackButton
│       │   ├── SeasonBadge
│       │   └── IngredientGrid
│       │       └── IngredientCard (x N)
│       │
│       ├── SubPickerView
│       │   ├── BackButton
│       │   └── SubIngredientButton (x N)
│       │
│       ├── MethodPickerView
│       │   ├── BackButton
│       │   └── MethodCard (x 7)
│       │
│       ├── ResultsView
│       │   ├── BackButton
│       │   ├── LoadingOverlay (conditional)
│       │   └── DishCard (x3)
│       │       ├── FlipCard3D
│       │       ├── FavoriteButton
│       │       ├── BasketButton
│       │       └── ExpandedModal
│       │
│       ├── ShoppingListView
│       │   ├── BackButton
│       │   ├── BasketVisual
│       │   ├── ShoppingItem (x N)
│       │   └── AIBasketSuggestions
│       │       ├── MealIdeas
│       │       └── ExtraNeeded
│       │
│       └── FavoritesView
│           ├── BackButton
│           ├── EditToggle
│           └── WaterfallGrid
│               └── FavoriteCard (x N)
```

---

## 🔐 Security Architecture

### **Current (⚠️ Vulnerable)**
```
Browser
  │
  └──► geminiService.ts
          │
          └──► const ai = new GoogleGenAI({
                  apiKey: process.env.API_KEY  ← Bundled in JS!
               })
```

**Risk:** Anyone can:
1. View source code
2. Find API key in bundle
3. Use it for unlimited requests
4. Exhaust your quota

### **Proposed (✅ Secure)**
```
Browser
  │
  └──► api.ts (client)
          │
          └──► POST /api/recipes
                  │
                  ▼
              Backend Function (Vercel/Netlify)
                  │
                  ├──► Rate limiting (10/min per IP)
                  ├──► Input validation (sanitize prompts)
                  ├──► Authentication (optional: user tokens)
                  │
                  └──► GoogleGenAI({
                          apiKey: process.env.GEMINI_API_KEY  ← Server-only!
                       })
```

**Protection:**
- ✅ API key never sent to client
- ✅ Rate limiting prevents abuse
- ✅ Input validation prevents prompt injection
- ✅ Monitoring tracks usage

---

## 🧪 Testing Strategy

```
┌─────────────────────────────────────────────┐
│            Testing Pyramid                  │
├─────────────────────────────────────────────┤
│                                             │
│              E2E Tests                      │
│           (Playwright/Cypress)              │
│         ┌───────────────────┐               │
│         │  • Full user flow │               │
│         │  • Recipe search  │               │
│         │  • Add to basket  │               │
│         └───────────────────┘               │
│                                             │
│            Integration Tests                │
│         (React Testing Library)             │
│    ┌──────────────────────────────┐         │
│    │  • View components           │         │
│    │  • API service + mock server │         │
│    │  • Store interactions        │         │
│    └──────────────────────────────┘         │
│                                             │
│              Unit Tests                     │
│             (Vitest)                        │
│  ┌────────────────────────────────────┐     │
│  │  • Utils (BMI calc, seasonal)      │     │
│  │  • Custom hooks (mock dependencies)│     │
│  │  • Pure components                 │     │
│  └────────────────────────────────────┘     │
│                                             │
└─────────────────────────────────────────────┘

Target Coverage: 70%+
```

---

## 🚀 Deployment Architecture

```
┌──────────────────────────────────────────────┐
│           GitHub Repository                  │
│   (biaowww/VF-WhatEating4-ChineseFoodMomGuide-AI) │
└────────────────┬─────────────────────────────┘
                 │
                 │ Push to main
                 ▼
┌──────────────────────────────────────────────┐
│         GitHub Actions CI/CD                 │
├──────────────────────────────────────────────┤
│  1. Lint (ESLint + Prettier)                │
│  2. Type check (tsc --noEmit)               │
│  3. Test (Vitest)                           │
│  4. Build (Vite)                            │
│  5. Deploy                                  │
└────────────┬─────────────┬───────────────────┘
             │             │
             ▼             ▼
┌─────────────────┐  ┌─────────────────┐
│  Vercel/Netlify │  │  Vercel/Netlify │
│   (Frontend)    │  │  (Backend API)  │
├─────────────────┤  ├─────────────────┤
│ • Static HTML   │  │ • Serverless    │
│ • JS bundles    │  │   Functions     │
│ • CSS           │  │ • Env vars      │
│ • Images        │  │   (API keys)    │
└─────────────────┘  └─────────────────┘
        │                     │
        └──────────┬──────────┘
                   ▼
           ┌───────────────┐
           │   End Users   │
           └───────────────┘
```

---

## 📊 State Management Flow (Zustand)

```
┌────────────────────────────────────────────────┐
│              Zustand Store                     │
├────────────────────────────────────────────────┤
│                                                │
│  profileStore:                                 │
│  ├── members: ProfileMember[]                  │
│  ├── selectedMemberIds: string[]               │
│  ├── location: { lat, lon, city }              │
│  └── actions:                                  │
│      ├── addMember()                           │
│      ├── updateMember()                        │
│      ├── deleteMember()                        │
│      └── setLocation()                         │
│                                                │
│  recipeStore:                                  │
│  ├── suggestions: DishSuggestion[]             │
│  ├── isLoading: boolean                        │
│  ├── error: Error | null                       │
│  └── actions:                                  │
│      └── fetchRecipes(params)                  │
│                                                │
│  cartStore:                                    │
│  ├── boughtItems: Set<string>                  │
│  ├── checkedItems: Set<string>                 │
│  ├── basketSuggestions: { mealIdeas, extra }   │
│  └── actions:                                  │
│      ├── toggleBought()                        │
│      ├── toggleChecked()                       │
│      └── updateBasketAI()                      │
│                                                │
│  favoritesStore:                               │
│  ├── favorites: DishSuggestion[]               │
│  └── actions:                                  │
│      ├── addFavorite()                         │
│      └── removeFavorite()                      │
│                                                │
│  uiStore:                                      │
│  ├── view: AppView                             │
│  ├── history: AppView[]                        │
│  └── actions:                                  │
│      ├── navigateTo()                          │
│      └── goBack()                              │
│                                                │
└────────────────────────────────────────────────┘
         │
         │ persist() middleware
         ▼
┌────────────────────────────────────────────────┐
│           localStorage                         │
│  'mommy_care_v12'                              │
└────────────────────────────────────────────────┘
```

---

## 🎨 Component Communication

```
┌─────────────────────────────────────────────────┐
│                    App.tsx                      │
│              (Global Providers)                 │
└──────────────────┬──────────────────────────────┘
                   │
                   ├──► ErrorBoundary
                   │       └──► fallback UI
                   │
                   └──► Zustand Provider (implicit)
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        ▼                  ▼                  ▼
   ┌────────┐         ┌────────┐        ┌────────┐
   │ View A │         │ View B │        │ View C │
   └────┬───┘         └────┬───┘        └────┬───┘
        │                  │                  │
        │   useStore()     │   useStore()     │
        └──────────────────┼──────────────────┘
                           │
                           ▼
                   Shared State (Zustand)

No prop drilling!
No Context provider hell!
Simple, performant, testable.
```

---

**Last Updated:** 2026-01-22
**Status:** Proposed Architecture
**Next Steps:** Implement Phase 1 (Security & Refactoring)
