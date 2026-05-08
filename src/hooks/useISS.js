import { useEffect, useContext, useRef } from 'react';
import axios from 'axios';
import { DashboardContext } from '../context/DashboardContext';
import { haversineDistance } from '../utils/haversine';
import toast from 'react-hot-toast';

export const useISS = () => {
  const { issData, setIssData } = useContext(DashboardContext);
  const previousPositionRef = useRef(null);
  const lastFetchTimeRef = useRef(null);

  const fetchAstronauts = async () => {
    try {
      const response = await axios.get('https://cors-anywhere.herokuapp.com/http://api.open-notify.org/astros.json');
      if (response.data.message === 'success') {
        const issAstros = response.data.people.filter(p => p.craft === 'ISS');
        setIssData(prev => ({
          ...prev,
          astronauts: issAstros,
          astrosCount: issAstros.length
        }));
      }
    } catch (error) {
      console.error('Failed to fetch astronauts:', error);
    }
  };

  const fetchISSLocation = async () => {
    try {
      const response = await axios.get('https://cors-anywhere.herokuapp.com/http://api.open-notify.org/iss-now.json');
      if (response.data.message === 'success') {
        const { latitude, longitude } = response.data.iss_position;
        const currentPos = { lat: parseFloat(latitude), lng: parseFloat(longitude), timestamp: response.data.timestamp };

        setIssData(prev => {
          const newTrajectory = [...prev.trajectory, currentPos].slice(-15);
          let newSpeed = prev.speed;
          let newSpeedHistory = [...prev.speedHistory];

          if (previousPositionRef.current && lastFetchTimeRef.current) {
            const dist = haversineDistance(previousPositionRef.current, currentPos);
            const timeDiffHours = (currentPos.timestamp - lastFetchTimeRef.current) / 3600; // in hours
            
            if (timeDiffHours > 0) {
              newSpeed = dist / timeDiffHours; // km/h
              newSpeedHistory = [...prev.speedHistory, { time: new Date(currentPos.timestamp * 1000).toLocaleTimeString(), speed: newSpeed }].slice(-30);
            }
          }

          previousPositionRef.current = currentPos;
          lastFetchTimeRef.current = currentPos.timestamp;

          return {
            ...prev,
            currentPosition: currentPos,
            trajectory: newTrajectory,
            speed: newSpeed,
            speedHistory: newSpeedHistory
          };
        });

        // Try reverse geocoding (Nominatim OpenStreetMap)
        try {
          const geoRes = await axios.get(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=3`, {
             headers: {
               'Accept-Language': 'en'
             }
          });
          const location = geoRes.data.error ? 'Over Ocean' : (geoRes.data.name || geoRes.data.display_name.split(',')[0]);
          setIssData(prev => ({ ...prev, nearestLocation: location }));
        } catch (geoErr) {
           setIssData(prev => ({ ...prev, nearestLocation: 'Unknown / Ocean' }));
        }

      }
    } catch (error) {
      console.error('Failed to fetch ISS location:', error);
      toast.error('Failed to fetch ISS location');
    }
  };

  useEffect(() => {
    fetchAstronauts();
    fetchISSLocation();
    
    const interval = setInterval(() => {
      fetchISSLocation();
    }, 15000);

    return () => clearInterval(interval);
  }, []); // Run once on mount

  return { issData, refreshISS: fetchISSLocation };
};
