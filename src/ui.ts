import pc from 'picocolors';
import type { ForecastDay } from './api';

export function showLoading(msg: string): void {
  process.stdout.write(`\r  ${pc.cyan('⌛')} ${msg}...`);
}

export function clearLoading(): void {
  process.stdout.write('\r' + ' '.repeat(60) + '\r');
}

export function showMenu(cityCount: number, unitLabel: string): void {
  const line = pc.cyan('═'.repeat(40));
  console.log(`\n${line}`);
  console.log(`  ${pc.bold(pc.cyan('          WEATHER CLI'))}`);
  console.log(line);
  console.log(`  ${pc.cyan('1.')} Clima actual — ciudad default`);
  console.log(`  ${pc.cyan('2.')} Clima actual — todas las ciudades (${cityCount})`);
  console.log(`  ${pc.cyan('3.')} Buscar y agregar ciudad`);
  console.log(`  ${pc.cyan('4.')} Eliminar ciudad`);
  console.log(`  ${pc.cyan('5.')} Establecer ciudad default`);
  console.log(`  ${pc.cyan('6.')} Pronóstico 5 días — ciudad default`);
  console.log(`  ${pc.cyan('7.')} Pronóstico 5 días — todas las ciudades (${cityCount})`);
  console.log(`  ${pc.cyan('8.')} Ajustes (${unitLabel})`);
  console.log(`  ${pc.cyan('9.')} Salir`);
  console.log(line);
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
  const dayNames = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  console.log(`\n  ${pc.bold(pc.cyan(`Pronóstico 5 días — ${city}`))}`);
  for (const day of days) {
    const d = new Date(day.date + 'T12:00:00');
    const label = `${dayNames[d.getDay()]} ${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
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