import pc from 'picocolors';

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
