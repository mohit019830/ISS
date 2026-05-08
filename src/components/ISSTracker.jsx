import React from 'react';
import { MapContainer, TileLayer, Marker, Polyline, Popup } from 'react-leaflet';
import L from 'leaflet';
import { useISS } from '../hooks/useISS';
import { RefreshCw, Users, Navigation, Zap } from 'lucide-react';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React-Leaflet
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const customMarkerIcon = new L.Icon({
  iconUrl: 'https://upload.wikimedia.org/wikipedia/commons/d/d0/International_Space_Station.svg',
  iconSize: [50, 50],
  iconAnchor: [25, 25],
});

const ISSTracker = () => {
  const { issData, refreshISS } = useISS();
  const { currentPosition, trajectory, speed, astrosCount, astronauts, nearestLocation } = issData;

  const polylinePositions = trajectory.map(pos => [pos.lat, pos.lng]);

  const StatCard = ({ icon: Icon, title, value, subtext }) => (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{title}</p>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {value || <div className="h-8 w-24 bg-gray-200 dark:bg-gray-700 animate-pulse rounded" />}
          </h3>
          {subtext && <p className="text-xs text-gray-400 mt-1">{subtext}</p>}
        </div>
        <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl">
          <Icon className="w-6 h-6 text-blue-500 dark:text-blue-400" />
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 pt-12 md:pt-0 pb-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">ISS Live Tracker</h1>
          <p className="text-gray-500 dark:text-gray-400">Real-time coordinates and telemetry</p>
        </div>
        <button 
          onClick={refreshISS}
          className="flex items-center space-x-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors shadow-sm"
        >
          <RefreshCw className="w-4 h-4 text-blue-500" />
          <span>Force Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          icon={Navigation} 
          title="Coordinates" 
          value={currentPosition ? `${currentPosition.lat.toFixed(4)}°, ${currentPosition.lng.toFixed(4)}°` : null} 
          subtext={`Nearest: ${nearestLocation}`}
        />
        <StatCard 
          icon={Zap} 
          title="Velocity" 
          value={speed ? `${Math.round(speed).toLocaleString()} km/h` : 'Calculating...'} 
          subtext="Haversine calc based on diff"
        />
        <StatCard 
          icon={Users} 
          title="Crew Members" 
          value={astrosCount} 
          subtext={astronauts.slice(0, 2).map(a => a.name).join(', ') + (astrosCount > 2 ? '...' : '')}
        />
        <StatCard 
          icon={RefreshCw} 
          title="Last Update" 
          value={currentPosition ? new Date(currentPosition.timestamp * 1000).toLocaleTimeString() : null} 
          subtext="Auto-refreshes every 15s"
        />
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden h-[500px] relative z-0">
        {!currentPosition ? (
          <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-gray-800 animate-pulse">
            <span className="text-gray-400">Initializing Tracking Array...</span>
          </div>
        ) : (
          <MapContainer 
            center={[currentPosition.lat, currentPosition.lng]} 
            zoom={3} 
            scrollWheelZoom={false}
            className="w-full h-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {trajectory.length > 1 && (
              <Polyline 
                positions={polylinePositions} 
                color="#3b82f6" 
                weight={3} 
                opacity={0.7} 
                dashArray="10, 10"
              />
            )}
            <Marker position={[currentPosition.lat, currentPosition.lng]} icon={customMarkerIcon}>
              <Popup className="dark:text-gray-800">
                <b>ISS Current Position</b><br/>
                Lat: {currentPosition.lat}<br/>
                Lng: {currentPosition.lng}<br/>
                Alt: ~408 km
              </Popup>
            </Marker>
          </MapContainer>
        )}
      </div>
    </div>
  );
};

export default ISSTracker;
