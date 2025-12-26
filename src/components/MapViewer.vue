<template>
    <section class="map-section">
        <!-- Signup Modal -->
        <SignupForm v-if="showSignup" @close="showSignup = false" />

        <!-- Back Button - Hidden when sidebar is open or in admin mode -->
        <button v-if="!showTrailsList && !isAdminMode" @click="goBack" class="back-button">
            <i class="ph ph-arrow-left"></i>
            Back
        </button>

        <!-- Dark/Light Mode Toggle Button - Hidden in admin mode -->
        <button v-if="!isAdminMode" @click="toggleDarkMode" class="theme-toggle-btn"
            :title="isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'">
            <i :class="isDarkMode ? 'ph ph-sun' : 'ph ph-moon'"></i>
        </button>

        <!-- Search & Filter Panel - Hidden in admin mode -->
        <div v-if="!searchPanelCollapsed && !isAdminMode" class="search-filter-panel">
            <div class="search-container">
                <i class="ph ph-magnifying-glass"></i>
                <input v-model="searchQuery" type="text" placeholder="Search mountains, trails, or locations..."
                    class="search-input" @input="filterTrails">
                <button v-if="searchQuery" @click="clearSearch" class="clear-search-btn">
                    <i class="ph ph-x"></i>
                </button>
                <button @click="toggleSearchPanel" class="fold-btn">
                    <i class="ph ph-caret-up"></i>
                </button>
            </div>

            <!-- Search Results Info & Filtered Mountains List -->
            <div v-if="searchQuery" class="search-results-container">
                <div class="search-info">
                    Found {{ filteredTrails.length }} of {{ trails.length }} mountains
                </div>
                <div class="filtered-mountains-list">
                    <button v-for="mountain in filteredTrails" :key="mountain.id" @click="selectTrailAndClose(mountain)"
                        :class="{ 'active': selectedTrail?.id === mountain.id }" class="filtered-mountain-item">
                        <div class="mountain-item-header">
                            <span class="mountain-name">{{ mountain.name }}</span>
                            <span v-if="mountain.available !== 'yes'" class="unavailable-badge-small">Unavailable</span>
                            <span v-else class="available-badge-small">Available</span>
                        </div>
                        <div class="mountain-item-location">
                            <i class="ph ph-map-pin"></i>
                            {{ mountain.location }}
                        </div>
                    </button>
                    <div v-if="filteredTrails.length === 0" class="no-mountains-found">
                        No mountains match your search
                    </div>
                </div>
            </div>
        </div>

        <!-- Show Search Button When Panel is Hidden - Hidden in admin mode -->
        <button v-if="searchPanelCollapsed && !isAdminMode" @click="toggleSearchPanel" class="show-search-btn">
            <i class="ph ph-caret-down"></i>
        </button>

        <div ref="mapContainer" class="map" aria-label="Map">
            <!-- Admin Location Picker Button -->
            <button v-if="isAdminMode" @click="toggleAdminPicker" class="admin-picker-btn"
                :class="{ 'active': pickerMode }"
                :title="pickerMode ? 'Click on map to pick location' : 'Click to enable location picker'">
                <i :class="pickerMode ? 'ph-fill ph-x' : 'ph-fill ph-plus'"></i>
            </button>
        </div>

        <!-- Trails List Sidebar - Hidden in admin mode -->
        <div v-if="!isAdminMode" class="trails-sidebar" :class="{ 'show': showTrailsList }">
            <button @click="showTrailsList = false" class="sidebar-close">
                <i class="ph ph-x"></i>
            </button>
            <h3>Mountains List</h3>
            <div class="trails-list">
                <button v-for="trail in filteredTrails" :key="trail.id" @click="selectTrailFromList(trail)"
                    :class="{ 'active': selectedTrail?.id === trail.id }" class="trail-list-item">
                    <div class="trail-item-name">{{ trail.name }}</div>
                    <div class="trail-item-location">
                        <i class="ph ph-map-pin"></i>
                        {{ trail.location }}
                    </div>
                    <div class="trail-item-meta">
                        <span class="price-tag">₱{{ trail.price }}</span>
                        <span v-if="trail.available !== 'yes'" class="unavailable-badge">Unavailable</span>
                        <span v-else class="available-badge">Available</span>
                    </div>
                </button>
                <div v-if="filteredTrails.length === 0" class="no-results">
                    No mountains found matching your criteria
                </div>
            </div>
        </div>

        <!-- Toggle Sidebar Button - Hidden in admin mode -->
        <button v-if="!showTrailsList && !isAdminMode" @click="showTrailsList = true" class="toggle-sidebar-btn">
            <i class="ph ph-list"></i>
            <span>List</span>
        </button>

        <!-- 3D Model Viewer Modal -->
        <!-- Removed 3D wireframe modal -->

        <!-- Popup that appears when clicking a pin -->
        <div v-if="selectedTrail" class="trail-popup">
            <button @click="selectedTrail = null" class="popup-close">×</button>
            <h3>{{ selectedTrail.name }}</h3>
            <p class="popup-location">
                <i class="ph ph-map-pin"></i>
                {{ selectedTrail.location }}
            </p>
            <p class="popup-description">{{ selectedTrail.description }}</p>
            <div class="popup-details">
                <div class="detail-item">
                    <i class="ph ph-clock"></i>
                    <span>{{ selectedTrail.duration }}</span>
                </div>
                <div class="detail-item">
                    <i class="ph ph-mountains"></i>
                    <span>{{ selectedTrail.elevation }}</span>
                </div>
            </div>
            <div class="popup-tags">
                <span v-for="(highlight, idx) in selectedTrail.highlights" :key="idx" class="tag">
                    {{ highlight }}
                </span>
            </div>
            <div class="popup-footer">
                <div>
                    <p class="price-label">Starting at</p>
                    <p class="popup-price">₱{{ selectedTrail.price }}</p>
                </div>
                <div class="button-group">
                    <div class="button-wrapper" :class="{ 'disabled': !hasGPXFile(selectedTrail) }">
                        <button class="popup-see-trail-btn" @click="openTrailGPX(selectedTrail)"
                            :disabled="!hasGPXFile(selectedTrail)">
                            See Trail
                        </button>
                        <span class="tooltip" v-if="!hasGPXFile(selectedTrail)">See trail is not yet available on this
                            mountain</span>
                    </div>
                    <div class="button-wrapper" :class="{ 'disabled': selectedTrail.available !== 'yes' }">
                        <button class="popup-book-btn" @click="openVideoBooking(selectedTrail)"
                            :disabled="selectedTrail.available !== 'yes'">
                            Book Now
                        </button>
                        <span class="tooltip" v-if="selectedTrail.available !== 'yes'">This mountain is not yet
                            available now</span>
                    </div>
                </div>
            </div>
        </div>
    </section>
</template>

<script>
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import maplibregl from "maplibre-gl";
import { fetchMountains, getMountainImageUrl } from "../lib/supabase";
import SignupForm from "./SignupForm.vue";
import { useAuthStore } from "../stores/auth";

export default {
    name: "HikingMap",
    components: {
        SignupForm
    },
    props: {
        isAdminMode: {
            type: Boolean,
            default: false
        }
    },
    emits: ['location-selected'],
    data() {
        return {
            map: null,
            markers: [],
            selectedTrail: null,
            trails: [],
            filteredTrails: [],
            showSignup: false,
            gpxLayer: null,
            currentTrailGPX: null,
            gpxStartMarker: null,
            animatingMarker: null,
            isAnimating: false,
            currentCoordinates: [],
            gpxStartMarkers: [],
            gpxTrailSources: [],
            gpxTrailLayers: [],
            mapAudio: null,
            // New properties for search and filter
            searchQuery: '',
            selectedDifficulty: null,
            showAvailableOnly: false,
            showTrailsList: false,
            searchPanelCollapsed: false,
            pickerMode: false,
            // Trail name mapping: GPX filename -> Display name
            trailNameMap: {
                'mtapo.gpx': 'Bansalan Trail',
                'mtapo2.gpx': 'Sta Cruz Trail',
                'mtdulangdulang.gpx': 'Bol-ogan Trail',
                'mtdulangdulang2.gpx': 'Lantapan Trail',
                'mtpulag.gpx': 'Akiki Trail',
                'mtpulag2.gpx': 'Ambangeg Trail',
                'mtkitanglad.gpx': 'Intavas Trail',
                'mttabayoc.gpx': 'Tabayo lake Trail',
                'mtkalatungan.gpx': 'Mendis Trail',
                'mttimbak.gpx': 'Atok Trail',
            },
            // Dark/Light mode
            isDarkMode: false
        };
    },
    mounted() {
        this.loadTrails();

        const container = this.$refs.mapContainer;
        if (!container) return;

        this.map = new maplibregl.Map({
            container,
            attributionControl: false,
            style: {
                version: 8,
                sources: {
                    opentopo: {
                        type: "raster",
                        tiles: [
                            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
                        ],
                        tileSize: 256,
                        attribution:
                            'Map data: &copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
                    },
                },
                layers: [
                    {
                        id: "opentopo-layer",
                        type: "raster",
                        source: "opentopo",
                    },
                ],
            },
            center: [121.774, 12.8797],
            zoom: 6,
        });

        // Setup admin map picker after map is loaded if in admin mode
        if (this.isAdminMode) {
            this.map.once('load', () => {
                console.log('Map loaded in admin mode, setting up picker')
                this.setupAdminMapPicker()
            })
        }

        window.addEventListener("resize", this.onResize);

        // Initialize and play background music
        this.initializeMapMusic();
    },
    beforeUnmount() {
        window.removeEventListener("resize", this.onResize);
        // Stop and clean up background music
        if (this.mapAudio) {
            this.mapAudio.pause();
            this.mapAudio = null;
        }
        this.markers.forEach(marker => marker.remove());
        if (this.map) {
            this.map.remove();
            this.map = null;
        }
    },
    methods: {
        async loadTrails() {
            try {
                this.trails = await fetchMountains()
                this.filteredTrails = [...this.trails]; // Initialize filtered trails
                console.log('Trails loaded from Supabase:', this.trails);
                // Add markers after trails are loaded
                if (this.map && this.map.isStyleLoaded()) {
                    this.addMarkers()
                    this.autoZoomToSelectedMountain()
                } else if (this.map) {
                    // Wait for map to be ready if it's not yet
                    this.map.once('load', () => {
                        this.addMarkers()
                        this.autoZoomToSelectedMountain()
                    })
                }
            } catch (err) {
                console.error('Failed to load trails:', err)
            }
        },
        autoZoomToSelectedMountain() {
            // Check if there's a selected mountain in sessionStorage
            const selectedMountainData = sessionStorage.getItem('selectedMountain');
            if (selectedMountainData) {
                try {
                    const mountain = JSON.parse(selectedMountainData);
                    console.log('Auto-zooming to selected mountain:', mountain);

                    if (mountain.coordinates) {
                        // Zoom to the mountain location with a good zoom level
                        this.map.flyTo({
                            center: mountain.coordinates,
                            zoom: 10,
                            duration: 1500,
                        });
                    }

                    // Clear the sessionStorage after using it
                    sessionStorage.removeItem('selectedMountain');
                } catch (err) {
                    console.error('Failed to parse selected mountain data:', err);
                }
            }
        },
        initializeMapMusic() {
            // Create and initialize background music for the map
            this.mapAudio = new Audio('/music/musicformap.mp3');
            this.mapAudio.loop = true;
            this.mapAudio.volume = 0.5; // Set volume to 50%

            // Play the music
            this.mapAudio.play().catch(err => {
                console.warn('Could not autoplay background music:', err);
                // This is normal - many browsers require user interaction before playing audio
            });

            console.log('Map background music initialized');
        },
        addMarkers() {
            this.trails.forEach(trail => {
                // Skip if coordinates are missing or invalid
                if (!trail.coordinates) {
                    console.warn(`Missing coordinates for ${trail.name}`, trail);
                    return;
                }

                // Ensure coordinates is an array [lng, lat]
                let coords = trail.coordinates;
                if (typeof coords === 'string') {
                    try {
                        coords = JSON.parse(coords);
                    } catch (e) {
                        console.error(`Invalid coordinates format for ${trail.name}:`, coords);
                        return;
                    }
                }

                if (!Array.isArray(coords) || coords.length !== 2) {
                    console.error(`Invalid coordinates array for ${trail.name}:`, coords);
                    return;
                }

                // Create a custom marker element
                const el = document.createElement('div');
                el.className = 'custom-marker';

                // Get difficulty color
                let ringColor = '#10b981'; // default green
                if (trail.difficulty === 'Difficult' || trail.difficulty === 'Hard') {
                    ringColor = '#ef4444'; // red
                } else if (trail.difficulty.includes('Moderate')) {
                    ringColor = '#f59e0b'; // orange/yellow
                } else if (trail.difficulty === 'Easy') {
                    ringColor = '#10b981'; // green
                }

                // Minimal Life360-style pin with circular image inside the ring
                // image is taken from trail.image and converted to public URL
                const imageUrl = getMountainImageUrl(trail.image)
                el.innerHTML = `
            <div class="marker-pin" style="--ring-color: ${ringColor}">
                <div class="marker-circle">
                    <img src="${imageUrl}" alt="${trail.name}" />
                </div>
            </div>
        `;

                // Create the marker
                const marker = new maplibregl.Marker({
                    element: el,
                    anchor: 'bottom'
                })
                    .setLngLat(coords)
                    .addTo(this.map);

                console.log(`Marker added for ${trail.name} at`, coords);

                // Add click event to marker
                el.addEventListener('click', () => {
                    this.onMarkerClick(trail);
                });

                this.markers.push(marker);
            });
        },
        openVideoBooking(trail) {
            // Check if user is logged in
            const userEmail = localStorage.getItem("userEmail");

            if (!userEmail) {
                // Not logged in - show signup form
                this.showSignup = true;
                return;
            }

            // User is logged in - proceed with booking
            // Zoom in, then navigate to the booking overlay route while passing the trail object in history state
            if (this.map) {
                const currentZoom = this.map.getZoom();
                const targetZoom = Math.min(Math.max(currentZoom + 1, 8), 14);
                this.map.flyTo({ center: trail.coordinates, zoom: targetZoom, duration: 800 });
            }

            // Wait for the zoom to complete slightly, then navigate and pass mountain data
            setTimeout(() => {
                // Store mountain data in sessionStorage for BookingOverlay to access
                sessionStorage.setItem('selectedMountain', JSON.stringify(trail));
                console.log('📤 Mountain data stored in sessionStorage:', trail);
                // Navigate to booking page
                this.$router.push({ name: 'booking', params: { id: trail.id } });
            }, 850);
        },
        // labels always visible now; no zoom-based toggling
        onMarkerClick(trail) {
            // Clear any existing GPX trail and marker
            this.clearGPXTrail();

            this.selectedTrail = trail;

            // Fly to the selected location
            this.map.flyTo({
                center: trail.coordinates,
                zoom: 10,
                duration: 1500,
            });
        },
        goBack() {
            // Check if user is logged in
            const userEmail = localStorage.getItem('userEmail');
            if (userEmail) {
                // If logged in, go to dashboard
                this.$router.push('/dashboard');
            } else {
                // If not logged in, go back to GlobeViewer
                this.$router.push('/');
            }
        },
        onResize() {
            if (this.map) this.map.resize();
        },
        openTrailGPX(trail) {
            // Close the popup
            this.selectedTrail = null;

            // Zoom in to the mountain (zoom level 10 instead of 12)
            this.map.flyTo({
                center: trail.coordinates,
                zoom: 5,
                duration: 1200,
            });

            // Generate GPX filename dynamically from trail name
            // Example: "Mt. Apo" → "mtapo.gpx", "Mt. Pulag" → "mtpulag.gpx"
            const gpxFileName = this.getGPXFileName(trail.name);
            const baseFileName = gpxFileName.replace('.gpx', '');

            console.log(`Loading GPX files for "${trail.name}"`);

            // Load and display all GPX files for this mountain
            this.loadAllTrailsForMountain(trail.name, baseFileName);
        },

        getGPXFileName(trailName) {
            // Convert trail name to GPX filename
            // "Mt. Apo" → "mtapo.gpx"
            // "Mt. Dulang-Dulang" → "mtdulangdulang.gpx"
            // "Mt. Kitanglad" → "mtkitanglad.gpx"
            const fileName = trailName
                .toLowerCase()                    // lowercase
                .replace(/mt\.\s+/g, 'mt')       // "Mt. " → "mt"
                .replace(/\s+/g, '')              // remove all spaces
                .replace(/[^a-z0-9]/g, '')        // remove special chars except hyphen in numbers
                + '.gpx';

            return fileName;
        },

        getTrailDisplayName(gpxFileName) {
            // Get custom display name from mapping, or fallback to filename without .gpx
            return this.trailNameMap[gpxFileName] || gpxFileName.replace('.gpx', '');
        },

        hasGPXFile(trail) {
            if (!trail) return false;
            // Check if the trail name matches any known GPX files
            const gpxFileName = this.getGPXFileName(trail.name);
            const knownGPXFiles = ['mtapo.gpx', 'mtapo2.gpx', 'mtdulangdulang.gpx', 'mtdulangdulang2.gpx', 'mtpulag.gpx', 'mtpulag2.gpx', 'mtkitanglad.gpx', 'mttabayoc.gpx', 'mtkalatungan.gpx', 'mttimbak.gpx',];
            return knownGPXFiles.includes(gpxFileName);
        },

        setupAdminMapPicker() {
            // Add click handler for admin mode to pick locations
            if (!this.isAdminMode) {
                console.log('Not in admin mode, skipping map picker setup')
                return
            }

            console.log('Setting up admin map picker')

            // Add map click handler
            this.map.on('click', (e) => {
                if (this.pickerMode && this.isAdminMode) {
                    const { lng, lat } = e.lngLat
                    console.log('Location picked:', lng, lat)
                    this.getLocationName(lat, lng).then(locationName => {
                        console.log('Location name:', locationName)
                        this.$emit('location-selected', {
                            coordinates: [lng, lat],
                            location: locationName
                        })
                    })
                }
            })
        },

        toggleAdminPicker() {
            this.pickerMode = !this.pickerMode
            this.map.getCanvas().style.cursor = this.pickerMode ? 'crosshair' : 'grab'
            console.log('Picker mode toggled:', this.pickerMode)
        },

        async getLocationName(lat, lng) {
            try {
                // Use Nominatim (OpenStreetMap) for reverse geocoding
                const response = await fetch(
                    `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`
                )
                const data = await response.json()

                if (data.address) {
                    const locationParts = []
                    if (data.address.village) locationParts.push(data.address.village)
                    if (data.address.town) locationParts.push(data.address.town)
                    if (data.address.county) locationParts.push(data.address.county)
                    if (data.address.province) locationParts.push(data.address.province)

                    return locationParts.join(', ') || data.address.name || 'Unknown Location'
                }
            } catch (error) {
                console.error('Error getting location name:', error)
                return `${lat.toFixed(4)}, ${lng.toFixed(4)}`
            }
        },

        toggleDarkMode() {
            this.isDarkMode = !this.isDarkMode;
            this.updateMapStyle();
        },

        updateMapStyle() {
            if (!this.map) return;

            const style = this.isDarkMode ? this.getDarkMapStyle() : this.getLightMapStyle();
            this.map.setStyle(style);
        },

        getLightMapStyle() {
            return {
                version: 8,
                sources: {
                    opentopo: {
                        type: "raster",
                        tiles: [
                            "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
                        ],
                        tileSize: 256,
                        attribution:
                            'Map data: &copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a> contributors',
                    },
                },
                layers: [
                    {
                        id: "opentopo-layer",
                        type: "raster",
                        source: "opentopo",
                    },
                ],
            };
        },

        getDarkMapStyle() {
            return {
                version: 8,
                sources: {
                    "dark-tiles": {
                        type: "raster",
                        tiles: [
                            "https://tiles.stadiamaps.com/tiles/stamen_toner/{z}/{x}/{y}.png",
                        ],
                        tileSize: 256,
                        attribution:
                            'Map data: &copy; <a href="https://www.stadiamaps.com/">Stadia Maps</a>, &copy; <a href="https://www.stamen.com/">Stamen Design</a>',
                    },
                },
                layers: [
                    {
                        id: "dark-layer",
                        type: "raster",
                        source: "dark-tiles",
                    },
                ],
            };
        },

        loadAllTrailsForMountain(mountainName, baseFileName) {
            // Clear existing trails
            this.clearGPXTrail();

            // Check which GPX files exist for this mountain
            const filesToLoad = [];

            // Try to load base file (e.g., mtapo.gpx)
            filesToLoad.push(`${baseFileName}.gpx`);

            // Try to load variant files (e.g., mtapo2.gpx, mtapo3.gpx, etc.)
            for (let i = 2; i <= 5; i++) {
                filesToLoad.push(`${baseFileName}${i}.gpx`);
            }

            // Load each file
            filesToLoad.forEach((fileName, index) => {
                const gpxPath = `/gpx/${fileName}`;
                this.loadGPXOnMap(gpxPath, fileName, index);
            });
        },

        loadGPXOnMap(gpxPath, gpxFileName, trailIndex = 0) {
            // Define colors for different trails
            const trailColors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];
            const trailColor = trailColors[trailIndex % trailColors.length];

            // Get display name from mapping
            const displayName = this.getTrailDisplayName(gpxFileName);

            // Fetch and parse the GPX file
            fetch(gpxPath)
                .then(response => {
                    if (!response.ok) {
                        console.error(`Failed to load GPX: ${response.status}`);
                        return;
                    }
                    return response.text();
                })
                .then(gpxText => {
                    if (!gpxText) return;

                    // Parse GPX XML
                    const parser = new DOMParser();
                    const gpxDoc = parser.parseFromString(gpxText, 'application/xml');

                    // Check for parse errors
                    if (gpxDoc.getElementsByTagName('parsererror').length > 0) {
                        console.error('XML parse error in GPX file');
                        return;
                    }

                    // Extract track points
                    const trkpts = gpxDoc.getElementsByTagName('trkpt');
                    if (trkpts.length === 0) {
                        console.warn('No track points found in GPX');
                        return;
                    }

                    // Convert to coordinates [lng, lat]
                    const coordinates = [];
                    for (let i = 0; i < trkpts.length; i++) {
                        const lat = parseFloat(trkpts[i].getAttribute('lat'));
                        const lon = parseFloat(trkpts[i].getAttribute('lon'));

                        if (!isNaN(lat) && !isNaN(lon)) {
                            coordinates.push([lon, lat]); // MapLibre uses [lng, lat]
                        }
                    }

                    if (coordinates.length < 2) {
                        console.warn('Not enough valid coordinates in GPX');
                        return;
                    }

                    console.log(`Loaded ${coordinates.length} points from ${displayName} GPX`);

                    // Create unique source and layer IDs for this trail
                    const sourceId = `gpx-trail-${trailIndex}`;
                    const layerId = `gpx-trail-layer-${trailIndex}`;

                    // Add GeoJSON source for this trail
                    if (!this.map.getSource(sourceId)) {
                        this.map.addSource(sourceId, {
                            type: 'geojson',
                            data: {
                                type: 'Feature',
                                geometry: {
                                    type: 'LineString',
                                    coordinates: coordinates
                                }
                            }
                        });

                        // Add layer to draw the line
                        this.map.addLayer({
                            id: layerId,
                            type: 'line',
                            source: sourceId,
                            paint: {
                                'line-color': trailColor,
                                'line-width': 3,
                                'line-opacity': 0.8
                            }
                        });

                        // Store source and layer IDs for cleanup
                        this.gpxTrailSources.push(sourceId);
                        this.gpxTrailLayers.push(layerId);
                    }

                    // Add start point marker at the first coordinate
                    const startCoords = coordinates[0];
                    const startEl = document.createElement('div');
                    startEl.className = 'gpx-start-marker';
                    startEl.innerHTML = `
                        <div class="start-marker-container">
                            <div class="start-marker-label">${displayName}</div>
                            <div class="start-marker-pin">
                                <div class="start-marker-inner">
                                    <i class="ph ph-play-fill"></i>
                                </div>
                            </div>
                        </div>
                    `;

                    const marker = new maplibregl.Marker({
                        element: startEl,
                        anchor: 'bottom'
                    })
                        .setLngLat(startCoords)
                        .addTo(this.map);

                    this.gpxStartMarkers.push(marker);

                    // Add click event to start marker to play animation
                    startEl.addEventListener('click', (e) => {
                        e.stopPropagation();
                        this.playTrailAnimation(coordinates, trailIndex);
                    });

                    console.log(`Start marker added at`, startCoords);

                    // Optional: fit map to GPX bounds
                    const bounds = coordinates.reduce((bounds, coord) => {
                        return bounds.extend(coord);
                    }, new maplibregl.LngLatBounds(coordinates[0], coordinates[0]));

                    this.map.fitBounds(bounds, { padding: 50 });
                })
                .catch(err => {
                    console.error('Error loading GPX:', err);
                });
        },

        playTrailAnimation(coordinates, trailIndex = 0) {
            if (this.isAnimating) return; // Prevent multiple animations
            this.isAnimating = true;

            const layerId = `gpx-trail-layer-${trailIndex}`;
            const trailColors = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6'];
            const trailColor = trailColors[trailIndex % trailColors.length];

            // Highlight the path
            if (this.map.getLayer(layerId)) {
                this.map.setPaintProperty(layerId, 'line-color', '#3b82f6');
                this.map.setPaintProperty(layerId, 'line-width', 5);
            }

            // Create animated marker
            const animMarkerEl = document.createElement('div');
            animMarkerEl.className = 'gpx-animated-marker';
            animMarkerEl.innerHTML = `
                <div class="animated-marker-dot">
                    <div class="animated-marker-pulse"></div>
                </div>
            `;

            this.animatingMarker = new maplibregl.Marker({
                element: animMarkerEl,
                anchor: 'center'
            })
                .setLngLat(coordinates[0])
                .addTo(this.map);

            // Set camera to 3D tilt (reduced from 60 to 35 degrees)
            this.map.easeTo({
                pitch: 35,
                bearing: 0,
                duration: 1000
            });

            // Animate along the path
            const totalDuration = 8000; // 8 seconds for full animation
            const startTime = Date.now();

            const animate = () => {
                const elapsed = Date.now() - startTime;
                const progress = Math.min(elapsed / totalDuration, 1);

                // Get current position along the path
                const currentIndex = Math.floor(progress * (coordinates.length - 1));
                const nextIndex = Math.min(currentIndex + 1, coordinates.length - 1);
                const segmentProgress = (progress * (coordinates.length - 1)) - currentIndex;

                const current = coordinates[currentIndex];
                const next = coordinates[nextIndex];

                // Interpolate between current and next coordinate
                const lat = current[1] + (next[1] - current[1]) * segmentProgress;
                const lng = current[0] + (next[0] - current[0]) * segmentProgress;

                // Update marker position
                this.animatingMarker.setLngLat([lng, lat]);

                // Follow camera
                this.map.easeTo({
                    center: [lng, lat],
                    duration: 0
                });

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    // Animation complete - reset the trail color
                    if (this.map.getLayer(layerId)) {
                        this.map.setPaintProperty(layerId, 'line-color', trailColor);
                        this.map.setPaintProperty(layerId, 'line-width', 3);
                    }
                    this.isAnimating = false;
                    console.log('Trail animation completed');
                }
            };

            animate();
        },

        clearGPXTrail() {
            // Stop animation if running
            this.isAnimating = false;

            // Remove animated marker
            if (this.animatingMarker) {
                this.animatingMarker.remove();
                this.animatingMarker = null;
            }

            // Reset camera to normal view
            this.map.easeTo({
                pitch: 0,
                bearing: 0,
                duration: 800
            });

            // Remove all trail layers and sources
            this.gpxTrailLayers.forEach(layerId => {
                if (this.map.getLayer(layerId)) {
                    this.map.removeLayer(layerId);
                }
            });

            this.gpxTrailSources.forEach(sourceId => {
                if (this.map.getSource(sourceId)) {
                    this.map.removeSource(sourceId);
                }
            });

            // Clear arrays
            this.gpxTrailLayers = [];
            this.gpxTrailSources = [];

            // Remove all start markers
            this.gpxStartMarkers.forEach(marker => {
                marker.remove();
            });
            this.gpxStartMarkers = [];
        },
        filterTrails() {
            this.applyFilters();
        },
        filterByDifficulty(difficulty) {
            this.selectedDifficulty = this.selectedDifficulty === difficulty ? null : difficulty;
            this.applyFilters();
        },
        toggleAvailabilityFilter() {
            this.showAvailableOnly = !this.showAvailableOnly;
            this.applyFilters();
        },
        clearSearch() {
            this.searchQuery = '';
            this.applyFilters();
        },
        toggleSearchPanel() {
            this.searchPanelCollapsed = !this.searchPanelCollapsed;
        },
        applyFilters() {
            let filtered = [...this.trails];

            // Search filter
            if (this.searchQuery.trim()) {
                const query = this.searchQuery.toLowerCase();
                filtered = filtered.filter(trail =>
                    trail.name.toLowerCase().includes(query) ||
                    trail.location.toLowerCase().includes(query) ||
                    trail.description.toLowerCase().includes(query)
                );
            }

            // Difficulty filter
            if (this.selectedDifficulty) {
                filtered = filtered.filter(trail =>
                    trail.difficulty === this.selectedDifficulty
                );
            }

            // Availability filter
            if (this.showAvailableOnly) {
                filtered = filtered.filter(trail =>
                    trail.available === 'yes'
                );
            }

            this.filteredTrails = filtered;
        },
        selectTrailFromList(trail) {
            this.selectedTrail = trail;
            if (this.map && trail.coordinates) {
                this.map.flyTo({
                    center: trail.coordinates,
                    zoom: 11,
                    duration: 1000
                });
            }
            this.showTrailsList = false;
        },
        selectTrailAndClose(mountain) {
            this.selectedTrail = mountain;
            if (this.map && mountain.coordinates) {
                this.map.flyTo({
                    center: mountain.coordinates,
                    zoom: 11,
                    duration: 1000
                });
            }
        },
    },
};
</script>

<style>
@import "https://unpkg.com/maplibre-gl@3.6.0/dist/maplibre-gl.css";
@import url('https://unpkg.com/@phosphor-icons/web@2.0.3/src/regular/style.css');
@import url('https://unpkg.com/@phosphor-icons/web@2.0.3/src/fill/style.css');

.map-section {
    position: relative;
    padding: 0;
    background: #0a0f1e;
}

.map {
    width: 100vw;
    height: 100vh;
    margin: 0;
    border-radius: 1.5rem;
    border: 1px solid rgba(16, 185, 129, 0.2);
    box-shadow: 0 0 30px rgba(16, 185, 129, 0.3), inset 0 0 30px rgba(16, 185, 129, 0.1);
    overflow: hidden;
    box-sizing: border-box;
}

/* Back Button */
.back-button {
    position: fixed;
    top: 2rem;
    left: 2rem;
    z-index: 1000;
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: white;
    padding: 0.75rem 1.5rem;
    border-radius: 9999px;
    font-weight: 600;
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: all 0.3s;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
}

.back-button:hover {
    background: rgba(16, 185, 129, 0.2);
    border-color: #10b981;
    transform: translateX(-4px);
}

.back-button i {
    font-size: 1.25rem;
}

/* Search & Filter Panel */
.search-filter-panel {
    position: fixed;
    top: 2rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1000;
    width: 90%;
    max-width: 600px;
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 1rem;
    padding: 1rem;
    box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
    animation: slideDown 0.5s ease-out;
    transition: all 0.3s ease;
}

/* Show Search Button */
.show-search-btn {
    position: fixed;
    top: 2rem;
    left: 50%;
    transform: translateX(-50%);
    z-index: 1000;
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #10b981;
    padding: 0.75rem 1rem;
    border-radius: 0.75rem;
    cursor: pointer;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: all 0.3s;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.show-search-btn:hover {
    background: rgba(16, 185, 129, 0.1);
    border-color: #10b981;
    transform: translateX(-50%) scale(1.05);
}

.show-search-btn i {
    font-size: 1.2rem;
}

@keyframes slideDown {
    from {
        opacity: 0;
        transform: translateX(-50%) translateY(-20px);
    }

    to {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
    }
}

.search-container {
    position: relative;
    margin-bottom: 1rem;
    display: flex;
    align-items: center;
}

.search-container i {
    position: absolute;
    left: 1rem;
    color: #10b981;
    font-size: 1.25rem;
    pointer-events: none;
}

.search-input {
    width: 100%;
    background: rgba(30, 41, 59, 0.8);
    border: 1px solid rgba(16, 185, 129, 0.2);
    color: #e2e8f0;
    padding: 0.75rem 2.5rem 0.75rem 3rem;
    border-radius: 0.5rem;
    font-size: 0.95rem;
    transition: all 0.3s;
}

.search-input:focus {
    outline: none;
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.1);
}

.search-input::placeholder {
    color: #64748b;
}

.clear-search-btn {
    position: absolute;
    right: 3.5rem;
    background: none;
    border: none;
    color: #94a3b8;
    cursor: pointer;
    padding: 0.5rem;
    border-radius: 0.25rem;
    transition: all 0.2s;
    display: flex;
    align-items: center;
    justify-content: center;
}

.clear-search-btn:hover {
    color: #10b981;
    background: rgba(16, 185, 129, 0.1);
}

.fold-btn {
    position: absolute;
    right: 0.5rem;
    background: none;
    border: none;
    color: #10b981;
    cursor: pointer;
    padding: 1.5rem;
    border-radius: 0.25rem;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
}

.fold-btn:hover {
    background: rgba(16, 185, 129, 0.1);
    transform: scale(1.1);
}

.fold-btn i {
    transition: transform 0.3s ease;
}

.filter-buttons {
    display: flex;
    gap: 0.5rem;
    flex-wrap: wrap;
    margin-bottom: 0.5rem;
}

.filter-btn {
    background: rgba(30, 41, 59, 0.8);
    border: 1px solid rgba(16, 185, 129, 0.2);
    color: #94a3b8;
    padding: 0.5rem 1rem;
    border-radius: 0.5rem;
    cursor: pointer;
    font-weight: 600;
    font-size: 0.85rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    transition: all 0.3s;
    white-space: nowrap;
}

.filter-btn:hover {
    border-color: rgba(16, 185, 129, 0.4);
    color: #10b981;
}

.filter-btn.active {
    background: linear-gradient(135deg, rgba(16, 185, 129, 0.3), rgba(16, 185, 129, 0.1));
    border-color: #10b981;
    color: #10b981;
}

.filter-btn.easy {
    --filter-color: #fbbf24;
}

.filter-btn.medium {
    --filter-color: #f97316;
}

.filter-btn.hard {
    --filter-color: #ef4444;
}

.filter-btn.available {
    --filter-color: #10b981;
}

.search-info {
    font-size: 0.75rem;
    color: #64748b;
    padding: 0 0.5rem;
    margin-bottom: 0.75rem;
}

.search-results-container {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    max-height: 300px;
    overflow-y: auto;
}

.filtered-mountains-list {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    max-height: 250px;
    overflow-y: auto;
    padding: 0.5rem 0;
}

.filtered-mountains-list::-webkit-scrollbar {
    width: 6px;
}

.filtered-mountains-list::-webkit-scrollbar-track {
    background: rgba(16, 185, 129, 0.1);
    border-radius: 3px;
}

.filtered-mountains-list::-webkit-scrollbar-thumb {
    background: rgba(16, 185, 129, 0.3);
    border-radius: 3px;
}

.filtered-mountains-list::-webkit-scrollbar-thumb:hover {
    background: rgba(16, 185, 129, 0.5);
}

.filtered-mountain-item {
    background: rgba(30, 41, 59, 0.6);
    border: 1px solid rgba(16, 185, 129, 0.2);
    color: #e2e8f0;
    padding: 0.75rem 0.875rem;
    border-radius: 0.5rem;
    text-align: left;
    cursor: pointer;
    transition: all 0.3s;
    display: flex;
    flex-direction: column;
    gap: 0.4rem;
}

.filtered-mountain-item:hover {
    background: rgba(16, 185, 129, 0.15);
    border-color: rgba(16, 185, 129, 0.4);
    transform: translateX(4px);
}

.filtered-mountain-item.active {
    background: rgba(16, 185, 129, 0.25);
    border-color: #10b981;
    box-shadow: 0 0 12px rgba(16, 185, 129, 0.2);
}

.mountain-item-header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    justify-content: space-between;
}

.mountain-name {
    font-weight: 600;
    color: #10b981;
    flex: 1;
}

.available-badge-small {
    background: rgba(16, 185, 129, 0.2);
    color: #10b981;
    padding: 0.2rem 0.5rem;
    border-radius: 0.25rem;
    font-weight: 600;
    font-size: 0.7rem;
}

.unavailable-badge-small {
    background: rgba(239, 68, 68, 0.2);
    color: #ef4444;
    padding: 0.2rem 0.5rem;
    border-radius: 0.25rem;
    font-weight: 600;
    font-size: 0.7rem;
}

.mountain-item-location {
    font-size: 0.8rem;
    color: #94a3b8;
    display: flex;
    align-items: center;
    gap: 0.4rem;
}

.mountain-item-location i {
    font-size: 0.9rem;
}

.no-mountains-found {
    text-align: center;
    color: #64748b;
    padding: 1rem 0.5rem;
    font-size: 0.85rem;
}

/* Trails Sidebar */
.trails-sidebar {
    position: fixed;
    left: -100%;
    top: 0;
    width: 350px;
    height: 100vh;
    background: linear-gradient(to bottom, rgba(15, 23, 42, 0.98), rgba(20, 30, 48, 0.98));
    border-right: 1px solid rgba(16, 185, 129, 0.2);
    z-index: 998;
    overflow-y: auto;
    transition: left 0.3s ease;
    box-shadow: 2px 0 20px rgba(0, 0, 0, 0.4);
}

.trails-sidebar.show {
    left: 0;
}

.sidebar-close {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: none;
    border: none;
    color: #94a3b8;
    font-size: 1.5rem;
    cursor: pointer;
    padding: 0.5rem;
    transition: all 0.2s;
}

.sidebar-close:hover {
    color: #10b981;
    transform: rotate(90deg);
}

.trails-sidebar h3 {
    color: #10b981;
    padding: 1.5rem 1.5rem 1rem;
    margin: 0;
    border-bottom: 1px solid rgba(16, 185, 129, 0.2);
    font-size: 1.1rem;
}

.trails-list {
    padding: 1rem 0;
}

.trail-list-item {
    display: block;
    width: 100%;
    background: none;
    border: none;
    border-left: 3px solid transparent;
    color: #e2e8f0;
    padding: 1rem 1.5rem;
    text-align: left;
    cursor: pointer;
    transition: all 0.3s;
    border-bottom: 1px solid rgba(16, 185, 129, 0.1);
}

.trail-list-item:hover {
    background: rgba(16, 185, 129, 0.1);
    border-left-color: #10b981;
    transform: translateX(4px);
}

.trail-list-item.active {
    background: rgba(16, 185, 129, 0.15);
    border-left-color: #10b981;
}

.trail-item-name {
    font-weight: 600;
    margin-bottom: 0.25rem;
    color: #10b981;
}

.trail-item-location {
    font-size: 0.85rem;
    color: #94a3b8;
    display: flex;
    align-items: center;
    gap: 0.5rem;
    margin-bottom: 0.5rem;
}

.trail-item-location i {
    font-size: 1rem;
}

.trail-item-meta {
    display: flex;
    gap: 0.75rem;
    flex-wrap: wrap;
    align-items: center;
}

.price-tag {
    background: rgba(59, 130, 246, 0.2);
    color: #3b82f6;
    padding: 0.25rem 0.75rem;
    border-radius: 0.25rem;
    font-weight: 600;
    font-size: 0.8rem;
}

.available-badge {
    background: rgba(16, 185, 129, 0.2);
    color: #10b981;
    padding: 0.25rem 0.75rem;
    border-radius: 0.25rem;
    font-weight: 600;
    font-size: 0.8rem;
}

.unavailable-badge {
    background: rgba(239, 68, 68, 0.2);
    color: #ef4444;
    padding: 0.25rem 0.75rem;
    border-radius: 0.25rem;
    font-weight: 600;
    font-size: 0.8rem;
}

.no-results {
    text-align: center;
    color: #64748b;
    padding: 2rem 1.5rem;
    font-size: 0.9rem;
}

/* Toggle Sidebar Button */
.toggle-sidebar-btn {
    position: fixed;
    bottom: 2rem;
    left: 2rem;
    z-index: 995;
    background: rgba(15, 23, 42, 0.95);
    backdrop-filter: blur(16px);
    border: 1px solid rgba(16, 185, 129, 0.3);
    color: #10b981;
    padding: 1rem 1.25rem;
    border-radius: 0.75rem;
    cursor: pointer;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 0.75rem;
    transition: all 0.3s;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
}

.toggle-sidebar-btn:hover {
    background: rgba(16, 185, 129, 0.1);
    border-color: #10b981;
    transform: scale(1.05);
}

/* Custom Marker Styles */
/* Custom Marker Styles - Life360 Style */
.custom-marker {
    display: block;
    width: auto;
    height: auto;
    cursor: pointer;
    transform-origin: center bottom;
    z-index: 10;
    /* ensure markers sit above map canvas */
}

.custom-marker:hover {
    transform: scale(1.05);
}

/* Minimal pin: ring with inner dot */
.marker-pin {
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

.marker-circle {
    --marker-size: 32px;
    width: var(--marker-size);
    height: var(--marker-size);
    border-radius: 50%;
    background: white;
    box-shadow: 0 6px 14px rgba(0, 0, 0, 0.25);
    position: relative;
    display: inline-block;
}

.marker-circle::before {
    /* outer colored ring */
    content: '';
    position: absolute;
    inset: -6px;
    border-radius: 50%;
    border: 3px solid var(--ring-color, rgba(16, 185, 129, 0.95));
    opacity: 1;
}

/* pointer under the pin (triangle) */
.marker-circle::after {
    content: '';
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: -6px;
    width: 0;
    height: 0;
    border-left: 6px solid transparent;
    border-right: 6px solid transparent;
    border-top: 8px solid var(--ring-color, rgba(16, 185, 129, 0.95));
}

.marker-circle img {
    width: 100%;
    height: 100%;
    border-radius: 50%;
    object-fit: cover;
    display: block;
}

/* GPX Start Marker Styles */
.gpx-start-marker {
    display: block;
    width: auto;
    height: auto;
    cursor: pointer;
    z-index: 9;
}

.start-marker-container {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
}

.start-marker-label {
    background: rgba(16, 185, 129, 0.95);
    color: white;
    padding: 4px 10px;
    border-radius: 6px;
    font-size: 12px;
    font-weight: 600;
    white-space: nowrap;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
    border: 1px solid rgba(255, 255, 255, 0.2);
}

.start-marker-pin {
    display: inline-flex;
    align-items: center;
    justify-content: center;
}

.start-marker-inner {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #10b981;
    box-shadow: 0 4px 10px rgba(16, 185, 129, 0.4);
    display: flex;
    align-items: center;
    justify-content: center;
    color: white;
    font-size: 14px;
    font-weight: 700;
    border: 2px solid white;
}

.start-marker-inner i {
    font-size: 12px;
}

/* Animated Trail Marker Styles */
.gpx-animated-marker {
    display: block;
    width: auto;
    height: auto;
    z-index: 11;
}

.animated-marker-dot {
    width: 20px;
    height: 20px;
    background: #ff6b6b;
    border-radius: 50%;
    border: 3px solid white;
    box-shadow: 0 0 10px rgba(255, 107, 107, 0.6);
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
}

.animated-marker-pulse {
    width: 6px;
    height: 6px;
    background: white;
    border-radius: 50%;
    animation: pulse 1.5s infinite;
}

@keyframes pulse {
    0% {
        transform: scale(1);
        opacity: 1;
    }

    100% {
        transform: scale(1.8);
        opacity: 0;
    }
}

/* Trail Popup Styles - Matching Landing Page Theme */
.trail-popup {
    position: fixed;
    bottom: 1rem;
    left: 50%;
    transform: translateX(-50%);
    background: linear-gradient(to bottom right, #1e293b, #0f172a);
    border: 1px solid rgba(16, 185, 129, 0.3);
    border-radius: 1rem;
    padding: 1.5rem;
    max-width: 750px;
    width: 90%;
    box-shadow: 0 20px 40px rgba(0, 0, 0, 0.5);
    z-index: 1050;
    animation: slideUp 0.4s ease-out;
    backdrop-filter: blur(16px);
    opacity: 0.95;
}

@keyframes slideUp {
    from {
        transform: translateX(-50%) translateY(100%);
        opacity: 0;
    }

    to {
        transform: translateX(-50%) translateY(0);
        opacity: 1;
    }
}

.popup-close {
    position: absolute;
    top: 1rem;
    right: 1rem;
    background: rgba(255, 255, 255, 0.1);
    border: none;
    color: rgba(255, 255, 255, 0.7);
    font-size: 1.5rem;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.2s;
    line-height: 1;
}

.popup-close:hover {
    background: rgba(255, 255, 255, 0.2);
    color: white;
}

.trail-popup h3 {
    color: white;
    font-size: 1.75rem;
    margin: 0 0 0.5rem 0;
    font-weight: 700;
}

.popup-location {
    color: #10b981;
    font-size: 0.95rem;
    margin: 0 0 1rem 0;
    display: flex;
    align-items: center;
    gap: 0.25rem;
}

.popup-location i {
    font-size: 1rem;
}

.popup-description {
    color: rgba(255, 255, 255, 0.7);
    font-size: 0.9rem;
    line-height: 1.6;
    margin-bottom: 1rem;
}

.popup-details {
    display: flex;
    gap: 1.5rem;
    margin-bottom: 1rem;
}

.detail-item {
    color: rgba(255, 255, 255, 0.6);
    font-size: 0.875rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
}

.detail-item i {
    color: #10b981;
    font-size: 1rem;
}

.popup-tags {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-bottom: 1.25rem;
}

.tag {
    background-color: rgba(16, 185, 129, 0.2);
    color: #10b981;
    font-size: 0.75rem;
    padding: 0.35rem 0.75rem;
    border-radius: 9999px;
    border: 1px solid rgba(16, 185, 129, 0.3);
}

.popup-footer {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding-top: 1.25rem;
    border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.price-label {
    color: rgba(255, 255, 255, 0.5);
    font-size: 0.75rem;
    margin-bottom: 0.25rem;
}

.popup-price {
    color: #10b981;
    font-size: 1.75rem;
    font-weight: 700;
}

.button-group {
    display: flex;
    gap: 0.75rem;
}

.popup-see-trail-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    background: rgba(16, 185, 129, 0.3);
}

.popup-see-trail-btn:disabled:hover {
    background: rgba(16, 185, 129, 0.3);
    transform: none;
}

.button-wrapper {
    position: relative;
}

.button-wrapper.disabled .popup-see-trail-btn {
    opacity: 0.5;
    cursor: not-allowed;
}

.tooltip {
    position: absolute;
    bottom: 100%;
    left: 50%;
    transform: translateX(-50%);
    background: rgba(239, 68, 68, 0.95);
    color: white;
    padding: 0.5rem 0.75rem;
    border-radius: 0.375rem;
    font-size: 0.75rem;
    white-space: nowrap;
    margin-bottom: 0.5rem;
    pointer-events: none;
    z-index: 10;
    opacity: 0;
    visibility: hidden;
    transition: opacity 0.3s ease-in-out, visibility 0.3s ease-in-out;
}

.button-wrapper.disabled:hover .tooltip {
    opacity: 1;
    visibility: visible;
}

.tooltip::after {
    content: '';
    position: absolute;
    top: 100%;
    left: 50%;
    transform: translateX(-50%);
    border: 4px solid transparent;
    border-top-color: rgba(239, 68, 68, 0.95);
}

.popup-see-trail-btn {
    background: linear-gradient(to right, #3b82f6, #2563eb);
    color: white;
    border: none;
    padding: 0.75rem 1.25rem;
    border-radius: 9999px;
    font-weight: 600;
    font-size: 0.9rem;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 4px 6px rgba(59, 130, 246, 0.3);
}

.popup-see-trail-btn:hover {
    background: linear-gradient(to right, #2563eb, #1d4ed8);
    transform: scale(1.05);
    box-shadow: 0 6px 12px rgba(59, 130, 246, 0.5);
}

.popup-book-btn {
    background: linear-gradient(to right, #10b981, #059669);
    color: white;
    border: none;
    padding: 0.75rem 1.75rem;
    border-radius: 9999px;
    font-weight: 600;
    font-size: 0.95rem;
    cursor: pointer;
    transition: all 0.2s;
    box-shadow: 0 4px 6px rgba(16, 185, 129, 0.3);
}

.popup-book-btn:hover:not(:disabled) {
    background: linear-gradient(to right, #059669, #047857);
    transform: scale(1.05);
    box-shadow: 0 6px 12px rgba(16, 185, 129, 0.5);
}

.popup-book-btn:active:not(:disabled) {
    transform: scale(0.98);
}

.popup-book-btn:disabled {
    background: linear-gradient(to right, #6b7280, #4b5563);
    color: #9ca3af;
    cursor: not-allowed;
    opacity: 0.6;
    box-shadow: none;
}

@media (max-width: 640px) {
    .back-button {
        top: 1rem;
        left: 1rem;
        padding: 0.5rem 1rem;
        font-size: 0.9rem;
    }

    .trail-popup {
        bottom: 1rem;
        max-width: 95%;
    }

    .trail-popup h3 {
        font-size: 1.5rem;
    }

    .popup-footer {
        flex-direction: column;
        gap: 1rem;
        align-items: flex-start;
    }

    .button-group {
        flex-direction: column;
        width: 100%;
    }

    .popup-see-trail-btn,
    .popup-book-btn {
        width: 100%;
    }
}

/* Theme Toggle Button */
.theme-toggle-btn {
    position: absolute;
    top: 1rem;
    right: 1rem;
    width: 44px;
    height: 44px;
    border: none;
    background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(240, 240, 240, 0.95) 100%);
    color: #333;
    border-radius: 50%;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.2rem;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    transition: all 0.3s ease;
    z-index: 1005;
}

.theme-toggle-btn:hover {
    background: linear-gradient(135deg, rgba(255, 255, 255, 1) 0%, rgba(245, 245, 245, 1) 100%);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
    transform: scale(1.1);
}

.theme-toggle-btn:active {
    transform: scale(0.95);
}

.theme-toggle-btn i {
    display: flex;
    align-items: center;
    justify-content: center;
}

/* Admin Location Picker Button */
.admin-picker-btn {
    position: absolute;
    top: 1rem;
    right: 1rem;
    width: 48px;
    height: 48px;
    padding: 0;
    background-color: #10b981;
    color: white;
    border: none;
    border-radius: 8px;
    cursor: pointer;
    z-index: 1005;
    font-size: 1.5rem;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    transition: all 0.3s ease;
}

.admin-picker-btn:hover:not(.active) {
    background-color: #059669;
    transform: scale(1.1);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.4);
}

.admin-picker-btn:active:not(.active) {
    transform: scale(0.95);
}

.admin-picker-btn.active {
    background-color: #dc2626;
}

.admin-picker-btn.active:hover {
    background-color: #b91c1c;
}

.admin-picker-btn i {
    display: flex;
    align-items: center;
    justify-content: center;
}

/* 3D Modal Styles */
/* Removed - 3D wireframe feature reverted */
</style>