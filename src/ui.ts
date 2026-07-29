export function showMenu(cityCount: number, unitLabel: string): void {
  const line = '═'.repeat(40);
  console.log(`\n${line}`);
  console.log('          WEATHER CLI');
  console.log(line);
  console.log(`  1. Clima de ciudad default`);
  console.log(`  2. Clima de todas las ciudades (${cityCount})`);
  console.log(`  3. Buscar y agregar ciudad`);
  console.log(`  4. Eliminar ciudad`);
  console.log(`  5. Establecer ciudad default`);
  console.log(`  8. Ajustes (${unitLabel})`);
  console.log(`  9. Salir`);
  console.log(line);
}

export function showWeather(city: string, temp: number, unit: string): void {
  console.log(`\n  Clima en ${city}: ${temp}${unit}`);
}

export function showError(msg: string): void {
  console.log(`\n  Error: ${msg}`);
}

export function showSuccess(msg: string): void {
  console.log(`\n  ${msg}`);
}

export function showCities(cities: Array<{ name: string }>, defaultCity: string | null): void {
  if (cities.length === 0) {
    console.log('\n  No hay ciudades registradas.');
    return;
  }
  console.log('');
  cities.forEach((city, i) => {
    const marker = city.name === defaultCity ? ' (default)' : '';
    console.log(`  ${i + 1}. ${city.name}${marker}`);
  });
}
