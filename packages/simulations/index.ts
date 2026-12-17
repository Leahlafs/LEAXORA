import type { Language, SimulationKind } from '../content/schema';

export type TraceStep = { line: string; state: string; output: string };
export type Simulation = { code: string; steps: TraceStep[]; result: string; explanation: string };

// Modelos cerrados: jamás se evalúa ni se ejecuta código escrito por el estudiante.
export function simulate(kind: SimulationKind, variant: number, a: number, b: number, language: Language): Simulation {
  if (!Number.isInteger(a) || a < 0 || a > 10 || !Number.isInteger(b) || b < 1 || b > 5 || !Number.isInteger(variant) || variant < 0 || variant > 3) throw new Error('Entrada de simulación fuera de rango');
  const js = language === 'javascript';
  const print = (value: string) => js ? `console.log(${value});` : `print(${value})`;
  const assign = (name: string, value: string) => js ? `let ${name} = ${value};` : `${name} = ${value}`;
  const steps: TraceStep[] = [];
  const add = (line: string, state: string, output = '') => steps.push({ line, state, output });
  let result = '';
  let explanation = '';
  const finish = (value: number | string, expression: string) => { result = String(value); add(print(expression), 'Salida visible; las variables no cambian.', result); };
  switch (kind) {
    case 'instruction': {
      if (variant === 0) finish(a, String(a));
      if (variant === 1) finish(a + b, `${a} + ${b}`);
      if (variant === 2) { add(assign('stock', String(a)), `stock = ${a}`); finish(a, 'stock'); }
      if (variant === 3) { add(assign('stock', String(a)), `stock = ${a}`); add(`stock = stock + ${b}${js ? ';' : ''}`, `stock = ${a + b}`); finish(a + b, 'stock'); }
      explanation = 'La llamada muestra el valor de su argumento. Primero se resuelve la expresión; mostrar un valor no lo guarda en una variable.';
      break;
    }
    case 'variables': {
      add(assign('stock', String(a)), `stock = ${a}`);
      if (variant === 0) finish(a, 'stock');
      if (variant === 1) { add(`stock = ${b}${js ? ';' : ''}`, `stock = ${b}`); finish(b, 'stock'); }
      if (variant === 2) { add(assign('copia', 'stock'), `stock = ${a}; copia = ${a}`); add(`stock = ${b}${js ? ';' : ''}`, `stock = ${b}; copia = ${a}`); finish(a, 'copia'); }
      if (variant === 3) { add(`stock = stock + ${b}${js ? ';' : ''}`, `stock = ${a + b}`); finish(a + b, 'stock'); }
      explanation = 'Con estos números, asignar copia el valor. Reasignar un nombre no cambia retrospectivamente lo que contenía otro nombre.';
      break;
    }
    case 'operators': {
      const expressions = [`${a} + ${b} * 2`, `(${a} + ${b}) * 2`, `${a} % ${b}`, `${a} > ${b}`];
      const values = [String(a + b * 2), String((a + b) * 2), String(a % b), js ? String(a > b) : a > b ? 'True' : 'False'];
      explanation = ['La multiplicación se resuelve antes que la suma.', 'Los paréntesis cambian la agrupación.', 'El resto corresponde a la división entera de números no negativos.', 'Una comparación produce un booleano, no modifica sus operandos.'][variant]!;
      finish(values[variant]!, expressions[variant]!);
      break;
    }
    case 'control': {
      const comparisons = [`${a} > ${b}`, `${a} >= ${b}`, `${a} == ${b}`, `${a} < ${b}`];
      const condition = [a > b, a >= b, a === b, a < b][variant]!;
      const comparison = js ? comparisons[variant]!.replace(' == ', ' === ') : comparisons[variant]!;
      const code = js ? `if (${comparison}) {\n  console.log("cumple");\n} else {\n  console.log("no cumple");\n}` : `if ${comparison}:\n    print("cumple")\nelse:\n    print("no cumple")`;
      add(code, `Condición: ${condition ? 'verdadera' : 'falsa'}`);
      result = condition ? 'cumple' : 'no cumple';
      add(js ? '// Solo se ejecuta la rama elegida' : '# Solo se ejecuta la rama elegida', `Rama elegida: ${result}`, result);
      explanation = 'Se evalúa la condición una vez y se ejecuta exactamente una de las dos ramas. Los límites > y >= no son equivalentes.';
      break;
    }
    case 'functions': {
      const operations = ['x + y', 'x * y', 'x - y', 'x * y / 1000'];
      const names = ['sumar', 'multiplicar', 'restar', 'peso_neto'];
      const name = names[variant]!;
      add(js ? `function ${name}(x, y) {\n  return ${operations[variant]};\n}` : `def ${name}(x, y):\n    return ${operations[variant]}`, 'Definición: aún no se ha llamado a la función.');
      const value = [a + b, a * b, a - b, a * b / 1000][variant]!;
      add(assign('resultado', `${name}(${a}, ${b})`), `Parámetros x=${a}, y=${b}; resultado=${value}`);
      finish(!js && variant === 3 && Number.isInteger(value) ? value.toFixed(1) : value, 'resultado');
      explanation = 'La definición describe el cálculo. La llamada asigna argumentos a parámetros y return entrega un valor al llamador; no lo imprime.';
      break;
    }
    case 'collections': {
      add(assign('pesos', `[${a}, ${b}, ${a + b}]`), `pesos = [${a}, ${b}, ${a + b}]`);
      if (variant === 0) finish(a, 'pesos[0]');
      if (variant === 1) finish(a + b, 'pesos[2]');
      if (variant === 2) finish(3, js ? 'pesos.length' : 'len(pesos)');
      if (variant === 3) { add(`pesos[0] = ${b}${js ? ';' : ''}`, `pesos = [${b}, ${b}, ${a + b}]`); finish(b, 'pesos[0]'); }
      explanation = 'Los índices empiezan en cero. Modificar un elemento no modifica la longitud ni recalcula los demás valores de la colección.';
      break;
    }
    case 'modules': {
      const operations = ['sqrt', 'floor', 'ceil', 'abs'];
      const op = operations[variant]!;
      const expression = [String(a * a), `${a} / ${b}`, `${a} / ${b}`, `${a} - ${b}`][variant]!;
      if (!js && op !== 'abs') add('import math', 'Módulo math disponible.');
      const call = js ? `Math.${op}(${expression})` : op === 'abs' ? `abs(${expression})` : `math.${op}(${expression})`;
      finish(!js && variant === 0 ? a.toFixed(1) : [a, Math.floor(a / b), Math.ceil(a / b), Math.abs(a - b)][variant]!, call);
      explanation = 'La firma de la función determina sus argumentos y resultado. Math es global en JavaScript; math se importa en Python, mientras abs es una función incorporada.';
      break;
    }
    case 'professional': {
      add(assign('pesos', `[${a}, ${b}, ${a + b}]`), `Datos: [${a}, ${b}, ${a + b}]`);
      const values = [a, b, a + b];
      if (variant === 0) { const selected = values.filter((x) => x > b); add(assign('seleccionados', js ? `pesos.filter((peso) => peso > ${b})` : `[peso for peso in pesos if peso > ${b}]`), `seleccionados = [${selected.join(', ')}]`); finish(selected.length, js ? 'seleccionados.length' : 'len(seleccionados)'); }
      if (variant === 1) { add(assign('dobles', js ? 'pesos.map((peso) => peso * 2)' : '[peso * 2 for peso in pesos]'), `dobles = [${values.map((x) => x * 2).join(', ')}]`); finish(a * 2, 'dobles[0]'); }
      if (variant === 2) finish(2 * (a + b), js ? 'pesos.reduce((total, peso) => total + peso, 0)' : 'sum(pesos)');
      if (variant === 3) finish(js ? String(values.some((x) => x > 10)) : values.some((x) => x > 10) ? 'True' : 'False', js ? 'pesos.some((peso) => peso > 10)' : 'any(peso > 10 for peso in pesos)');
      explanation = 'El contrato de cada operación importa: filtrar selecciona, transformar produce nuevos valores y reducir combina. Las listas originales de estos ejemplos no se modifican.';
      break;
    }
    case 'loops': {
      const count = Math.min(a, 10);
      const name = variant === 1 ? 'contador' : 'total';
      const initial = variant === 3 ? 1 : 0;
      add(assign(name, String(initial)), `${name} = ${initial}`);
      const expression = variant === 0 ? 'i' : variant === 1 ? '1' : String(b);
      const op = variant === 3 ? '*' : '+';
      const loop = js ? `for (let i = 1; i <= ${count}; i++) {\n  ${name} = ${name} ${op} ${expression};\n}` : `for i in range(1, ${count + 1}):\n    ${name} = ${name} ${op} ${expression}`;
      add(loop, `${count} iteraciones previstas; ${name} = ${initial}`);
      let total = initial;
      for (let i = 1; i <= count; i++) { total = variant === 0 ? total + i : variant === 1 ? total + 1 : variant === 2 ? total + b : total * b; add(js ? `// Iteración ${i}` : `# Iteración ${i}`, `i = ${i}; ${name} = ${total}`); }
      finish(total, name);
      explanation = 'El acumulador conserva el resultado anterior. Sumar empieza en 0 y multiplicar en 1; con cero iteraciones se conserva el valor inicial.';
      break;
    }
  }
  return { code: steps.map((s) => s.line).filter((line) => !line.startsWith('// Iteración') && !line.startsWith('# Iteración')).join('\n'), steps, result, explanation };
}
