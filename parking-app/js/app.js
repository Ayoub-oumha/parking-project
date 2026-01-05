// Global variables
let map;
let markers = [];
let parkingData = [];
let selectedParking = null;
let currentFilter = 'all';

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    initMap();
    loadParkingData();
    setupEventListeners();
});

// Initialize Leaflet Map
function initMap() {
    // Center map on Nador, Morocco
    map = L.map('map').setView([35.1681, -2.9287], 13);

    // Add OpenStreetMap tiles
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
    }).addTo(map);
}

// Load parking data from JSON
async function loadParkingData() {
    try {
        showLoading(true);
        
        // Fetch data from JSON file
        const response = await fetch('./data/parkings.json');
        const data = await response.json();
        parkingData = data.parkings;

        // Render parking list and markers
        renderParkingList(parkingData);
        renderMarkers(parkingData);
        updateStats(parkingData);

        showLoading(false);
    } catch (error) {
        console.error('Error loading parking data:', error);
        showLoading(false);
        
        // If fetch fails (e.g., due to CORS), use inline data
        parkingData = getInlineData();
        renderParkingList(parkingData);
        renderMarkers(parkingData);
        updateStats(parkingData);
    }
}

// Fallback inline data if JSON fetch fails
function getInlineData() {
    return [
        {
            id: 1,
            name: "Parking Marchica",
            address: "Boulevard Marchica, Nador",
            lat: 35.1742,
            lng: -2.9280,
            totalSpots: 150,
            availableSpots: 45,
            pricePerHour: 5,
            type: "indoor",
            features: ["covered", "security", "ev-charging"],
            openHours: "24/7"
        },
        {
            id: 2,
            name: "Parking Centre Ville",
            address: "Avenue Mohammed V, Nador",
            lat: 35.1681,
            lng: -2.9330,
            totalSpots: 200,
            availableSpots: 0,
            pricePerHour: 6,
            type: "outdoor",
            features: ["open-air", "security"],
            openHours: "6:00 AM - 11:00 PM"
        },
        {
            id: 3,
            name: "Parking Gare Routière",
            address: "Gare Routière, Nador",
            lat: 35.1620,
            lng: -2.9260,
            totalSpots: 300,
            availableSpots: 120,
            pricePerHour: 3,
            type: "multi-level",
            features: ["covered", "disabled-access"],
            openHours: "24/7"
        },
        {
            id: 4,
            name: "Parking Souk El Had",
            address: "Rue Souk El Had, Nador",
            lat: 35.1705,
            lng: -2.9380,
            totalSpots: 80,
            availableSpots: 12,
            pricePerHour: 4,
            type: "outdoor",
            features: ["open-air", "security"],
            openHours: "8:00 AM - 10:00 PM"
        },
        {
            id: 5,
            name: "Parking Corniche",
            address: "Corniche de Nador",
            lat: 35.1780,
            lng: -2.9200,
            totalSpots: 500,
            availableSpots: 289,
            pricePerHour: 3,
            type: "outdoor",
            features: ["open-air", "beach-access"],
            openHours: "5:00 AM - 12:00 AM"
        },
        {
            id: 6,
            name: "Parking Hôpital Hassan II",
            address: "Avenue Hassan II, Nador",
            lat: 35.1650,
            lng: -2.9420,
            totalSpots: 250,
            availableSpots: 67,
            pricePerHour: 4,
            type: "multi-level",
            features: ["covered", "disabled-access", "emergency-access"],
            openHours: "24/7"
        },
        {
            id: 7,
            name: "Parking Stade Municipal",
            address: "Stade Municipal, Nador",
            lat: 35.1590,
            lng: -2.9350,
            totalSpots: 1000,
            availableSpots: 756,
            pricePerHour: 10,
            type: "outdoor",
            features: ["open-air", "event-parking"],
            openHours: "Event Days Only"
        },
        {
            id: 8,
            name: "Parking Aéroport Nador-Aroui",
            address: "Aéroport Nador-Aroui",
            lat: 34.9888,
            lng: -3.0282,
            totalSpots: 2000,
            availableSpots: 1245,
            pricePerHour: 5,
            type: "outdoor",
            features: ["shuttle-service", "long-term"],
            openHours: "24/7"
        },
        {
            id: 9,
            name: "Parking Faculté Nador",
            address: "Université Mohammed Premier, Nador",
            lat: 35.1550,
            lng: -2.9150,
            totalSpots: 400,
            availableSpots: 0,
            pricePerHour: 2,
            type: "outdoor",
            features: ["student-discount", "permit-required"],
            openHours: "6:00 AM - 10:00 PM"
        },
        {
            id: 10,
            name: "Parking Plage Charrana",
            address: "Plage Charrana, Nador",
            lat: 35.1850,
            lng: -2.9100,
            totalSpots: 120,
            availableSpots: 34,
            pricePerHour: 5,
            type: "outdoor",
            features: ["beach-access", "seasonal"],
            openHours: "6:00 AM - 9:00 PM"
        }
    ];
}

// Render parking list in sidebar
function renderParkingList(parkings) {
    const container = document.getElementById('parking-list');
    
    if (parkings.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <i class="fas fa-parking"></i>
                <p>No parking spots found</p>
            </div>
        `;
        return;
    }

    container.innerHTML = parkings.map(parking => {
        const availability = getAvailabilityStatus(parking);
        const fillPercentage = (parking.availableSpots / parking.totalSpots) * 100;
        
        return `
            <div class="parking-card" data-id="${parking.id}" onclick="selectParking(${parking.id})">
                <div class="parking-card-header">
                    <span class="parking-name">${parking.name}</span>
                    <span class="parking-status ${availability.class}">${availability.text}</span>
                </div>
                <div class="parking-address">
                    <i class="fas fa-map-marker-alt"></i>${parking.address}
                </div>
                <div class="parking-info">
                    <div class="parking-spots">
                        <div class="spots-bar">
                            <div class="spots-fill ${availability.class}" style="width: ${fillPercentage}%"></div>
                        </div>
                        <span class="spots-text">${parking.availableSpots}/${parking.totalSpots}</span>
                    </div>
                    <span class="parking-price">${parking.pricePerHour} DH/hr</span>
                </div>
                <div class="parking-features">
                    ${parking.features.map(f => `<span class="feature-tag">${formatFeature(f)}</span>`).join('')}
                </div>
            </div>
        `;
    }).join('');
}

// Render markers on map
function renderMarkers(parkings) {
    // Clear existing markers
    markers.forEach(marker => map.removeLayer(marker));
    markers = [];

    parkings.forEach(parking => {
        const availability = getAvailabilityStatus(parking);
        
        // Create custom icon
        const icon = L.divIcon({
            className: 'custom-marker',
            html: `<div class="marker-icon ${availability.class}"><i class="fas fa-parking"></i></div>`,
            iconSize: [36, 36],
            iconAnchor: [18, 36],
            popupAnchor: [0, -36]
        });

        // Create marker
        const marker = L.marker([parking.lat, parking.lng], { icon })
            .addTo(map)
            .bindPopup(createPopupContent(parking), {
                className: 'custom-popup',
                maxWidth: 300
            });

        // Add click event
        marker.on('click', () => {
            selectParking(parking.id, false);
        });

        marker.parkingId = parking.id;
        markers.push(marker);
    });
}

// Create popup content for marker
function createPopupContent(parking) {
    const availability = getAvailabilityStatus(parking);
    
    return `
        <div class="popup-content">
            <div class="popup-header">
                <span class="popup-title">${parking.name}</span>
                <span class="parking-status ${availability.class}">${availability.text}</span>
            </div>
            <div class="popup-info">
                <p><i class="fas fa-map-marker-alt"></i> ${parking.address}</p>
                <p><i class="fas fa-clock"></i> ${parking.openHours}</p>
                <p><i class="fas fa-coins"></i> ${parking.pricePerHour} DH per hour</p>
                <p><i class="fas fa-building"></i> ${parking.type.charAt(0).toUpperCase() + parking.type.slice(1)}</p>
            </div>
            <div class="popup-spots">
                <div class="popup-spots-number">${parking.availableSpots}</div>
                <div class="popup-spots-label">Available Spots</div>
            </div>
            <button class="popup-btn" ${parking.availableSpots === 0 ? 'disabled' : ''} onclick="reserveSpot(${parking.id})">
                ${parking.availableSpots === 0 ? 'No Spots Available' : 'Reserve a Spot'}
            </button>
        </div>
    `;
}

// Get availability status
function getAvailabilityStatus(parking) {
    const percentage = (parking.availableSpots / parking.totalSpots) * 100;
    
    if (parking.availableSpots === 0) {
        return { text: 'Full', class: 'full' };
    } else if (percentage <= 20) {
        return { text: 'Limited', class: 'limited' };
    } else {
        return { text: 'Available', class: 'available' };
    }
}

// Format feature name
function formatFeature(feature) {
    return feature.split('-').map(word => 
        word.charAt(0).toUpperCase() + word.slice(1)
    ).join(' ');
}

// Select parking from list
function selectParking(id, centerMap = true) {
    selectedParking = id;
    
    // Update card selection
    document.querySelectorAll('.parking-card').forEach(card => {
        card.classList.remove('selected');
        if (parseInt(card.dataset.id) === id) {
            card.classList.add('selected');
            card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
    });

    // Find and open marker popup
    const parking = parkingData.find(p => p.id === id);
    if (parking && centerMap) {
        map.setView([parking.lat, parking.lng], 15);
        
        const marker = markers.find(m => m.parkingId === id);
        if (marker) {
            marker.openPopup();
        }
    }
}

// Reserve a spot (placeholder function)
function reserveSpot(id) {
    const parking = parkingData.find(p => p.id === id);
    if (parking && parking.availableSpots > 0) {
        alert(`Reservation feature coming soon!\n\nYou selected: ${parking.name}\nPrice: ${parking.pricePerHour} DH/hour\n\nThis will be connected to the backend.`);
    }
}

// Update statistics
function updateStats(parkings) {
    const totalSpots = parkings.reduce((sum, p) => sum + p.totalSpots, 0);
    const availableSpots = parkings.reduce((sum, p) => sum + p.availableSpots, 0);
    const totalParkings = parkings.length;

    document.getElementById('total-parkings').textContent = totalParkings;
    document.getElementById('available-spots').textContent = availableSpots;
    document.getElementById('total-spots').textContent = totalSpots;
}

// Filter parkings
function filterParkings(filter) {
    currentFilter = filter;
    
    // Update filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        }
    });

    let filtered = parkingData;

    switch (filter) {
        case 'available':
            filtered = parkingData.filter(p => p.availableSpots > 0);
            break;
        case 'free':
            filtered = parkingData.filter(p => p.pricePerHour <= 1.5);
            break;
        case 'covered':
            filtered = parkingData.filter(p => p.features.includes('covered'));
            break;
        case 'ev':
            filtered = parkingData.filter(p => p.features.includes('ev-charging'));
            break;
    }

    renderParkingList(filtered);
    renderMarkers(filtered);
    updateStats(filtered);
}

// Search parkings
function searchParkings() {
    const searchTerm = document.getElementById('search-input').value.toLowerCase().trim();
    
    if (!searchTerm) {
        filterParkings(currentFilter);
        return;
    }

    const filtered = parkingData.filter(p => 
        p.name.toLowerCase().includes(searchTerm) ||
        p.address.toLowerCase().includes(searchTerm) ||
        p.type.toLowerCase().includes(searchTerm)
    );

    renderParkingList(filtered);
    renderMarkers(filtered);
    updateStats(filtered);
}

// Show/hide loading
function showLoading(show) {
    const container = document.getElementById('parking-list');
    if (show) {
        container.innerHTML = `
            <div class="loading">
                <div class="spinner"></div>
            </div>
        `;
    }
}

// Setup event listeners
function setupEventListeners() {
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            filterParkings(btn.dataset.filter);
        });
    });

    // Search input
    const searchInput = document.getElementById('search-input');
    searchInput.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') {
            searchParkings();
        }
    });

    // Search button
    document.getElementById('search-btn').addEventListener('click', searchParkings);

    // Locate me button
    document.getElementById('locate-btn')?.addEventListener('click', locateUser);
}

// Locate user
function locateUser() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                map.setView([latitude, longitude], 14);
                
                // Add user marker
                L.marker([latitude, longitude], {
                    icon: L.divIcon({
                        className: 'user-marker',
                        html: '<div style="background: #4285f4; width: 16px; height: 16px; border-radius: 50%; border: 3px solid white; box-shadow: 0 2px 5px rgba(0,0,0,0.3);"></div>',
                        iconSize: [16, 16]
                    })
                }).addTo(map).bindPopup('You are here');
            },
            (error) => {
                alert('Unable to get your location. Please enable location services.');
            }
        );
    } else {
        alert('Geolocation is not supported by your browser.');
    }
}

// Simulate real-time updates (for demo purposes)
function simulateUpdates() {
    setInterval(() => {
        parkingData.forEach(parking => {
            if (Math.random() > 0.7) {
                const change = Math.floor(Math.random() * 5) - 2;
                parking.availableSpots = Math.max(0, Math.min(parking.totalSpots, parking.availableSpots + change));
            }
        });
        
        // Re-render if no filter active
        if (currentFilter === 'all') {
            renderParkingList(parkingData);
            renderMarkers(parkingData);
            updateStats(parkingData);
        }
    }, 30000); // Update every 30 seconds
}

// Start simulation after initial load
setTimeout(simulateUpdates, 5000);
