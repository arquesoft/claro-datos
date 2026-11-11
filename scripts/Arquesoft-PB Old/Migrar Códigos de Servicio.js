/*
 * Script Name: Crear PackagingComponents con Mapeo de Tags
 * Author: Gemini AI
 * Profile: Claro Datos
 */

function main() {
    // --- CONFIGURACIÓN DE PERFIL ---
    var mdgName = "Claro Datos"; 
    var stereotypeName = "Código de Servicio";
    
    // --- MATRIZ DE DATOS ---
    var elementosParaCrear = [
{"name": "0000_ADMON_PERFILES_YB", "Dominio": "ADMINISTRACION", "Ambiente": "PRODUCTIVO", "Criticidad": " NORMAL", "Periodicidad": " ", "Hora": " ", "Regulatorio": "No", "Descripcion": "", "Herramienta": "ODI" },
{"name": "0001_PREP_CALL_TICKETS", "Dominio": "PREPAGO", "Ambiente": "PRODUCTIVO", "Criticidad": "NORMAL", "Periodicidad": "DIARIO", "Hora": "04:30:00", "Regulatorio": "No", "Descripcion": "-", "Herramienta": "ODI" },
{"name": "0002_PREP_CONF_TICKETS", "Dominio": "PREPAGO", "Ambiente": "PRODUCTIVO", "Criticidad": "NORMAL", "Periodicidad": "DIARIO", "Hora": "04:30:00", "Regulatorio": "No", "Descripcion": "-", "Herramienta": "ODI" },
{"name": "0004_PREP_METRICAS_GAI", "Dominio": "PREPAGO", "Ambiente": "PRODUCTIVO", "Criticidad": "NORMAL", "Periodicidad": "DIARIO", "Hora": "11:00:00", "Regulatorio": "No", "Descripcion": "Generación automática de datos para las métricas prepago de la Gerencia de Aseguramiento de Ingresos.", "Herramienta": "ODI" },
{"name": "0008_VOZ_TRAFICO_018000_YB", "Dominio": "VOZ", "Ambiente": "PRODUCTIVO", "Criticidad": "NORMAL", "Periodicidad": "DIARIO", "Hora": "07:00:00", "Regulatorio": "No", "Descripcion": "", "Herramienta": "ODI" },
{"name": "0009_VOZ_TRAFICO_SALIDA_CONS", "Dominio": "VOZ", "Ambiente": "PRODUCTIVO", "Criticidad": "NORMAL", "Periodicidad": "MENSUAL", "Hora": "05:00:00", "Regulatorio": "No", "Descripcion": "", "Herramienta": "ODI" },
{"name": "0012_PREP_PROVIDERS_YB", "Dominio": "PREPAGO", "Ambiente": "PRODUCTIVO", "Criticidad": "NORMAL", "Periodicidad": "MENSUAL", "Hora": "10:00:00", "Regulatorio": "No", "Descripcion": "", "Herramienta": "ODI" },
{"name": "0013_VOZ_TRAFICO_SERIES_OPERAD", "Dominio": "VOZ", "Ambiente": "PRODUCTIVO", "Criticidad": "NORMAL", "Periodicidad": "DIARIO", "Hora": "07:15:00", "Regulatorio": "No", "Descripcion": "-", "Herramienta": "ODI" }

    ];

    var parentPackage as EA.Package;
    parentPackage = Repository.GetTreeSelectedPackage();

    if (parentPackage != null && parentPackage.ObjectType == 5) {
        Session.Output("Iniciando creación con nombres técnicos de Tags...");
        
        for (var i = 0; i < elementosParaCrear.length; i++) {
            var data = elementosParaCrear[i];
            
            var newPkg as EA.Package;
            newPkg = parentPackage.Packages.AddNew(data.name, "Package");
            newPkg.Update();
            
            var pkgElement as EA.Element;
            pkgElement = newPkg.Element;
            
            if (pkgElement != null) {
                // 1. Aplicar Estereotipo y Sincronizar
                pkgElement.StereotypeEx = mdgName + "::" + stereotypeName;
                pkgElement.Update();
                pkgElement.SynchTaggedValues(mdgName, stereotypeName);
                pkgElement.TaggedValues.Refresh();
                
                // 2. Mapear valores de la matriz a los Nombres Técnicos de los Tags
                updateTag(pkgElement, "Dominio Código de Servicio", data.Dominio);
                updateTag(pkgElement, "Ambiente Código de Servicio", data.Ambiente); 
                updateTag(pkgElement, "Criticidad Código de Servicio", data.Criticidad);
                updateTag(pkgElement, "Periodicidad Código de Servicio", data.Periodicidad);
                updateTag(pkgElement, "Hora ejecución", data.Hora);
                updateTag(pkgElement, "Es regulatorio", data.Regulatorio);
                updateTag(pkgElement, "Herramienta Código de Servicio", data.Herramienta);
                updateTag(pkgElement, "Descripción", data.Descripcion);
                
                // Notas generales
                pkgElement.Notes = data.Descripcion;
                pkgElement.Update();

                // 3. Forzar identidad PackagingComponent
                var sql = "UPDATE t_object SET NType = 20 WHERE Object_ID = " + pkgElement.ElementID;
                Repository.Execute(sql);
                
                Session.Output("Creado: " + data.name + " con tags técnicos actualizados.");
            }
        }
        
        parentPackage.Packages.Refresh();
        Repository.RefreshModelView(parentPackage.PackageID);
        Session.Output("--- Proceso Finalizado ---");
        
    } else {
        Session.Prompt("Selecciona un paquete en el Project Browser.", 1);
    }
}

function updateTag(element, tagName, value) {
    var tags as EA.Collection;
    tags = element.TaggedValues;
    for (var j = 0; j < tags.Count; j++) {
        var tag as EA.TaggedValue;
        tag = tags.GetAt(j);
        if (tag.Name == tagName) {
            tag.Value = value;
            tag.Update();
            return;
        }
    }
}

main();