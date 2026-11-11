!INC Local Scripts.EAConstants-JScript

function main(ObjectID) {
    var reporting = CreateDocumentGenerator();
    var item as EA.Element;
	var fase as EA.Package;
	var epica as EA.Package;
	var epicaElement as EA.Element;
	item = Repository.GetElementByID(ObjectID);
    
    if (reporting != null && item != null) {
        if (reporting.NewDocument("")) {
			fase = Repository.GetPackageByID(item.PackageID);
			epica = Repository.GetPackageByID(fase.ParentID);
			epicaElement = epica.Element;
            var tagFabrica = epicaElement.TaggedValues.GetByName("Nombre Fábrica");
            var valor = (tagFabrica != null) ? tagFabrica.Value : "";
            if (valor == "Hitss") {
				var success = reporting.DocumentElement(ObjectID, 0, "CLRDT - Logo Hitss");
				if (!success) {
					Session.Output("ERROR: EA no pudo encontrar o aplicar la plantilla 'CLRDT - Logo Hitss'");
				}
			} else if (valor == "SQDM") {
				var success = reporting.DocumentElement(ObjectID, 0, "CLRDT - Logo SQDM");
				if (!success) {
					Session.Output("ERROR: EA no pudo encontrar o aplicar la plantilla 'CLRDT - Logo SQDM'");
				}
			} else if (valor == "Neoris") {
				var success = reporting.DocumentElement(ObjectID, 0, "CLRDT - Logo Neoris");
				if (!success) {
					Session.Output("ERROR: EA no pudo encontrar o aplicar la plantilla 'CLRDT - Logo Neoris'");
				}
			} else if (valor == "Grupo Cinte") {
				var success = reporting.DocumentElement(ObjectID, 0, "CLRDT - Logo Grupo Cinte");
				if (!success) {
					Session.Output("ERROR: EA no pudo encontrar o aplicar la plantilla 'CLRDT - Logo Grupo Cinte'");
				}
			}
            else {
                var success = reporting.DocumentElement(ObjectID, 0, "CLRDT - Logo vacío");
				if (!success) {
					Session.Output("ERROR: EA no pudo encontrar o aplicar la plantilla 'CLRDT - Logo vacío'");
				}
            }
            return reporting.GetDocumentAsRTF();
        }
    }
    return "";
}