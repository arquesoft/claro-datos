!INC Local Scripts.EAConstants-JScript

// ====================================================================================
// MATRIZ DE COLUMNAS A PROCESAR
// Reemplaza el contenido de esta variable con las filas generadas desde tu Excel.
// ====================================================================================
var tableFields = [
   { name: "SEQ", type: "INTEGER", description: "Numero de secuencia de registro" },
{ name: "OPERADOR", type: "VARCHAR)50)", description: "Descripcion de operador" },
{ name: "CAMEL_CALL_REF", type: "VARCHAR(16)", description: "llamada referencia camel" },
{ name: "CAMEL_EXCHANGE_ID_TON", type: "VARCHAR(3)", description: "Código del intercambio de ton" },
{ name: "CAMEL_EXCHANGE_ID", type: "VARCHAR(18)", description: "Código del intercambio" },
{ name: "CALLING_NUMBER", type: "VARCHAR(20)", description: "Telefono origen de la llamada" },
{ name: "DIALLED_NUMBER", type: "VARCHAR(24)", description: "Numero marcado" },
{ name: "CALLED_NUMBER", type: "VARCHAR(24)", description: "telefono destino" },
{ name: "CALLING_SERIAL_NUMBER", type: "VARCHAR(15)", description: "numero serial de origen" },
{ name: "CALL_TYPE", type: "INTEGER", description: "código del tipo de llamada" },
{ name: "IN_CHANNEL", type: "INTEGER", description: "duracion de la llamada en canal en segundos" },
{ name: "CALL_DURATION", type: "INTEGER", description: "duracion de la llamada en segundos" },
{ name: "START_TIME", type: "TIMESTAMP", description: "fecha de inicio del cdrs" },
{ name: "CALL_REF", type: "VARCHAR(20)", description: "Código de referencia de la llamada" },
{ name: "ROUTING_CATEGORY", type: "VARCHAR(4)", description: "Categoria de ruta" },
{ name: "ROUTING_CATEGORY_ADD", type: "VARCHAR(4)", description: "categoria de ruta adicional" },
{ name: "COMPLETION_CODE", type: "VARCHAR(8)", description: "Código de finalización" },
{ name: "IMSI", type: "VARCHAR(16)", description: "Código imsi del dispositivo" },
{ name: "FIRST_ORIGINATING_CLI", type: "VARCHAR(4)", description: "primer origen del cliente" },
{ name: "FIRST_TERMINATING_CLI", type: "VARCHAR(4)", description: "primer cierre del cliente" },
{ name: "SWITCH", type: "VARCHAR(3)", description: "Código del switch" },
{ name: "CUG_INFORMATION", type: "VARCHAR(2)", description: "Código de informacion cug" },
{ name: "SISTEMA_DESTINO", type: "VARCHAR(6)", description: "Código del sistema de destino" },
{ name: "CELDA_HEXADECIMAL", type: "VARCHAR(7)", description: "codigo de celda de entrada en formato hexadecimal" },
{ name: "FILE_NAME", type: "VARCHAR(35)", description: "descripcion del archivo de origen de mediacion" },
{ name: "TECNOLOGIA", type: "VARCHAR(1)", description: "Código de tecnologia U o G (radio-network-type)" },
{ name: "ID_ARCHIVO_DWH", type: "VARCHAR(300)", description: "nombre del archivo cargado" },
{ name: "FEC_CARGA_DWH", type: "TIMESTAMP", description: "Fecha de cargue de la información al DWH" },
{ name: "TRUNK_IN", type: "VARCHAR(4)", description: "codigo trunk de entrada" },
{ name: "TRUNK_OUT", type: "VARCHAR(4)", description: "codigo trunk de salida" },
{ name: "CELL_IN", type: "VARCHAR(9)", description: "código de celda de entrada" },
{ name: "CELL_OUT", type: "VARCHAR(9)", description: "codigo de celda de salida" },
{ name: "CALL_DURATION_IN_CHANNEL", type: "INTEGER", description: "duracion de la llamada en canal en segundos" },
{ name: "SUBSISTEMA_DESTINO", type: "VARCHAR(6)", description: "Código del subsistema destino" },
{ name: "QUERY_STATUS", type: "VARCHAR(4)", description: "codigo del estado de consulta" },
{ name: "NRNO", type: "VARCHAR(3)", description: "Código NRN de origen. CIR Portabilidad Numérica depende de (npdb-query-status) (called-msrn-ton) (called-msrn" },
{ name: "NRND", type: "VARCHAR(3)", description: "Código NRN de destino" },
{ name: "TIPOB", type: "VARCHAR(3)", description: "descripcion de tipo de B" },
{ name: "FACILITY_USAGE", type: "VARCHAR(9)", description: "uso de las instalaciones" },
{ name: "SUBS_FIRST_LAC", type: "VARCHAR(8)", description: "Código de lac inicial" },
{ name: "SUBS_LAST_LAC", type: "VARCHAR(7)", description: "Código de lac final" },
{ name: "REDIRECTING_NUMBER", type: "VARCHAR(24)", description: "telefono de redireccion" },
{ name: "MSCLASSMARK", type: "VARCHAR(10)", description: "estacion movil classmark" },
{ name: "CODEC", type: "INTEGER", description: "codigo del decodificador de la llamada" },
{ name: "STATUS_SUSCRIBER", type: "INTEGER", description: "estado del subscriptor" },
{ name: "CHARGING_TYPE", type: "VARCHAR(48)", description: "código de tipo de tarificación" },
{ name: "GGSN_ADDRESS", type: "VARCHAR(32)", description: "direccion del GGSN" },
{ name: "CHARGING_ID", type: "VARCHAR(20)", description: "Código de tarificación" },
{ name: "OPEN_TAS_ID", type: "VARCHAR(40)", description: "identificador del tas" },
{ name: "ICID_VALUE", type: "VARCHAR(50)", description: "identificador de la sesion que relaciona los CDRS tipo STC con el SOC " },
{ name: "FECHA_CARGUE_DWH", type: "DATETIME", description: "Fecha de cargue al DWH" }
];
// ====================================================================================


/**
 * Script Name: Generador de Columnas PostgreSQL
 * Type: Project Browser Script
 * Language: JScript
 */

function OnProjectBrowserScript()
{
    // 1) Validar que se está ejecutando sobre un elemento
    var treeSelectedType = Repository.GetTreeSelectedItemType();
    if (treeSelectedType == otElement)
    {
        var theElement = Repository.GetTreeSelectedObject();
        Session.Output("=======================================");
        Session.Output("Iniciando procesamiento en la tabla: " + theElement.Name);
        ProcessElement(theElement);
    }
    else
    {
        Session.Prompt("Por favor, selecciona un Elemento (Tabla) en el Project Browser.", promptOK);
    }
}

function ProcessElement(theElement)
{
    // 2.1) Cambiar la propiedad Database a "PostgreSQL"
    theElement.Gentype = "PostgreSQL";
    theElement.Update();
    Session.Output("-> Motor de base de datos actualizado a PostgreSQL.");

    var attributes = theElement.Attributes;

    // 4) Recorrer la matriz global de campos
    for (var i = 0; i < tableFields.length; i++)
    {
        var field = tableFields[i];
        
        // --- 5) Aplicar normas del Type y Length ---
        var finalType = "";
        var finalLength = "";
        var originalTypeUpper = field.type.toUpperCase();

        // Extraer el número para el Length
        var numMatch = field.type.match(/\((\d+)/);
        if (numMatch != null && numMatch.length > 1) {
            finalLength = numMatch[1];
        } else {
            var allNums = field.type.match(/\d+/g);
            if (allNums != null && allNums.length > 0) {
                finalLength = allNums[allNums.length - 1];
            }
        }

        // Determinar el Type base
        if (originalTypeUpper.indexOf("VARCHAR") === 0) 
        {
            finalType = "varchar";
        } 
        else 
        {
            // Limpia los números/paréntesis y simula el trim() compatible con EA
            finalType = field.type.replace(/[\d\(\)]/g, '').toLowerCase().replace(/^\s+|\s+$/g, '');
        }

        // --- Buscar si la columna ya existe ---
        var existingAttr = null;
        for (var j = 0; j < attributes.Count; j++)
        {
            var attr = attributes.GetAt(j);
            if (attr.Name.toUpperCase() === field.name.toUpperCase())
            {
                existingAttr = attr;
                break;
            }
        }

        if (existingAttr != null)
        {
            // 4.1) La columna ya existe: Actualizar
            existingAttr.Type = finalType;
            existingAttr.Notes = field.description;
            existingAttr.Stereotype = "column"; // Asignar estereotipo column
            
            if (finalLength !== "") {
                existingAttr.Length = finalLength;
            }
            existingAttr.Update();
            Session.Output("  [Actualizado] Columna: " + field.name + " | Tipo: " + finalType + " | Length: " + finalLength);
        }
        else
        {
            // 4.2) La columna no existe: Crear
            var newAttr = attributes.AddNew(field.name, finalType);
            newAttr.Notes = field.description;
            newAttr.Stereotype = "column"; // Asignar estereotipo column
            
            if (finalLength !== "") {
                newAttr.Length = finalLength;
            }
            newAttr.Update();
            Session.Output("  [Creado] Columna: " + field.name + " | Tipo: " + finalType + " | Length: " + finalLength);
        }
    }

    // Guardar colecciones y refrescar la vista en el Project Browser
    attributes.Refresh();
    theElement.Update();
    //Repository.RefreshModelView(theElement.ElementID);
    
    Session.Output("Script finalizado exitosamente.");
    Session.Output("=======================================");
}

// Ejecutar el script
OnProjectBrowserScript();