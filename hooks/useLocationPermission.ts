import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { Coordinates } from "@/types/app";

interface LocationState {
  coords: Coordinates | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
}

export function useLocationPermission(): LocationState {
  const [coords, setCoords] = useState<Coordinates | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = async () => {
    setLoading(true);
    setError(null);
    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== "granted") {
        setError("permission-denied");
        setLoading(false);
        return;
      }
      const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setCoords({ latitude: location.coords.latitude, longitude: location.coords.longitude });
    } catch {
      setError("unavailable");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  return { coords, loading, error, refresh };
}
