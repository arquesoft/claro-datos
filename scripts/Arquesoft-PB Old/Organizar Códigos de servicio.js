/*
 * Script Name: Organizar PackagingComponents (Híbrido Paquete/Elemento)
 * Author: Gemini AI
 * Target Tag: Ambiente Código de Servicio
 */

function organizarPackagingComponents() {
    var rootPackage as EA.Package;
    rootPackage = Repository.GetTreeSelectedPackage();

    if (rootPackage == null || rootPackage.ObjectType != 5) {
        Session.Output("ERROR: Selecciona el paquete raíz en el Project Browser.");
        return;
    }

    Session.Output("=== INICIANDO ORGANIZACIÓN DE PAQUETES: " + rootPackage.Name + " ===");

    // Usamos la colección de Paquetes, no de Elementos
    var subPackages as EA.Collection;
    subPackages = rootPackage.Packages;
    
    var paquetesAMover = [];
    var tagName = "Ambiente Código de Servicio";

    // 1. FASE DE ANÁLISIS: Identificar qué paquetes son "Código de Servicio"
    for (var i = 0; i < subPackages.Count; i++) {
        var currentPkg as EA.Package;
        currentPkg = subPackages.GetAt(i);

        // Accedemos a la parte "Elemento" del paquete para leer el estereotipo y tags
        var pkgElement as EA.Element;
        pkgElement = currentPkg.Element;

        if (pkgElement != null && pkgElement.Stereotype == "Código de Servicio") {
            var valorAmbiente = getTaggedValue(pkgElement, tagName);
            
            if (valorAmbiente != "" && valorAmbiente != null) {
                Session.Output("[ANÁLISIS] Encontrado: " + currentPkg.Name + " | Destino: " + valorAmbiente);
                paquetesAMover.push({
                    packageObj: currentPkg,
                    targetName: valorAmbiente
                });
            } else {
                Session.Output("[!] Ignorado: '" + currentPkg.Name + "' tiene el tag '" + tagName + "' vacío.");
            }
        }
    }

    Session.Output("--- Analizados " + paquetesAMover.length + " paquetes para mover ---");

    // 2. FASE DE MOVIMIENTO
    for (var j = 0; j < paquetesAMover.length; j++) {
        var item = paquetesAMover[j];
        
        // Evitar que el paquete se mueva a sí mismo si ya existe una carpeta con ese nombre
        if (item.packageObj.Name == item.targetName) continue;

        var destinationPkg = obtenerOCrearCarpeta(rootPackage, item.targetName);
        
        if (destinationPkg != null) {
            // MOVER EL PAQUETE: Cambiamos el ParentID del paquete hijo al ID del paquete destino
            item.packageObj.ParentID = destinationPkg.PackageID;
            
            if (item.packageObj.Update()) {
                Session.Output("   ÉXITO: " + item.packageObj.Name + " movido a carpeta [" + item.targetName + "]");
            } else {
                Session.Output("   ERROR al mover " + item.packageObj.Name + ": " + item.packageObj.GetLastError());
            }
        }
    }

    // 3. REFRESCAR EL MODELO
    Repository.RefreshModelView(rootPackage.PackageID);
    Session.Output("=== PROCESO FINALIZADO ===");
}

// Función para obtener el valor del Tagged Value del elemento asociado al paquete
function getTaggedValue(element, tagName) {
    var tags as EA.Collection;
    tags = element.TaggedValues;
    for (var i = 0; i < tags.Count; i++) {
        var tag as EA.TaggedValue;
        tag = tags.GetAt(i);
        if (tag.Name == tagName) return tag.Value;
    }
    return "";
}

// Función para buscar o crear la carpeta de destino
function obtenerOCrearCarpeta(parentPkg, pkgName) {
    var folders as EA.Collection;
    folders = parentPkg.Packages;
    
    for (var i = 0; i < folders.Count; i++) {
        var f as EA.Package;
        f = folders.GetAt(i);
        if (f.Name == pkgName) return f;
    }
    
    // Si no existe, crearla como un paquete normal (Carpeta)
    var newFolder as EA.Package;
    newFolder = folders.AddNew(pkgName, "Package");
    if (newFolder.Update()) {
        folders.Refresh();
        Session.Output("   [NUEVA CARPETA] Creada: " + pkgName);
        return newFolder;
    }
    return null;
}

organizarPackagingComponents();