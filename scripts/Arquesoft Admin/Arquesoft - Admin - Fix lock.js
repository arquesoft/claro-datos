!INC Local Scripts.EAConstants-JScript

/**
 * Script de Project Browser para bloquear ÚNICAMENTE el contexto seleccionado
 * (Paquete, Diagrama o Elemento) asociándolo a un Grupo de Seguridad en SQL Server.
 * Sin recursividad.
 */
function OnProjectBrowserScript() {
    // 1. Limpiar pantalla de salida (Output Window)
    Repository.EnsureOutputVisible("Script");
    Session.Output("=== Inicio de proceso de bloqueo puntual ===");

    // 2. Obtener el tipo de elemento y el objeto seleccionado en el Project Browser
    var selectedType = Repository.GetTreeSelectedItemType();
    var selectedItem = Repository.GetTreeSelectedObject();

    if (!selectedItem) {
        Session.Output("ERROR: No hay ningún contexto seleccionado.");
        return;
    }

    var entityGUID = "";
    var entityType = "";
    var itemName = "";

    // 3. Evaluar el contexto seleccionado (Solo el objeto directo)
    switch (selectedType) {
        case otPackage:
            if (selectedItem.Element != null) {
                entityGUID = selectedItem.Element.ElementGUID;
                entityType = "Element"; // En t_seclocks los paquetes se bloquean mediante su Element asociado
                itemName = "Paquete: " + selectedItem.Name;
            } else {
                Session.Output("ERROR: El paquete seleccionado no tiene un elemento raíz válido.");
                return;
            }
            break;

        case otDiagram:
            entityGUID = selectedItem.DiagramGUID;
            entityType = "Diagram";
            itemName = "Diagrama: " + selectedItem.Name;
            break;

        case otElement:
            entityGUID = selectedItem.ElementGUID;
            entityType = "Element";
            itemName = "Elemento: " + selectedItem.Name;
            break;

        default:
            Session.Output("ERROR: Selección no válida. Seleccione un Paquete, Diagrama o Elemento.");
            return;
    }

    // 4. Pedir al usuario el nombre del grupo de seguridad
    var groupName = Session.Input("Ingrese el nombre del Grupo de Seguridad al que asignará el bloqueo:");
    if (!groupName || groupName.replace(/^\s+|\s+$/g, '') === "") {
        Session.Output("Operación cancelada por el usuario (nombre de grupo vacío).");
        return;
    }
    groupName = groupName.replace(/'/g, "''"); // Sanear comillas simples para SQL

    // 5. Consultar el GroupID en la base de datos (t_secgroup)
    var sqlGroup = "SELECT GroupID FROM t_secgroup WHERE GroupName = '" + groupName + "'";
    var xmlGroup = Repository.SQLQuery(sqlGroup);
    var groupID = getXmlNodeValue(xmlGroup, "GroupID");

    if (!groupID) {
        Session.Output("ERROR: No se encontró el Grupo de Seguridad '" + groupName + "' en t_secgroup.");
        return;
    }

    // 6. Obtener ID del usuario actual
    var userGUID = Repository.GetCurrentLoginUser(true);

    // 7. Ejecutar Upsert puntual sobre t_seclocks
    var checkSql = "SELECT EntityID FROM t_seclocks WHERE EntityID = '" + entityGUID + "'";
    var xmlCheck = Repository.SQLQuery(checkSql);
    var lockExists = xmlCheck.indexOf("<EntityID>") > -1;

    if (lockExists) {
        // Actualizar bloqueo existente
        var sqlUpdate = "UPDATE t_seclocks SET GroupID = '" + groupID + "', UserID = '" + userGUID + "' WHERE EntityID = '" + entityGUID + "'";
        Repository.Execute(sqlUpdate);
        Session.Output(">> Bloqueo ACTUALIZADO correctamente para " + itemName);
    } else {
        // Inserción de nuevo bloqueo
        var timestamp = getFormattedTimestamp();
        var sqlInsert = "INSERT INTO t_seclocks (UserID, GroupID, EntityType, EntityID, Timestamp) " +
                        "VALUES ('" + userGUID + "', '" + groupID + "', '" + entityType + "', '" + entityGUID + "', '" + timestamp + "')";
        Repository.Execute(sqlInsert);
        Session.Output(">> Bloqueo INSERTADO correctamente para " + itemName);
    }

    // 8. Refrescar el arbol del Project Browser para reflejar el candado azul
    Repository.RefreshModelView(0);
    Session.Output("=== Proceso finalizado ===");
}

/**
 * Función auxiliar para dar formato a la fecha/hora en SQL Server (YYYY-MM-DD HH:MM:SS)
 */
function getFormattedTimestamp() {
    var d = new Date();
    var year = d.getFullYear();
    var month = ("0" + (d.getMonth() + 1)).slice(-2);
    var day = ("0" + d.getDate()).slice(-2);
    var hours = ("0" + d.getHours()).slice(-2);
    var minutes = ("0" + d.getMinutes()).slice(-2);
    var seconds = ("0" + d.getSeconds()).slice(-2);
    return year + "-" + month + "-" + day + " " + hours + ":" + minutes + ":" + seconds;
}

/**
 * Función auxiliar simple para parsear valores XML de EA Query Result
 */
function getXmlNodeValue(xmlString, tagName) {
    var openTag = "<" + tagName + ">";
    var closeTag = "</" + tagName + ">";
    var start = xmlString.indexOf(openTag);
    var end = xmlString.indexOf(closeTag);

    if (start !== -1 && end !== -1) {
        return xmlString.substring(start + openTag.length, end);
    }
    return null;
}

// Ejecución del Script
OnProjectBrowserScript();