/*
 * Script Name: Resetear Tag "Es nuevo o modificado"
 * Author: Gemini AI
 * Purpose: Recorre recursivamente y cambia el tag a "false"
 */

var totalProcesados = 0; // Contador global

function main() {
    var rootPackage as EA.Package;
    rootPackage = Repository.GetTreeSelectedPackage();

    if (rootPackage != null && rootPackage.ObjectType == 5) {
        Session.Output("=== Iniciando Actualización Jerárquica ===");
        
        // Iniciamos la recursión
        recorrerPaquete(rootPackage);
        
        Repository.RefreshModelView(rootPackage.PackageID);
        Session.Output("=== Proceso Terminado ===");
        Session.Output("Total final de elementos actualizados: " + totalProcesados);
    } else {
        Session.Prompt("Por favor, selecciona un paquete raíz en el Project Browser.", 1);
    }
}

/**
 * Función recursiva que navega por la jerarquía
 */
function recorrerPaquete(paqueteActual) {
    // 1. Procesar los paquetes hijos (aquí es donde viven los PackagingComponents)
    var subPaquetes as EA.Collection;
    subPaquetes = paqueteActual.Packages;
    
    for (var i = 0; i < subPaquetes.Count; i++) {
        var subPkg as EA.Package;
        subPkg = subPaquetes.GetAt(i);
        
        // Si el paquete es un Código de Servicio, lo procesamos
        if (subPkg.Element != null && subPkg.Element.Stereotype == "Código de Servicio") {
            actualizarTag(subPkg.Element);
        }
        
        // RECURSIÓN: Entrar a este paquete para buscar más hijos
        recorrerPaquete(subPkg);
    }
    
    // 2. Procesar elementos sueltos (por si acaso hubiera elementos que no son paquetes)
    var elementos as EA.Collection;
    elementos = paqueteActual.Elements;
    
    for (var j = 0; j < elementos.Count; j++) {
        var el as EA.Element;
        el = elementos.GetAt(j);
        
        // Evitamos procesar dos veces si ya lo hicimos en el loop de paquetes
        if (el.Stereotype == "Código de Servicio") {
            actualizarTag(el);
        }
    }
}

/**
 * Busca el tag y cambia su valor a false
 */
function actualizarTag(elemento) {
    var tags as EA.Collection;
    tags = elemento.TaggedValues;
    var encontrado = false;
    
    for (var k = 0; k < tags.Count; k++) {
        var tag as EA.TaggedValue;
        tag = tags.GetAt(k);
        
        if (tag.Name == "Es nuevo o modificado") {
            // Solo actualizamos si no es ya "false" para no trabajar de más
            if (tag.Value != "false") {
                tag.Value = "false";
                tag.Update();
                encontrado = true;
            }
        }
    }
    
    if (encontrado) {
        totalProcesados++;
        Session.Output("Procesados hasta el momento: " + totalProcesados + " | Elemento: " + elemento.Name);
    }
}

main();