/*
 * Script Name: Reorganizar por Referencia de GUIDs
 * Author: Gemini AI
 */

function main() {
    var SOURCE_GUID = "{CE0C9EC9-22D4-4cf8-BEFC-0C5E08DCE77D}";
    var OUTPUT_GUID = "{E6B2D5DA-C04C-4f83-8468-E5D52418EEB1}";
    
    // 1. Obtener Paquetes Raíz
    var sourceRoot as EA.Package;
    sourceRoot = Repository.GetPackageByGuid(SOURCE_GUID);
    
    var outputRoot as EA.Package;
    outputRoot = Repository.GetPackageByGuid(OUTPUT_GUID);
    
    var selectedPackage as EA.Package;
    selectedPackage = Repository.GetTreeSelectedPackage();

    if (!sourceRoot || !outputRoot || !selectedPackage) {
        Session.Output("ERROR: No se encontró alguno de los paquetes (Fuente, Salida o Selección).");
        return;
    }

    Session.Output("=== 1. Creando Mapa de Referencia (Caché) ===");
    var serviceMap = {}; 
    var totalMapeados = 0; // Usamos un contador manual en vez de Object.keys

    // Recorrer Nivel 1: Ambientes
    for (var a = 0; a < sourceRoot.Packages.Count; a++) {
        var ambPkg as EA.Package;
        ambPkg = sourceRoot.Packages.GetAt(a);
        
        // Recorrer Nivel 2: Dominios
        for (var d = 0; d < ambPkg.Packages.Count; d++) {
            var domPkg as EA.Package;
            domPkg = ambPkg.Packages.GetAt(d);
            
            // Recorrer Nivel 3: Códigos de Servicio
            for (var s = 0; s < domPkg.Packages.Count; s++) {
                var servPkg as EA.Package;
                servPkg = domPkg.Packages.GetAt(s);
                
                // Guardamos en el mapa
                serviceMap[servPkg.Name] = {
                    ambiente: ambPkg.Name,
                    dominio: domPkg.Name
                };
                totalMapeados++;
            }
        }
    }

    Session.Output("Caché finalizado. Servicios mapeados: " + totalMapeados);

    Session.Output("=== 2. Procesando Paquete Seleccionado ===");
    var inputPackages as EA.Collection;
    inputPackages = selectedPackage.Packages;
    var moveCount = 0;
    
    var outputFolderCache = {}; 

    // Iterar en reversa
    for (var i = inputPackages.Count - 1; i >= 0; i--) {
        var pkgToMove as EA.Package;
        pkgToMove = inputPackages.GetAt(i);
        var info = serviceMap[pkgToMove.Name];

        if (info) {
            var targetDomPkgID = ensurePath(outputRoot, info.ambiente, info.dominio, outputFolderCache);
            
            if (targetDomPkgID > 0) {
                pkgToMove.ParentID = targetDomPkgID;
                if (pkgToMove.Update()) {
                    Session.Output("Movido: " + pkgToMove.Name + " -> " + info.ambiente + "/" + info.dominio);
                    moveCount++;
                }
            }
        } else {
            Session.Output("Ignorado: " + pkgToMove.Name + " (No está en el mapa de referencia)");
        }
    }

    Repository.RefreshModelView(outputRoot.PackageID);
    Repository.RefreshModelView(selectedPackage.PackageID);
    Session.Output("=== PROCESO TERMINADO. Movidos: " + moveCount + " ===");
}

function ensurePath(outputRoot, ambName, domName, cache) {
    var pathKey = ambName + "/" + domName;
    if (cache[pathKey]) return cache[pathKey];

    var ambPkg = getOrCreateSubPackage(outputRoot, ambName);
    if (!ambPkg) return 0;

    var domPkg = getOrCreateSubPackage(ambPkg, domName);
    if (!domPkg) return 0;

    cache[pathKey] = domPkg.PackageID;
    return domPkg.PackageID;
}

function getOrCreateSubPackage(parent, name) {
    var subPkgs as EA.Collection;
    subPkgs = parent.Packages;
    
    for (var i = 0; i < subPkgs.Count; i++) {
        var p as EA.Package;
        p = subPkgs.GetAt(i);
        if (p.Name == name) return p;
    }
    
    try {
        var newPkg as EA.Package;
        newPkg = subPkgs.AddNew(name, "Package");
        newPkg.Update();
        subPkgs.Refresh();
        Session.Output("   [Carpeta Creada] " + name);
        return newPkg;
    } catch (e) {
        return null;
    }
}

main();