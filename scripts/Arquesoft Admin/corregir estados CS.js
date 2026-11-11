!INC Local Scripts.EAConstants-JScript

/*
 * Script Name: Actualizar Estado de Código de Servicio
 * Purpose: Recorre la jerarquía de paquetes seleccionada y actualiza el 
 *          Tagged Value "Estado Código de Servicio" a "Productivo" en los 
 *          paquetes con el estereotipo "Código de Servicio".
 */

function updateServiceCodeStatus(currentPackage) {
    if (currentPackage == null) return;

    // Obtenemos la representación de Elemento del paquete para acceder a sus Tags y Estereotipos
    var pkgElement = currentPackage.Element;

    if (pkgElement != null) {
        // Validamos si el paquete tiene el estereotipo buscado
        // Nota: Si usas múltiples estereotipos, podrías usar pkgElement.StereotypeEx.indexOf("Código de Servicio") > -1
        if (pkgElement.Stereotype == "Código de Servicio") {
            Session.Output("Paquete encontrado: " + currentPackage.Name);

            var tags = pkgElement.TaggedValues;
            var tagFound = false;

            // Recorremos los Tagged Values del paquete
            for (var i = 0; i < tags.Count; i++) {
                var tag = tags.GetAt(i);

                if (tag.Name == "Estado Código de Servicio") {
                    tag.Value = "Productivo";
                    tag.Update(); // Guarda el cambio en la base de datos
                    tagFound = true;
                    Session.Output("  -> Estado actualizado a 'Productivo'");
                    break; // Salimos del bucle de tags ya que lo encontramos
                }
            }
            
            if (!tagFound) {
                Session.Output("  -> Advertencia: No se encontró el Tagged Value 'Estado Código de Servicio' en este paquete.");
            }
        }
    }

    // Recorremos recursivamente todos los paquetes hijos
    var childPackages = currentPackage.Packages;
    for (var j = 0; j < childPackages.Count; j++) {
        var childPkg = childPackages.GetAt(j);
        updateServiceCodeStatus(childPkg);
    }
}

function main() {
    // Limpiamos y mostramos la ventana de salida del sistema
    Repository.EnsureOutputVisible("Script");
    Session.Output("--- Iniciando actualización de Códigos de Servicio ---");

    // Validamos qué tipo de elemento está seleccionado en el Project Browser
    var treeSelectedType = Repository.GetTreeSelectedItemType();

    if (treeSelectedType == otPackage) {
        // Obtenemos el paquete donde se hizo clic derecho
        var selectedPackage = Repository.GetTreeSelectedPackage();
        
        Session.Output("Escaneando jerarquía desde: " + selectedPackage.Name);
        
        // Iniciamos la recursividad
        updateServiceCodeStatus(selectedPackage);

        Session.Output("--- Proceso finalizado ---");
    } else {
        // Si no seleccionó un paquete, mostramos una alerta
        Session.Prompt("Por favor, selecciona un Paquete en el Project Browser antes de ejecutar el script.", promptOK);
    }
}

// Ejecutar la función principal
main();