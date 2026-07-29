export interface WeatherResult {
  temperature: number;
  unit: string;
}

export interface ForecastDay {
  date: string;
  tempMax: number;
  tempMin: number;
}

export interface ForecastResult {
  days: ForecastDay[];
  unit: string;
}
