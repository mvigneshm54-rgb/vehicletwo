// App State & Data
const APP_DATA_KEY = 'smartFleetData';

let appData = {
    vehicles: [
        { id: 'V001', number: 'KA-01-AB-1234', type: 'Car', model: 'Tesla Model 3', owner: 'Company', status: 'Active', fuelType: 'Electric', mileage: '350 km/charge', serviceDate: '2026-06-15', image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?q=80&w=2071&auto=format&fit=crop' },
        { id: 'V002', number: 'MH-12-CD-5678', type: 'Truck', model: 'Volvo FH16', owner: 'Company', status: 'In Service', fuelType: 'Diesel', mileage: '4.5 km/l', serviceDate: '2026-05-20', image: 'https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?q=80&w=2070&auto=format&fit=crop' },
        { id: 'V003', number: 'DL-04-EF-9012', type: 'Van', model: 'Ford Transit', owner: 'Rented', status: 'Active', fuelType: 'Petrol', mileage: '12 km/l', serviceDate: '2026-07-01', image: 'https://images.unsplash.com/photo-1620012253295-c15cb3a6bf4f?q=80&w=1965&auto=format&fit=crop' },
        { id: 'V004', number: 'TN-09-GH-3456', type: 'Bike', model: 'Honda CB Shine', owner: 'Company', status: 'Active', fuelType: 'Petrol', mileage: '55 km/l', serviceDate: '2026-05-25', image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?q=80&w=2070&auto=format&fit=crop' }
    ],
    drivers: [
        { id: 'D001', name: 'John Doe', license: 'DL-123456789', phone: '+1 234 567 8900', status: 'Available', assignedVehicle: 'None' },
        { id: 'D002', name: 'Jane Smith', license: 'DL-987654321', phone: '+1 987 654 3210', status: 'On Trip', assignedVehicle: 'V001' }
    ],
    metrics: {
        totalFuelExpense: 45200,
        monthlyRevenue: 125000,
        pendingServices: 3
    }
};

// Initialize Local Storage
function initData() {
    const storedData = localStorage.getItem(APP_DATA_KEY);
    if (storedData) {
        appData = JSON.parse(storedData);
    } else {
        saveData();
    }
}

function saveData() {
    localStorage.setItem(APP_DATA_KEY, JSON.stringify(appData));
}

// DOM Elements
const authPage = document.getElementById('auth-page');
const mainApp = document.getElementById('main-app');
const loginForm = document.getElementById('login-form');
const contentArea = document.getElementById('content-area');
const navItems = document.querySelectorAll('.nav-item');
const themeToggle = document.getElementById('theme-toggle');
const logoutBtn = document.getElementById('logout-btn');
const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebar-overlay');

// Mobile Sidebar Toggle
function toggleSidebar() {
    if (!sidebar || !sidebarOverlay) return;
    const isOpen = sidebar.classList.contains('translate-x-0');
    if (isOpen) {
        sidebar.classList.remove('translate-x-0');
        sidebar.classList.add('-translate-x-full');
        sidebarOverlay.classList.remove('opacity-100');
        sidebarOverlay.classList.add('opacity-0');
        setTimeout(() => {
            sidebarOverlay.classList.add('hidden');
        }, 300);
    } else {
        sidebar.classList.remove('-translate-x-full');
        sidebar.classList.add('translate-x-0');
        sidebarOverlay.classList.remove('hidden');
        // Trigger reflow
        void sidebarOverlay.offsetWidth;
        sidebarOverlay.classList.remove('opacity-0');
        sidebarOverlay.classList.add('opacity-100');
    }
}

if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', toggleSidebar);
if (sidebarOverlay) sidebarOverlay.addEventListener('click', toggleSidebar);

// Theme Management
function initTheme() {
    if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
    } else {
        document.documentElement.classList.remove('dark');
    }
}

themeToggle.addEventListener('click', () => {
    document.documentElement.classList.toggle('dark');
    if (document.documentElement.classList.contains('dark')) {
        localStorage.theme = 'dark';
    } else {
        localStorage.theme = 'light';
    }
    // Re-render charts for theme change if dashboard is active
    const activeSection = document.querySelector('.nav-item.active').dataset.target;
    if(activeSection === 'dashboard') renderDashboard();
});

// Authentication
loginForm.addEventListener('submit', (e) => {
    e.preventDefault();
    // Simulate auth
    const btn = loginForm.querySelector('button');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Authenticating...';
    
    setTimeout(() => {
        authPage.classList.add('hidden');
        mainApp.classList.remove('hidden');
        renderDashboard();
        showToast('Successfully logged in', 'success');
        btn.innerHTML = originalText;
    }, 1000);
});

logoutBtn.addEventListener('click', () => {
    mainApp.classList.add('hidden');
    authPage.classList.remove('hidden');
    showToast('Logged out successfully', 'info');
});

// Navigation
navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        navItems.forEach(nav => nav.classList.remove('active'));
        item.classList.add('active');
        const target = item.dataset.target;
        loadSection(target);
        
        // Close sidebar on mobile
        if (window.innerWidth < 1024 && sidebar && sidebar.classList.contains('translate-x-0')) {
            toggleSidebar();
        }
    });
});

function loadSection(section) {
    contentArea.innerHTML = '<div class="flex items-center justify-center h-full"><i class="fa-solid fa-circle-notch fa-spin text-4xl text-cyan"></i></div>';
    
    setTimeout(() => {
        switch(section) {
            case 'dashboard': renderDashboard(); break;
            case 'vehicles': renderVehicles(); break;
            case 'drivers': renderDrivers(); break;
            case 'services': renderServices(); break;
            case 'fuel': renderFuel(); break;
            case 'bookings': renderBookings(); break;
            case 'reports': renderReports(); break;
            default: renderDashboard();
        }
    }, 300);
}

// Toast Notification
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    const icon = type === 'success' ? 'fa-check-circle text-green-500' : type === 'error' ? 'fa-exclamation-circle text-red-500' : 'fa-info-circle text-blue-500';
    
    toast.className = `glass-card flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg transform transition-all translate-x-full duration-300 pointer-events-auto`;
    toast.innerHTML = `
        <i class="fa-solid ${icon} text-xl"></i>
        <p class="text-sm font-medium text-gray-800 dark:text-white">${message}</p>
    `;
    
    container.appendChild(toast);
    
    // Animate in
    requestAnimationFrame(() => {
        toast.classList.remove('translate-x-full');
    });
    
    // Remove after 3s
    setTimeout(() => {
        toast.classList.add('translate-x-full');
        toast.classList.add('opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Chatbot Toggle
document.getElementById('chatbot-toggle').addEventListener('click', () => {
    const panel = document.getElementById('chatbot-panel');
    panel.classList.toggle('hidden');
});
document.getElementById('chatbot-close').addEventListener('click', () => {
    document.getElementById('chatbot-panel').classList.add('hidden');
});

// ---- Section Renderers ----

function renderDashboard() {
    const activeVehicles = appData.vehicles.filter(v => v.status === 'Active').length;
    const maintenanceVehicles = appData.vehicles.filter(v => v.status === 'In Service').length;
    const inactiveVehicles = appData.vehicles.length - activeVehicles - maintenanceVehicles;
    
    contentArea.innerHTML = `
        <div class="animate-fade-in space-y-6">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <h2 class="text-2xl font-bold font-poppins text-gray-800 dark:text-white">Dashboard Overview</h2>
                <div class="text-sm text-gray-500 dark:text-gray-400 font-medium bg-white dark:bg-slate-800 px-4 py-2 rounded-xl shadow-sm border border-gray-100 dark:border-slate-700" id="real-time-clock"></div>
            </div>
            
            <!-- Stats Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <!-- Stat Card 1 -->
                <div class="glass-card p-6 rounded-2xl hover-card-effect relative overflow-hidden group">
                    <div class="absolute -right-4 -top-4 w-24 h-24 bg-cyan/10 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                    <div class="flex justify-between items-start relative z-10">
                        <div>
                            <p class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Total Vehicles</p>
                            <h3 class="text-3xl font-bold text-gray-800 dark:text-white">${appData.vehicles.length}</h3>
                        </div>
                        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan to-blue-500 flex items-center justify-center text-white shadow-lg">
                            <i class="fa-solid fa-car text-xl"></i>
                        </div>
                    </div>
                    <div class="mt-4 flex items-center text-sm text-green-500 font-medium">
                        <i class="fa-solid fa-arrow-up mr-1"></i> 12% from last month
                    </div>
                </div>

                <!-- Stat Card 2 -->
                <div class="glass-card p-6 rounded-2xl hover-card-effect relative overflow-hidden group">
                    <div class="absolute -right-4 -top-4 w-24 h-24 bg-green-500/10 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                    <div class="flex justify-between items-start relative z-10">
                        <div>
                            <p class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Active Vehicles</p>
                            <h3 class="text-3xl font-bold text-gray-800 dark:text-white">${activeVehicles}</h3>
                        </div>
                        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center text-white shadow-lg">
                            <i class="fa-solid fa-truck-fast text-xl"></i>
                        </div>
                    </div>
                    <div class="mt-4 flex items-center text-sm text-green-500 font-medium">
                        <i class="fa-solid fa-check-circle mr-1"></i> All systems go
                    </div>
                </div>

                <!-- Stat Card 3 -->
                <div class="glass-card p-6 rounded-2xl hover-card-effect relative overflow-hidden group">
                    <div class="absolute -right-4 -top-4 w-24 h-24 bg-orange/10 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                    <div class="flex justify-between items-start relative z-10">
                        <div>
                            <p class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Under Service</p>
                            <h3 class="text-3xl font-bold text-gray-800 dark:text-white">${maintenanceVehicles}</h3>
                        </div>
                        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-orange to-red-500 flex items-center justify-center text-white shadow-lg">
                            <i class="fa-solid fa-screwdriver-wrench text-xl"></i>
                        </div>
                    </div>
                    <div class="mt-4 flex items-center text-sm text-red-500 font-medium">
                        <i class="fa-solid fa-triangle-exclamation mr-1"></i> Requires attention
                    </div>
                </div>

                <!-- Stat Card 4 -->
                <div class="glass-card p-6 rounded-2xl hover-card-effect relative overflow-hidden group">
                    <div class="absolute -right-4 -top-4 w-24 h-24 bg-purple-500/10 rounded-full group-hover:scale-150 transition-transform duration-500"></div>
                    <div class="flex justify-between items-start relative z-10">
                        <div>
                            <p class="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Revenue</p>
                            <h3 class="text-3xl font-bold text-gray-800 dark:text-white">$${(appData.metrics.monthlyRevenue / 1000).toFixed(1)}k</h3>
                        </div>
                        <div class="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center text-white shadow-lg">
                            <i class="fa-solid fa-wallet text-xl"></i>
                        </div>
                    </div>
                    <div class="mt-4 flex items-center text-sm text-green-500 font-medium">
                        <i class="fa-solid fa-arrow-up mr-1"></i> 8.5% increase
                    </div>
                </div>
            </div>

            <!-- Charts Section -->
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <!-- Bar Chart -->
                <div class="glass-card p-6 rounded-2xl lg:col-span-2">
                    <h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-4">Revenue & Expenses Analytics</h3>
                    <div class="h-72 w-full">
                        <canvas id="mainChart"></canvas>
                    </div>
                </div>
                
                <!-- Doughnut Chart -->
                <div class="glass-card p-6 rounded-2xl">
                    <h3 class="text-lg font-semibold text-gray-800 dark:text-white mb-4">Vehicle Status</h3>
                    <div class="h-64 w-full flex justify-center">
                        <canvas id="pieChart"></canvas>
                    </div>
                </div>
            </div>
            
            <!-- Recent Activity Table -->
            <div class="glass-card p-6 rounded-2xl">
                <div class="flex justify-between items-center mb-6">
                    <h3 class="text-lg font-semibold text-gray-800 dark:text-white">Recent Fleet Activity</h3>
                    <button class="text-cyan text-sm font-medium hover:underline">View All</button>
                </div>
                <div class="overflow-x-auto">
                    <table class="w-full text-left border-collapse">
                        <thead>
                            <tr class="text-gray-500 dark:text-gray-400 text-sm border-b border-gray-200 dark:border-slate-700">
                                <th class="pb-3 font-medium">Vehicle</th>
                                <th class="pb-3 font-medium">Type</th>
                                <th class="pb-3 font-medium">Status</th>
                                <th class="pb-3 font-medium">Date</th>
                                <th class="pb-3 font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody class="text-sm">
                            <tr class="border-b border-gray-100 dark:border-slate-800/50 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                                <td class="py-4 flex items-center gap-3">
                                    <img src="${appData.vehicles[0].image}" class="w-10 h-10 rounded-lg object-cover shadow-sm">
                                    <span class="font-semibold text-gray-800 dark:text-white">${appData.vehicles[0].number}</span>
                                </td>
                                <td class="py-4 text-gray-600 dark:text-gray-300">${appData.vehicles[0].type}</td>
                                <td class="py-4"><span class="status-badge status-active">Active</span></td>
                                <td class="py-4 text-gray-600 dark:text-gray-300">Today, 10:30 AM</td>
                                <td class="py-4"><button class="w-8 h-8 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-cyan hover:text-white transition-colors"><i class="fa-solid fa-eye"></i></button></td>
                            </tr>
                            <tr class="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                                <td class="py-4 flex items-center gap-3">
                                    <img src="${appData.vehicles[1].image}" class="w-10 h-10 rounded-lg object-cover shadow-sm">
                                    <span class="font-semibold text-gray-800 dark:text-white">${appData.vehicles[1].number}</span>
                                </td>
                                <td class="py-4 text-gray-600 dark:text-gray-300">${appData.vehicles[1].type}</td>
                                <td class="py-4"><span class="status-badge status-maintenance">In Service</span></td>
                                <td class="py-4 text-gray-600 dark:text-gray-300">Yesterday, 02:15 PM</td>
                                <td class="py-4"><button class="w-8 h-8 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-600 dark:text-gray-300 hover:bg-cyan hover:text-white transition-colors"><i class="fa-solid fa-eye"></i></button></td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    `;

    // Initialize Charts after DOM injection
    initCharts(activeVehicles, maintenanceVehicles, inactiveVehicles);
    
    // Update Clock
    updateClock();
}

let clockTimeout;
function updateClock() {
    clearTimeout(clockTimeout);
    const clockEl = document.getElementById('real-time-clock');
    if (!clockEl) return;
    const now = new Date();
    clockEl.innerText = now.toLocaleString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute:'2-digit' });
    clockTimeout = setTimeout(updateClock, 60000);
}

let chartInstances = [];

function initCharts(active, service, inactive) {
    // Clear old instances to prevent overlay bugs when re-rendering
    chartInstances.forEach(c => c.destroy());
    chartInstances = [];

    const isDark = document.documentElement.classList.contains('dark');
    const textColor = isDark ? '#e2e8f0' : '#475569';
    const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';

    Chart.defaults.color = textColor;
    Chart.defaults.font.family = "'Inter', sans-serif";

    // Main Bar Chart
    const ctxMain = document.getElementById('mainChart').getContext('2d');
    const mainChart = new Chart(ctxMain, {
        type: 'bar',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [
                {
                    label: 'Revenue',
                    data: [65000, 78000, 82000, 95000, 110000, 125000],
                    backgroundColor: '#06b6d4',
                    borderRadius: 6,
                },
                {
                    label: 'Expenses',
                    data: [45000, 52000, 48000, 61000, 59000, 68000],
                    backgroundColor: '#f97316',
                    borderRadius: 6,
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'top' } },
            scales: {
                y: { grid: { color: gridColor }, beginAtZero: true },
                x: { grid: { display: false } }
            }
        }
    });

    // Pie Chart
    const ctxPie = document.getElementById('pieChart').getContext('2d');
    const pieChart = new Chart(ctxPie, {
        type: 'doughnut',
        data: {
            labels: ['Active', 'In Service', 'Inactive'],
            datasets: [{
                data: [active, service, inactive || 0],
                backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
                borderWidth: 0,
                hoverOffset: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: { position: 'bottom' }
            }
        }
    });

    chartInstances.push(mainChart, pieChart);
}

function renderVehicles() {
    let html = `
        <div class="animate-fade-in space-y-6">
            <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div>
                    <h2 class="text-2xl font-bold font-poppins text-gray-800 dark:text-white">Vehicle Fleet</h2>
                    <p class="text-sm text-gray-500 dark:text-gray-400">Manage and track your vehicles</p>
                </div>
                <div class="flex gap-3">
                    <button class="px-4 py-2 bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl text-gray-600 dark:text-gray-300 shadow-sm hover:bg-gray-50 dark:hover:bg-slate-700 transition-colors flex items-center gap-2 font-medium">
                        <i class="fa-solid fa-filter"></i> Filter
                    </button>
                    <button class="px-4 py-2 bg-gradient-to-r from-cyan to-blue-600 text-white rounded-xl shadow-lg hover:shadow-cyan/30 transform transition-all hover:-translate-y-0.5 flex items-center gap-2 font-medium">
                        <i class="fa-solid fa-plus"></i> Add Vehicle
                    </button>
                </div>
            </div>

            <!-- Vehicle Grid -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
    `;

    appData.vehicles.forEach(vehicle => {
        let statusClass = vehicle.status === 'Active' ? 'status-active' : (vehicle.status === 'In Service' ? 'status-maintenance' : 'status-inactive');
        html += `
            <div class="glass-card rounded-2xl overflow-hidden hover-card-effect flex flex-col group/card">
                <div class="relative h-48 overflow-hidden group">
                    <img src="${vehicle.image}" alt="${vehicle.model}" class="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500">
                    <div class="absolute inset-0 bg-gradient-to-t from-darkblue/90 via-darkblue/20 to-transparent opacity-60 group-hover:opacity-80 transition-opacity"></div>
                    <div class="absolute top-3 right-3">
                        <span class="status-badge ${statusClass} backdrop-blur-md bg-opacity-90 shadow-sm">${vehicle.status}</span>
                    </div>
                    <div class="absolute bottom-0 left-0 right-0 p-4 translate-y-2 group-hover:translate-y-0 transition-transform">
                        <h3 class="text-white font-bold font-poppins text-lg truncate drop-shadow-md">${vehicle.model}</h3>
                        <p class="text-gray-200 text-xs font-medium drop-shadow-md">${vehicle.number}</p>
                    </div>
                </div>
                <div class="p-5 flex-1 flex flex-col">
                    <div class="grid grid-cols-2 gap-3 mb-4 text-sm">
                        <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <div class="w-6 h-6 rounded-md bg-cyan/10 flex items-center justify-center text-cyan"><i class="fa-solid fa-car-side text-xs"></i></div> ${vehicle.type}
                        </div>
                        <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <div class="w-6 h-6 rounded-md bg-orange/10 flex items-center justify-center text-orange"><i class="fa-solid fa-gas-pump text-xs"></i></div> ${vehicle.fuelType}
                        </div>
                        <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <div class="w-6 h-6 rounded-md bg-purple-500/10 flex items-center justify-center text-purple-500"><i class="fa-solid fa-gauge text-xs"></i></div> ${vehicle.mileage}
                        </div>
                        <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <div class="w-6 h-6 rounded-md bg-green-500/10 flex items-center justify-center text-green-500"><i class="fa-solid fa-calendar-check text-xs"></i></div> ${new Date(vehicle.serviceDate).toLocaleDateString('en-US',{month:'short', day:'numeric'})}
                        </div>
                    </div>
                    <div class="mt-auto pt-4 border-t border-gray-100 dark:border-slate-700/50 flex justify-between items-center">
                        <div class="flex gap-2">
                            <button class="w-8 h-8 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-500 hover:text-cyan hover:bg-cyan/10 transition-colors" title="Edit"><i class="fa-solid fa-pen-to-square text-sm"></i></button>
                            <button class="w-8 h-8 rounded-lg bg-gray-100 dark:bg-slate-700 text-gray-500 hover:text-red-500 hover:bg-red-500/10 transition-colors" title="Delete"><i class="fa-solid fa-trash-can text-sm"></i></button>
                        </div>
                        <button class="text-cyan font-medium text-sm hover:underline flex items-center gap-1 group-hover/card:text-blue-500">Details <i class="fa-solid fa-arrow-right text-xs"></i></button>
                    </div>
                </div>
            </div>
        `;
    });

    html += `</div></div>`;
    contentArea.innerHTML = html;
}

// Render other placeholder pages elegantly
function renderDrivers() {
    contentArea.innerHTML = `
        <div class="animate-fade-in space-y-6">
            <h2 class="text-2xl font-bold font-poppins text-gray-800 dark:text-white">Driver Management</h2>
            <div class="glass-card p-12 rounded-2xl text-center flex flex-col items-center justify-center min-h-[400px]">
                <div class="w-24 h-24 bg-cyan/10 rounded-full flex items-center justify-center mb-6">
                    <i class="fa-solid fa-id-card text-5xl text-cyan"></i>
                </div>
                <h3 class="text-2xl font-bold text-gray-800 dark:text-white mb-2">Driver Directory</h3>
                <p class="text-gray-500 dark:text-gray-400 max-w-md mx-auto">Manage driver profiles, licenses, contact information, and vehicle assignments from this centralized dashboard.</p>
                <button class="mt-8 px-6 py-3 bg-gradient-to-r from-cyan to-blue-600 text-white rounded-xl shadow-lg hover:shadow-cyan/30 transform transition-all hover:-translate-y-0.5 font-medium flex items-center gap-2">
                    <i class="fa-solid fa-plus"></i> Add New Driver
                </button>
            </div>
        </div>
    `;
}

function renderServices() {
    contentArea.innerHTML = `
        <div class="animate-fade-in space-y-6">
            <h2 class="text-2xl font-bold font-poppins text-gray-800 dark:text-white">Service & Maintenance</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <!-- Alerts Card -->
                <div class="glass-card p-6 rounded-2xl border-l-4 border-l-red-500 lg:col-span-1">
                    <div class="flex items-center gap-3 mb-6">
                        <div class="w-10 h-10 rounded-full bg-red-100 dark:bg-red-500/20 flex items-center justify-center text-red-500">
                            <i class="fa-solid fa-bell"></i>
                        </div>
                        <h4 class="font-bold text-gray-800 dark:text-white text-lg">Alerts & Reminders</h4>
                    </div>
                    <ul class="space-y-4">
                        <li class="p-3 bg-red-50 dark:bg-red-500/10 rounded-xl border border-red-100 dark:border-red-500/20">
                            <div class="flex justify-between items-start">
                                <div>
                                    <span class="font-semibold text-gray-800 dark:text-white block">Volvo FH16</span>
                                    <span class="text-xs text-gray-500">MH-12-CD-5678</span>
                                </div>
                                <span class="text-xs font-bold text-red-500 bg-white dark:bg-slate-800 px-2 py-1 rounded-md shadow-sm">Overdue</span>
                            </div>
                            <p class="text-sm mt-2 text-gray-600 dark:text-gray-300"><i class="fa-solid fa-oil-can text-red-400 mr-1"></i> Oil Change</p>
                        </li>
                        <li class="p-3 bg-orange/5 dark:bg-orange/10 rounded-xl border border-orange/20">
                            <div class="flex justify-between items-start">
                                <div>
                                    <span class="font-semibold text-gray-800 dark:text-white block">Honda CB Shine</span>
                                    <span class="text-xs text-gray-500">TN-09-GH-3456</span>
                                </div>
                                <span class="text-xs font-bold text-orange bg-white dark:bg-slate-800 px-2 py-1 rounded-md shadow-sm">In 2 days</span>
                            </div>
                            <p class="text-sm mt-2 text-gray-600 dark:text-gray-300"><i class="fa-solid fa-gear text-orange mr-1"></i> General Service</p>
                        </li>
                    </ul>
                </div>
                
                <!-- History -->
                <div class="glass-card p-6 rounded-2xl lg:col-span-2">
                    <div class="flex justify-between items-center mb-6">
                        <h4 class="font-bold text-gray-800 dark:text-white text-lg">Recent Maintenance History</h4>
                        <button class="text-cyan text-sm font-medium hover:underline">View All</button>
                    </div>
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse">
                            <thead>
                                <tr class="text-gray-500 dark:text-gray-400 text-sm border-b border-gray-200 dark:border-slate-700">
                                    <th class="pb-3 font-medium">Date</th>
                                    <th class="pb-3 font-medium">Vehicle</th>
                                    <th class="pb-3 font-medium">Service Type</th>
                                    <th class="pb-3 font-medium">Cost</th>
                                </tr>
                            </thead>
                            <tbody class="text-sm">
                                <tr class="border-b border-gray-100 dark:border-slate-800/50">
                                    <td class="py-4 text-gray-600 dark:text-gray-300">12 May 2026</td>
                                    <td class="py-4 font-medium text-gray-800 dark:text-white">Tesla Model 3</td>
                                    <td class="py-4 text-gray-600 dark:text-gray-300">Battery Diagnostics</td>
                                    <td class="py-4 font-semibold text-gray-800 dark:text-white">$150.00</td>
                                </tr>
                                <tr>
                                    <td class="py-4 text-gray-600 dark:text-gray-300">05 May 2026</td>
                                    <td class="py-4 font-medium text-gray-800 dark:text-white">Ford Transit</td>
                                    <td class="py-4 text-gray-600 dark:text-gray-300">Tire Replacement</td>
                                    <td class="py-4 font-semibold text-gray-800 dark:text-white">$320.00</td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function renderFuel() {
    contentArea.innerHTML = `
        <div class="animate-fade-in space-y-6">
            <h2 class="text-2xl font-bold font-poppins text-gray-800 dark:text-white">Fuel Management</h2>
            
            <div class="glass-card p-8 rounded-2xl flex items-center justify-center min-h-[300px] bg-[url('https://images.unsplash.com/photo-1605335038337-37c22e4d084c?q=80&w=2070&auto=format&fit=crop')] bg-cover bg-center relative overflow-hidden group">
                <div class="absolute inset-0 bg-darkblue/80 backdrop-blur-sm group-hover:backdrop-blur-md transition-all"></div>
                <div class="relative z-10 text-center transform group-hover:scale-105 transition-transform duration-500">
                    <div class="w-20 h-20 bg-cyan/20 rounded-full flex items-center justify-center mx-auto mb-4 border border-cyan/30">
                        <i class="fa-solid fa-gas-pump text-4xl text-cyan"></i>
                    </div>
                    <h3 class="text-2xl font-bold text-white mb-2">Total Fuel Expense</h3>
                    <p class="text-cyan text-5xl font-bold tracking-tight">$45,200</p>
                    <p class="text-gray-300 mt-2 font-medium bg-white/10 px-4 py-1 rounded-full inline-block backdrop-blur-md">This Month</p>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div class="glass-card p-6 rounded-2xl text-center">
                    <h4 class="text-gray-500 dark:text-gray-400 text-sm font-medium mb-2">Total Consumed</h4>
                    <p class="text-3xl font-bold text-gray-800 dark:text-white">12,450 L</p>
                </div>
                <div class="glass-card p-6 rounded-2xl text-center">
                    <h4 class="text-gray-500 dark:text-gray-400 text-sm font-medium mb-2">Avg. Cost / Liter</h4>
                    <p class="text-3xl font-bold text-gray-800 dark:text-white">$3.63</p>
                </div>
                <div class="glass-card p-6 rounded-2xl text-center">
                    <h4 class="text-gray-500 dark:text-gray-400 text-sm font-medium mb-2">Top Consumer</h4>
                    <p class="text-xl font-bold text-gray-800 dark:text-white mt-2">Volvo FH16</p>
                    <p class="text-xs text-red-500 mt-1">Requires Optimization</p>
                </div>
            </div>
        </div>
    `;
}

function renderBookings() {
    contentArea.innerHTML = `
        <div class="animate-fade-in space-y-6">
            <div class="flex justify-between items-center">
                <h2 class="text-2xl font-bold font-poppins text-gray-800 dark:text-white">Bookings & Rentals</h2>
                <button class="px-5 py-2.5 bg-gradient-to-r from-cyan to-blue-600 text-white rounded-xl shadow-lg hover:shadow-cyan/30 transform transition-all hover:-translate-y-0.5 font-medium flex items-center gap-2">
                    <i class="fa-solid fa-calendar-plus"></i> New Booking
                </button>
            </div>
            <div class="glass-card rounded-2xl overflow-hidden min-h-[400px] flex items-center justify-center border-dashed border-2 border-gray-200 dark:border-slate-700 bg-transparent">
                <div class="text-center">
                    <div class="w-20 h-20 bg-gray-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                        <i class="fa-solid fa-calendar-xmark text-3xl text-gray-400"></i>
                    </div>
                    <h3 class="text-xl font-bold text-gray-700 dark:text-gray-200 mb-2">No Active Bookings</h3>
                    <p class="text-gray-500 max-w-sm mx-auto">There are currently no active bookings or rentals for today. Click the button above to create a new reservation.</p>
                </div>
            </div>
        </div>
    `;
}

function renderReports() {
    contentArea.innerHTML = `
        <div class="animate-fade-in space-y-6">
            <h2 class="text-2xl font-bold font-poppins text-gray-800 dark:text-white">System Reports</h2>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <!-- Report Card 1 -->
                <div class="glass-card p-6 rounded-2xl hover-card-effect cursor-pointer text-center group">
                    <div class="w-16 h-16 bg-red-50 dark:bg-red-500/10 text-red-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all">
                        <i class="fa-solid fa-file-pdf text-2xl"></i>
                    </div>
                    <h3 class="font-bold text-gray-800 dark:text-white">Financial Invoices</h3>
                    <p class="text-xs text-gray-500 mt-2 line-clamp-2">Generate and download monthly financial PDFs.</p>
                </div>
                
                <!-- Report Card 2 -->
                <div class="glass-card p-6 rounded-2xl hover-card-effect cursor-pointer text-center group">
                    <div class="w-16 h-16 bg-green-50 dark:bg-green-500/10 text-green-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all">
                        <i class="fa-solid fa-file-excel text-2xl"></i>
                    </div>
                    <h3 class="font-bold text-gray-800 dark:text-white">Vehicle Usage</h3>
                    <p class="text-xs text-gray-500 mt-2 line-clamp-2">Export comprehensive vehicle usage to Excel.</p>
                </div>

                <!-- Report Card 3 -->
                <div class="glass-card p-6 rounded-2xl hover-card-effect cursor-pointer text-center group">
                    <div class="w-16 h-16 bg-purple-50 dark:bg-purple-500/10 text-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:-rotate-3 transition-all">
                        <i class="fa-solid fa-chart-line text-2xl"></i>
                    </div>
                    <h3 class="font-bold text-gray-800 dark:text-white">Performance</h3>
                    <p class="text-xs text-gray-500 mt-2 line-clamp-2">Detailed analytics on fleet performance.</p>
                </div>

                <!-- Report Card 4 -->
                <div class="glass-card p-6 rounded-2xl hover-card-effect cursor-pointer text-center group">
                    <div class="w-16 h-16 bg-orange/10 text-orange rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:scale-110 group-hover:-rotate-3 transition-all">
                        <i class="fa-solid fa-users text-2xl"></i>
                    </div>
                    <h3 class="font-bold text-gray-800 dark:text-white">Driver Activity</h3>
                    <p class="text-xs text-gray-500 mt-2 line-clamp-2">Log of driver assignments and working hours.</p>
                </div>
            </div>
        </div>
    `;
}

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    initData();
    initTheme();
});
