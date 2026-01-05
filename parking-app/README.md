# ParkSpot - Parking Finder Application

A modern web application to find available parking spots on an interactive map.

## Features

- 🗺️ **Interactive Map**: View all parking locations on a Leaflet-powered map
- 🎨 **Color-coded Markers**: 
  - Green = Available (>20% spots)
  - Yellow = Limited (≤20% spots)
  - Red = Full
- 🔍 **Search & Filter**: Search by name/address and filter by availability, price, or features
- 📊 **Real-time Stats**: View total parking lots, available spots, and total capacity
- 📍 **Geolocation**: Find parking near your current location
- 📱 **Responsive Design**: Works on desktop and mobile devices

## Project Structure

```
parking-app/
├── index.html          # Main HTML file
├── css/
│   └── styles.css      # All styles
├── js/
│   └── app.js          # Main application logic
├── data/
│   └── parkings.json   # Fake parking data (replace with API later)
└── README.md           # This file
```

## How to Run

### Option 1: Using Live Server (Recommended)
1. Install the "Live Server" extension in VS Code
2. Right-click on `index.html` and select "Open with Live Server"

### Option 2: Using Python HTTP Server
```bash
cd parking-app
python -m http.server 8000
```
Then open http://localhost:8000 in your browser

### Option 3: Using Node.js
```bash
npx serve parking-app
```

## Data Structure

Each parking location in `parkings.json` has the following structure:

```json
{
  "id": 1,
  "name": "Central Mall Parking",
  "address": "123 Main Street",
  "lat": 48.8566,
  "lng": 2.3522,
  "totalSpots": 150,
  "availableSpots": 45,
  "pricePerHour": 2.5,
  "type": "indoor",
  "features": ["covered", "security", "ev-charging"],
  "openHours": "24/7"
}
```

## Adding Backend

When you're ready to add a backend, you'll need to:

1. **Create API Endpoints**:
   - `GET /api/parkings` - Get all parking locations
   - `GET /api/parkings/:id` - Get specific parking details
   - `POST /api/reservations` - Create a reservation
   - `PUT /api/parkings/:id/spots` - Update available spots

2. **Update `app.js`**:
   Replace the `loadParkingData()` function to fetch from your API:
   ```javascript
   async function loadParkingData() {
       const response = await fetch('http://your-api-url/api/parkings');
       const data = await response.json();
       parkingData = data;
       // ... rest of the code
   }
   ```

3. **Add WebSocket for Real-time Updates** (Optional):
   ```javascript
   const socket = new WebSocket('ws://your-api-url/ws');
   socket.onmessage = (event) => {
       const update = JSON.parse(event.data);
       // Update parking availability in real-time
   };
   ```

## Technologies Used

- **Leaflet.js** - Interactive map library
- **OpenStreetMap** - Map tiles
- **Font Awesome** - Icons
- **Vanilla JavaScript** - No frameworks needed

## Future Enhancements

- [ ] User authentication
- [ ] Reservation system
- [ ] Payment integration
- [ ] Real-time availability updates via WebSocket
- [ ] Navigation to parking location
- [ ] Parking history
- [ ] Favorite parking spots
- [ ] Price comparison

## License

MIT License - Feel free to use this project for your hackathon!
