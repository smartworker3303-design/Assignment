<template>
  <div class="cc-page">
    <aside class="cc-sidebar">
      <div class="cc-sidebar__brand">
        <span class="cc-built-by">Built by Sameer</span>
      </div>

      <nav class="cc-sidebar__nav" aria-label="Main navigation">
        <a href="#" class="cc-nav-item cc-nav-item--active" aria-current="page">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="7" height="7" rx="1"/><rect x="15" y="3" width="7" height="7" rx="1"/><rect x="2" y="14" width="7" height="7" rx="1"/><rect x="15" y="14" width="7" height="7" rx="1"/></svg>
          Connections
        </a>
      </nav>

      <div class="cc-sidebar__footer">
        <button
          id="dark-mode-toggle"
          class="cc-theme-btn"
          @click="toggleDark()"
          :title="isDark ? 'Light mode' : 'Dark mode'"
          aria-label="Toggle color theme"
        >
          <transition name="icon-swap" mode="out-in">
            <svg v-if="isDark" key="sun" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
            </svg>
            <svg v-else key="moon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
            </svg>
          </transition>
          {{ isDark ? 'Light mode' : 'Dark mode' }}
        </button>
      </div>
    </aside>

    <div class="cc-main">
      <header class="cc-topbar">
        <div class="cc-topbar__left">
          <h1 class="cc-page-title">Connections</h1>
          <span class="cc-page-count">{{ connections.length }} accounts</span>
        </div>
        <div class="cc-topbar__right">
          <transition name="fade">
            <span v-if="activeId" class="cc-active-indicator">
              <span class="cc-active-indicator__dot"></span>
              Active: {{ activeNickname }}
            </span>
          </transition>
        </div>
      </header>

      <div class="cc-toolbar">
        <div class="cc-search-wrap">
          <svg class="cc-search-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            id="search-connections"
            v-model="searchQuery"
            type="search"
            class="cc-search"
            placeholder="Search connections…"
            aria-label="Search connections by nickname"
            autocomplete="off"
            spellcheck="false"
          />
          <transition name="fade">
            <button v-if="searchQuery" class="cc-search-clear" @click="searchQuery = ''" aria-label="Clear search">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </transition>
        </div>

        <div class="cc-toolbar__right">
          <div class="cc-select-wrap">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/></svg>
            <select id="env-filter" v-model="envFilter" class="cc-select" aria-label="Filter by environment">
              <option value="all">All environments</option>
              <option value="production">Production</option>
              <option value="development">Development</option>
              <option value="staging">Staging</option>
            </select>
            <svg class="cc-select-caret" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"/></svg>
          </div>
        </div>
      </div>

      <div class="cc-table-wrap">
        <transition name="fade">
          <div v-if="isLoading" class="cc-loading" role="status" aria-live="polite" aria-label="Loading connections">
            <div class="cc-spinner">
              <div class="cc-spinner__track"></div>
              <div class="cc-spinner__fill"></div>
            </div>
            <span class="cc-loading__label">Loading connections</span>
          </div>
        </transition>

        <template v-if="!isLoading">
          <div class="cc-table-head" role="row">
            <div class="cc-th" role="columnheader">Nickname</div>
            <div class="cc-th" role="columnheader">Account ID</div>
            <div class="cc-th" role="columnheader">Region</div>
            <div class="cc-th" role="columnheader">Environment</div>
            <div class="cc-th" role="columnheader">Status</div>
            <div class="cc-th cc-th--action" role="columnheader"><span class="sr-only">Action</span></div>
          </div>

          <transition-group name="row-list" tag="div" class="cc-table-body" role="rowgroup">
            <div
              v-for="conn in filteredConnections"
              :key="conn.id"
              :id="`row-${conn.id}`"
              class="cc-row"
              :class="{ 'cc-row--active': activeId === conn.id }"
              role="row"
              @click="setActive(conn)"
              tabindex="0"
              @keydown.enter="setActive(conn)"
              @keydown.space.prevent="setActive(conn)"
              :aria-label="`${conn.nickname} — ${conn.status}. ${activeId === conn.id ? 'Currently active.' : 'Click to set active.'}`"
            >
              <div class="cc-td cc-td--nickname" role="cell">
                <div class="cc-conn-icon" :class="`cc-conn-icon--${conn.environment}`" aria-hidden="true">
                  {{ conn.nickname.charAt(0) }}
                </div>
                <div class="cc-conn-name-group">
                  <span class="cc-conn-name">{{ conn.nickname }}</span>
                  <span v-if="activeId === conn.id" class="cc-active-chip">Active</span>
                </div>
              </div>

              <div class="cc-td cc-td--mono" role="cell">{{ conn.accountId }}</div>
              <div class="cc-td cc-td--mono" role="cell">{{ conn.region }}</div>

              <div class="cc-td" role="cell">
                <span class="cc-env-tag" :class="`cc-env-tag--${conn.environment}`">{{ conn.environment }}</span>
              </div>

              <div class="cc-td" role="cell">
                <span
                  class="cc-status"
                  :class="conn.status === 'connected' ? 'cc-status--connected' : 'cc-status--disconnected'"
                  :aria-label="`Status: ${conn.status}`"
                >
                  <span class="cc-status__dot" aria-hidden="true"></span>
                  {{ conn.status }}
                </span>
              </div>

              <div class="cc-td cc-td--action" role="cell">
                <button
                  :id="`set-active-${conn.id}`"
                  class="cc-row-btn"
                  :class="{ 'cc-row-btn--active': activeId === conn.id }"
                  @click.stop="setActive(conn)"
                  :aria-label="`Set ${conn.nickname} as active connection`"
                >
                  {{ activeId === conn.id ? 'Active' : 'Set active' }}
                </button>
              </div>
            </div>
          </transition-group>

          <transition name="fade">
            <div v-if="filteredConnections.length === 0" class="cc-empty" role="status" aria-live="polite">
              <div class="cc-empty__icon" aria-hidden="true">
                <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
              </div>
              <p class="cc-empty__title">No connections found</p>
              <p class="cc-empty__sub">No results for your current search or filter.</p>
              <button class="cc-btn-ghost" @click="clearFilters" id="clear-filters-btn">Clear filters</button>
            </div>
          </transition>
        </template>
      </div>

      <footer class="cc-footer">
        <span>{{ filteredConnections.length }} of {{ connections.length }} connections</span>
      </footer>
    </div>

    <transition name="toast">
      <div
        v-if="toast.visible"
        id="toast-notification"
        class="cc-toast"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
      >
        <svg class="cc-toast__icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>
        <span>{{ toast.message }}</span>
        <button class="cc-toast__dismiss" @click="toast.visible = false" aria-label="Dismiss">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, inject, onMounted } from 'vue'

const isDark    = inject('isDark')
const toggleDark = inject('toggleDark')

const connections  = ref([])
const isLoading    = ref(true)
const searchQuery  = ref('')
const envFilter    = ref('all')
const activeId     = ref(null)
const toast        = ref({ visible: false, message: '' })
let toastTimer     = null

const MOCK_CONNECTIONS = [
  { id: 'conn_001', nickname: 'Production AWS',  accountId: '123456789012', region: 'us-east-1',      status: 'connected',    environment: 'production'  },
  { id: 'conn_002', nickname: 'Dev Environment', accountId: '987654321098', region: 'eu-west-1',      status: 'disconnected', environment: 'development' },
  { id: 'conn_003', nickname: 'Staging Account', accountId: '456789012345', region: 'ap-southeast-1', status: 'connected',    environment: 'staging'     },
]

async function fetchConnections() {
  isLoading.value = true
  await new Promise(r => setTimeout(r, 1500))
  connections.value = MOCK_CONNECTIONS
  isLoading.value = false
}

const filteredConnections = computed(() => {
  let list = connections.value
  const q = searchQuery.value.trim().toLowerCase()
  if (q) list = list.filter(c => c.nickname.toLowerCase().includes(q))
  if (envFilter.value !== 'all') list = list.filter(c => c.environment === envFilter.value)
  return list
})

const activeNickname = computed(() =>
  connections.value.find(c => c.id === activeId.value)?.nickname ?? ''
)

function setActive(conn) {
  if (activeId.value === conn.id) return
  activeId.value = conn.id
  showToast(`${conn.nickname} set as active connection`)
}

function clearFilters() {
  searchQuery.value = ''
  envFilter.value = 'all'
}

function showToast(message) {
  clearTimeout(toastTimer)
  toast.value = { visible: true, message }
  toastTimer = setTimeout(() => { toast.value.visible = false }, 3500)
}

onMounted(fetchConnections)
</script>

<style scoped>
.cc-page {
  display: flex;
  min-height: 100vh;
  background: var(--bg-page);
}

.cc-sidebar {
  width: 220px;
  flex-shrink: 0;
  background: var(--bg-card);
  border-right: 1px solid var(--border-color);
  display: flex;
  flex-direction: column;
  padding: 0;
  position: sticky;
  top: 0;
  height: 100vh;
}

.cc-sidebar__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 20px 18px 18px;
  border-bottom: 1px solid var(--border-color);
}

.cc-built-by {
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--text-muted);
  letter-spacing: 0.01em;
}

.cc-sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 12px 10px;
  flex: 1;
}

.cc-nav-item {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 7px 10px;
  border-radius: var(--radius-md);
  font-size: 0.83rem;
  font-weight: 500;
  color: var(--text-muted);
  text-decoration: none;
  transition: all var(--transition-fast);
}
.cc-nav-item:hover {
  background: var(--bg-card-hover);
  color: var(--text-secondary);
}
.cc-nav-item--active {
  background: var(--bg-page);
  color: var(--text-primary);
}
.dark .cc-nav-item--active {
  background: rgba(255,255,255,0.05);
}

.cc-sidebar__footer {
  padding: 12px 10px;
  border-top: 1px solid var(--border-color);
}

.cc-theme-btn {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  padding: 7px 10px;
  background: none;
  border: none;
  border-radius: var(--radius-md);
  font-family: var(--font-sans);
  font-size: 0.82rem;
  font-weight: 500;
  color: var(--text-muted);
  cursor: pointer;
  transition: all var(--transition-fast);
  text-align: left;
}
.cc-theme-btn:hover {
  background: var(--bg-card-hover);
  color: var(--text-secondary);
}

.cc-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.cc-topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 28px 32px 0;
}

.cc-topbar__left {
  display: flex;
  align-items: baseline;
  gap: 12px;
}

.cc-page-title {
  font-size: 1.1rem;
  font-weight: 600;
  color: var(--text-primary);
  letter-spacing: -0.01em;
}

.cc-page-count {
  font-size: 0.8rem;
  color: var(--text-muted);
  font-weight: 400;
}

.cc-active-indicator {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--text-secondary);
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  padding: 5px 10px;
  border-radius: var(--radius-full);
}
.cc-active-indicator__dot {
  width: 6px;
  height: 6px;
  background: var(--status-green-dot);
  border-radius: 50%;
  animation: blink 2s ease-in-out infinite;
}
@keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0.3; } }

.cc-toolbar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 32px 0;
}

.cc-toolbar__right { margin-left: auto; }

.cc-search-wrap {
  position: relative;
  width: 280px;
}
.cc-search-icon {
  position: absolute;
  left: 11px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
}
.cc-search {
  width: 100%;
  height: 34px;
  padding: 0 32px 0 33px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-family: var(--font-sans);
  font-size: 0.83rem;
  color: var(--text-primary);
  outline: none;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
}
.cc-search::placeholder { color: var(--text-muted); }
.cc-search:focus {
  border-color: var(--border-focus);
  box-shadow: 0 0 0 2px rgba(113,113,122,0.15);
}
.cc-search::-webkit-search-cancel-button { display: none; }

.cc-search-clear {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  display: flex;
  align-items: center;
  justify-content: center;
  width: 18px;
  height: 18px;
  background: var(--border-color);
  border: none;
  border-radius: 50%;
  color: var(--text-muted);
  cursor: pointer;
  transition: all var(--transition-fast);
  padding: 0;
}
.cc-search-clear:hover { background: var(--text-muted); color: var(--text-primary); }

.cc-select-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.cc-select-wrap > svg:first-child {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-muted);
  pointer-events: none;
  z-index: 1;
}
.cc-select {
  height: 34px;
  padding: 0 30px 0 30px;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-family: var(--font-sans);
  font-size: 0.83rem;
  font-weight: 500;
  color: var(--text-primary);
  appearance: none;
  cursor: pointer;
  outline: none;
  transition: border-color var(--transition-fast);
}
.cc-select:focus { border-color: var(--border-focus); }
.cc-select-caret {
  position: absolute;
  right: 10px;
  top: 50%;
  transform: translateY(-50%);
  pointer-events: none;
  color: var(--text-muted);
}

.cc-table-wrap {
  margin: 20px 32px 0;
  background: var(--bg-card);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  overflow: hidden;
  flex: 1;
}

.cc-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  padding: 60px 0;
}
.cc-spinner {
  position: relative;
  width: 32px;
  height: 32px;
}
.cc-spinner__track,
.cc-spinner__fill {
  position: absolute;
  inset: 0;
  border-radius: 50%;
  border: 2px solid transparent;
}
.cc-spinner__track { border-color: var(--border-color); }
.cc-spinner__fill {
  border-top-color: var(--text-secondary);
  animation: spin 0.8s linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
.cc-loading__label {
  font-size: 0.82rem;
  color: var(--text-muted);
  font-weight: 500;
}

.cc-table-head {
  display: grid;
  grid-template-columns: 2fr 1.4fr 1.1fr 1fr 1fr 120px;
  padding: 0 20px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-page);
}
.dark .cc-table-head { background: rgba(0,0,0,0.2); }

.cc-th {
  padding: 10px 8px;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.05em;
  text-transform: uppercase;
  color: var(--text-muted);
}
.cc-th--action { text-align: right; }

.cc-table-body { display: flex; flex-direction: column; }

.cc-row {
  display: grid;
  grid-template-columns: 2fr 1.4fr 1.1fr 1fr 1fr 120px;
  align-items: center;
  padding: 0 20px;
  border-bottom: 1px solid var(--border-subtle);
  cursor: pointer;
  transition: background var(--transition-fast);
  outline: none;
  position: relative;
}
.cc-row:last-child { border-bottom: none; }
.cc-row:hover { background: var(--bg-card-hover); }
.dark .cc-row:hover { background: rgba(255,255,255,0.03); }
.cc-row:focus-visible {
  box-shadow: inset 0 0 0 2px var(--border-focus);
}
.cc-row--active {
  background: var(--active-bg);
}
.dark .cc-row--active {
  background: rgba(255,255,255,0.04);
}
.cc-row--active::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 2px;
  background: var(--text-primary);
  border-radius: 0 1px 1px 0;
}

.cc-td {
  padding: 14px 8px;
  font-size: 0.84rem;
  color: var(--text-secondary);
}
.cc-td--mono {
  font-family: var(--font-mono);
  font-size: 0.78rem;
  letter-spacing: 0.01em;
  color: var(--text-muted);
}
.cc-td--nickname {
  display: flex;
  align-items: center;
  gap: 11px;
}
.cc-td--action { text-align: right; }

.cc-conn-icon {
  width: 30px;
  height: 30px;
  border-radius: var(--radius-sm);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  flex-shrink: 0;
  text-transform: uppercase;
  border: 1px solid var(--border-color);
  color: var(--text-secondary);
  background: var(--bg-page);
}
.cc-conn-icon--production  { border-color: rgba(194,65,12,0.3);   color: var(--env-prod-text); background: var(--env-prod-bg); }
.cc-conn-icon--development { border-color: rgba(29,78,216,0.3);   color: var(--env-dev-text);  background: var(--env-dev-bg);  }
.cc-conn-icon--staging     { border-color: rgba(109,40,217,0.3);  color: var(--env-stg-text);  background: var(--env-stg-bg);  }

.cc-conn-name-group {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.cc-conn-name {
  font-size: 0.84rem;
  font-weight: 500;
  color: var(--text-primary);
}

.cc-active-chip {
  display: inline-block;
  font-size: 0.65rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--status-green-text);
  background: var(--status-green-bg);
  padding: 1px 6px;
  border-radius: var(--radius-full);
  width: fit-content;
}

.cc-status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 0.8rem;
  font-weight: 500;
  text-transform: capitalize;
}
.cc-status--connected  { color: var(--status-green-text); }
.cc-status--disconnected { color: var(--status-red-text); }

.cc-status__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}
.cc-status--connected  .cc-status__dot { background: var(--status-green-dot); }
.cc-status--disconnected .cc-status__dot { background: var(--status-red-dot); }
.cc-status--connected .cc-status__dot { animation: blink 2.5s ease-in-out infinite; }

.cc-env-tag {
  display: inline-block;
  padding: 3px 8px;
  border-radius: var(--radius-sm);
  font-size: 0.75rem;
  font-weight: 500;
  text-transform: capitalize;
}
.cc-env-tag--production  { background: var(--env-prod-bg); color: var(--env-prod-text); }
.cc-env-tag--development { background: var(--env-dev-bg);  color: var(--env-dev-text);  }
.cc-env-tag--staging     { background: var(--env-stg-bg);  color: var(--env-stg-text);  }

.cc-row-btn {
  display: inline-flex;
  align-items: center;
  padding: 5px 12px;
  background: transparent;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  white-space: nowrap;
}
.cc-row-btn:hover {
  background: var(--bg-page);
  border-color: var(--border-focus);
  color: var(--text-primary);
}
.cc-row-btn--active {
  background: var(--text-primary);
  border-color: var(--text-primary);
  color: var(--text-inverse);
  cursor: default;
}
.dark .cc-row-btn--active {
  background: var(--accent);
  border-color: var(--accent);
  color: var(--accent-fg);
}

.cc-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 8px;
  padding: 56px 20px;
}
.cc-empty__icon {
  color: var(--text-muted);
  margin-bottom: 4px;
}
.cc-empty__title {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-primary);
}
.cc-empty__sub {
  font-size: 0.82rem;
  color: var(--text-muted);
  margin-bottom: 4px;
}
.cc-btn-ghost {
  display: inline-flex;
  padding: 6px 14px;
  background: none;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 500;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all var(--transition-fast);
  margin-top: 4px;
}
.cc-btn-ghost:hover {
  border-color: var(--border-focus);
  color: var(--text-primary);
}

.cc-footer {
  padding: 14px 32px;
  font-size: 0.78rem;
  color: var(--text-muted);
  border-top: 1px solid var(--border-color);
}

.cc-toast {
  position: fixed;
  bottom: 24px;
  right: 24px;
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 11px 14px;
  background: var(--toast-bg);
  color: var(--toast-text);
  border: 1px solid rgba(255,255,255,0.06);
  border-radius: var(--radius-lg);
  font-size: 0.82rem;
  font-weight: 500;
  box-shadow: 0 8px 24px rgba(0,0,0,0.4);
  z-index: 9999;
  max-width: 360px;
}
.cc-toast__icon { color: var(--status-green-dot); flex-shrink: 0; }
.cc-toast__dismiss {
  display: flex;
  align-items: center;
  justify-content: center;
  margin-left: 4px;
  padding: 0;
  width: 18px;
  height: 18px;
  background: none;
  border: none;
  border-radius: 4px;
  color: var(--text-muted);
  cursor: pointer;
  flex-shrink: 0;
  transition: color var(--transition-fast);
}
.cc-toast__dismiss:hover { color: var(--toast-text); }

.fade-enter-active, .fade-leave-active { transition: opacity var(--transition-base); }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.row-list-enter-active { transition: all 180ms ease; }
.row-list-enter-from { opacity: 0; transform: translateY(8px); }
.row-list-leave-active { transition: all 120ms ease; position: absolute; width: 100%; }
.row-list-leave-to { opacity: 0; }

.toast-enter-active { transition: all 280ms cubic-bezier(0.16,1,0.3,1); }
.toast-leave-active { transition: all 180ms ease; }
.toast-enter-from { opacity: 0; transform: translateY(8px) scale(0.97); }
.toast-leave-to { opacity: 0; transform: translateY(4px); }

.icon-swap-enter-active, .icon-swap-leave-active { transition: all 150ms ease; }
.icon-swap-enter-from { opacity: 0; transform: scale(0.6) rotate(-30deg); }
.icon-swap-leave-to { opacity: 0; transform: scale(0.6) rotate(30deg); }

@media (max-width: 900px) {
  .cc-sidebar { display: none; }
  .cc-table-head,
  .cc-row {
    grid-template-columns: 2fr 1fr 1fr 80px;
  }
  .cc-td--mono:nth-child(2) { display: none; }
  .cc-th:nth-child(2) { display: none; }
  .cc-topbar, .cc-toolbar, .cc-table-wrap, .cc-footer { padding-left: 20px; padding-right: 20px; }
  .cc-table-wrap { margin-left: 20px; margin-right: 20px; }
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip: rect(0,0,0,0);
  white-space: nowrap;
}
</style>
