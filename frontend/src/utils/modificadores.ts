export function limpiarEtiquetaModificador(nombre:string ) : string{
    return nombre
    .replace(/^sabor:\s*/i,"")
    .replace(/^salsa:\s*/i,"")
    .replace(/^carne:\s*/i,"")
    .trim();
}

export function esModificadorSalsa(nombre: string): boolean{
    const n = nombre.toLowerCase().trim();
    return n.startsWith("salsa:");
}

export function esModificadorSabor(nombre: string): boolean{
    const n = nombre.toLocaleLowerCase().trim();
    return n.startsWith("sabor:");
}

export function esModificadorComplemento(nombre: string): boolean{
    const n = nombre.toLowerCase().trim();
    return n.startsWith("carne:")
}

export function esModificador(nombre: string): boolean{
    const n = nombre.toLowerCase().trim();
    return n.startsWith("sin") || n.includes("enfrijolada");
}