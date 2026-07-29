import pc from 'picocolors';
import type { ForecastDay } from '../types/Weather';
import { formatDate } from '../utils/format';

export function showLoading(msg: string): void {
  process.stdout.write(`\r  ${pc.cyan('⌛')} ${msg}...`);
}

export function clearLoading(): void {
  process.stdout.write('\r' + ' '.repeat(60) + '\r');
}

export function showWeather(city: string, temp: number, unit: string): void {
  console.log(`\n  Clima en ${pc.bold(city)}: ${pc.yellow(`${temp}${unit}`)}`);
}

export function showError(msg: string): void {
  console.log(`\n  ${pc.red('✖')} ${pc.red(msg)}`);
}

export function showSuccess(msg: string): void {
  console.log(`\n  ${pc.green('✔')} ${pc.green(msg)}`);
}

export function showForecast(city: string, days: ForecastDay[], unit: string): void {
  console.log(`\n  ${pc.bold(pc.cyan(`Pronóstico 5 días — ${city}`))}`);
  for (const day of days) {
    const label = formatDate(day.date);
    const maxStr = pc.red(`${Math.round(day.tempMax)}${unit}`);
    const minStr = pc.blue(`${Math.round(day.tempMin)}${unit}`);
    console.log(`  ${pc.dim(label)}  ${maxStr} / ${minStr}`);
  }
}

export function showCities(cities: Array<{ name: string }>, defaultCity: string | null): void {
  if (cities.length === 0) {
    console.log(`\n  ${pc.dim('No hay ciudades registradas.')}`);
    return;
  }
  console.log('');
  cities.forEach((city, i) => {
    const marker = city.name === defaultCity ? pc.green(' (default)') : '';
    console.log(`  ${pc.cyan(`${i + 1}.`)} ${city.name}${marker}`);
  });
}
