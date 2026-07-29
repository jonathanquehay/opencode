export interface CityEntry {
  name: string;
  latitude: number;
  longitude: number;
}

export interface CityResult {
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
}
