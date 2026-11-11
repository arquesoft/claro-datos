!INC Claro Datos.Datos-Lib

/**
 * Script de tipo Project Browser
 * Se ejecuta al hacer clic derecho sobre un paquete en el explorador de proyectos.
 */
function main() {
    // Obtener el paquete seleccionado actualmente en el Project Browser
    var selectedPackage = Repository.GetTreeSelectedPackage();
    
    // Llamar a la función de bloqueo asumiendo que el paquete seleccionado es el correcto
    lockServiceCodeInDocumentation(selectedPackage);
    
    // Mensaje de confirmación en la consola de EA (opcional, útil para la prueba)
    Session.Output("Se ejecutó lockServiceCodeInDocumentation sobre el paquete: " + selectedPackage.Name);
}

// Ejecutar la función principal
main();