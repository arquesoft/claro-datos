/*
 * Script Name: Organizar Código de Servicio (Caché Optimizado)
 * Author: Gemini AI
 * Context: Project Browser (Package)
 */

function main() {
    var rootPackage as EA.Package;
    rootPackage = Repository.GetTreeSelectedPackage();

    if (rootPackage == null || rootPackage.ObjectType != 5) {
        Session.Output("Por favor, seleccione un paquete raíz.");
        return;
    }

    Session.Output("=== Iniciando Organización Ultra-Rápida ===");
    
    var packages as EA.Collection;
    packages = rootPackage.Packages;
    
    var folderCache = {}; // Aquí guardaremos los IDs de las carpetas de destino
    var tagName = "Dominio Código de Servicio";
    var totalMovidos = 0;

    // --- FASE 1: PRE-CARGAR CACHÉ DE CARPETAS ---
    // Recorremos una sola vez para saber qué carpetas de ambiente ya existen
    for (var i = 0; i < packages.Count; i++) {
        var p as EA.Package;
        p = packages.GetAt(i);
        var el as EA.Element;
        el = p.Element;
        
        // Si NO tiene el estereotipo, es una carpeta de organización potencial
        if (el == null || el.Stereotype != "Código de Servicio") {
            folderCache[p.Name] = p;
        }
    }

    // --- FASE 2: PROCESAMIENTO Y MOVIMIENTO ---
    // Iteramos en reversa porque vamos a extraer elementos de la colección actual
    for (var j = packages.Count - 1; j >= 0; j--) {
        var currentPkg as EA.Package;
        currentPkg = packages.GetAt(j);
        var pkgElement as EA.Element;
        pkgElement = currentPkg.Element;

        // Solo procesamos si es un Código de Servicio
        if (pkgElement != null && pkgElement.Stereotype == "Código de Servicio") {
            var ambiente = getTaggedValue(pkgElement, tagName);

            if (ambiente != "" && ambiente != null) {
                var targetFolder as EA.Package;

                // Acceso instantáneo a la carpeta desde memoria
                if (folderCache[ambiente]) {
                    targetFolder = folderCache[ambiente];
                } else {
                    // Si no existe en memoria, la creamos UNA SOLA VEZ
                    targetFolder = packages.AddNew(ambiente, "Package");
                    targetFolder.Update();
                    packages.Refresh();
                    folderCache[ambiente] = targetFolder; // La guardamos para el siguiente
                    Session.Output("[CARPETA CREADA] " + ambiente);
                }

                // Mover solo si no está ya en la carpeta correcta
                if (currentPkg.ParentID != targetFolder.PackageID) {
                    currentPkg.ParentID = targetFolder.PackageID;
                    if (currentPkg.Update()) {
                        totalMovidos++;
                    }
                }
            }
        }
    }

    // --- FASE 3: PARCHE DE ICONO (OPCIONAL PERO RECOMENDADO) ---
    // A veces al mover paquetes, EA pierde el NType=20. Lo forzamos por SQL al final.
    var sqlFix = "UPDATE t_object SET NType = 20 WHERE Object_Type = 'Package' AND Stereotype = 'Código de Servicio'";
    Repository.Execute(sqlFix);

    Repository.RefreshModelView(rootPackage.PackageID);
    Session.Output("=== Proceso Finalizado: " + totalMovidos + " elementos organizados ===");
}

function getTaggedValue(element, tagName) {
    var tags as EA.Collection;
    tags = element.TaggedValues;
    for (var i = 0; i < tags.Count; i++) {
        var t as EA.TaggedValue;
        t = tags.GetAt(i);
        if (t.Name == tagName) return t.Value;
    }
    return "";
}

main();