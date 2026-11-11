!INC Local Scripts.EAConstants-JScript

/*
Creates the component diagram for the imported SuperApp model
with a layout similar to the source image.

How to use:
1. Import the XMI first.
2. In Enterprise Architect, open the Scripting window.
3. Create a new JScript and paste this content, or save/load this file externally.
4. Select the package "SuperApp Medicion" in the Project Browser.
5. Run the script.
*/

function out(msg)
{
	Session.Output(msg);
}

function findElementRecursive(pkg, name)
{
	var i;
	for (i = 0; i < pkg.Elements.Count; i++)
	{
		var el = pkg.Elements.GetAt(i);
		if (el.Name == name) return el;
	}

	for (i = 0; i < pkg.Packages.Count; i++)
	{
		var child = pkg.Packages.GetAt(i);
		var found = findElementRecursive(child, name);
		if (found != null) return found;
	}
	return null;
}

function ensureComponent(pkg, name)
{
	var el = findElementRecursive(pkg, name);
	if (el != null) return el;

	el = pkg.Elements.AddNew(name, "Component");
	el.Update();
	pkg.Elements.Refresh();
	return el;
}

function findOrCreatePackage(parentPkg, name)
{
	var i;
	for (i = 0; i < parentPkg.Packages.Count; i++)
	{
		var p = parentPkg.Packages.GetAt(i);
		if (p.Name == name) return p;
	}
	var newPkg = parentPkg.Packages.AddNew(name, "");
	newPkg.Update();
	parentPkg.Packages.Refresh();
	return newPkg;
}

function ensureDependency(sourceEl, targetEl)
{
	var i;
	for (i = 0; i < sourceEl.Connectors.Count; i++)
	{
		var c = sourceEl.Connectors.GetAt(i);
		if (c.ClientID == sourceEl.ElementID && c.SupplierID == targetEl.ElementID)
			return c;
	}
	var conn = sourceEl.Connectors.AddNew("", "Dependency");
	conn.SupplierID = targetEl.ElementID;
	conn.Update();
	sourceEl.Connectors.Refresh();
	return conn;
}

function addToDiagram(diagram, element, l, t, r, b)
{
	var dobj = diagram.DiagramObjects.AddNew("", "");
	dobj.ElementID = element.ElementID;
	dobj.left = l;
	dobj.top = t;
	dobj.right = r;
	dobj.bottom = b;
	dobj.Update();
	diagram.DiagramObjects.Refresh();
	return dobj;
}

function ensureDiagramLink(diagram, connector)
{
	var i;
	for (i = 0; i < diagram.DiagramLinks.Count; i++)
	{
		var dl = diagram.DiagramLinks.GetAt(i);
		if (dl.ConnectorID == connector.ConnectorID) return dl;
	}
	var link = diagram.DiagramLinks.AddNew("", "");
	link.ConnectorID = connector.ConnectorID;
	link.Update();
	diagram.DiagramLinks.Refresh();
	return link;
}

function main()
{
	Repository.EnsureOutputVisible("Script");
	out("Starting diagram creation...");

	var rootPkg = Repository.GetTreeSelectedPackage();
	if (rootPkg == null)
	{
		Session.Prompt("Selecciona el package 'SuperApp Medicion' en el Project Browser y ejecuta de nuevo.", promptOK);
		return;
	}

	var whalePkg = findOrCreatePackage(rootPkg, "Whale Cloud Team");
	var login = ensureComponent(whalePkg, "Login");
	var mini = ensureComponent(whalePkg, "MiniPrograms");
	var firebase = ensureComponent(rootPkg, "Eventos firebase");
	var sftp = ensureComponent(rootPkg, "SFTP");
	var pagos = ensureComponent(rootPkg, "0991 pagos digitales");
	var sql = ensureComponent(rootPkg, "SQL Server");
	var avanza = ensureComponent(rootPkg, "Avanza 2");
	var pbi = ensureComponent(rootPkg, "PBI 3");
	var infodec = ensureComponent(rootPkg, "Infodec");
	var clientes = ensureComponent(rootPkg, "Clientes Activos");

	var conns = [];
	conns.push(ensureDependency(login, sftp));
	conns.push(ensureDependency(mini, sftp));
	conns.push(ensureDependency(firebase, sftp));
	conns.push(ensureDependency(infodec, sftp));
	conns.push(ensureDependency(clientes, sftp));
	conns.push(ensureDependency(sftp, sql));
	conns.push(ensureDependency(sql, avanza));
	conns.push(ensureDependency(sql, pbi));
	var diagram = null;
	var i;
	for (i = 0; i < rootPkg.Diagrams.Count; i++)
	{
		var d = rootPkg.Diagrams.GetAt(i);
		if (d.Name == "SuperApp Medicion - Vista Integracion")
		{
			diagram = d;
			break;
		}
	}

	if (diagram == null)
	{
		diagram = rootPkg.Diagrams.AddNew("SuperApp Medicion - Vista Integracion", "Component");
		diagram.Update();
		rootPkg.Diagrams.Refresh();
	}

	while (diagram.DiagramObjects.Count > 0)
	{
		diagram.DiagramObjects.DeleteAt(0, false);
	}
	diagram.DiagramObjects.Refresh();

	while (diagram.DiagramLinks.Count > 0)
	{
		diagram.DiagramLinks.DeleteAt(0, false);
	}
	diagram.DiagramLinks.Refresh();

	addToDiagram(diagram, login, 98, 88, 189, 133);
	addToDiagram(diagram, mini, 96, 161, 190, 201);
	addToDiagram(diagram, firebase, 72, 284, 185, 329);
	addToDiagram(diagram, sftp, 294, 108, 405, 231);
	addToDiagram(diagram, pagos, 303, 162, 373, 192);
	addToDiagram(diagram, sql, 436, 103, 542, 220);
	addToDiagram(diagram, avanza, 591, 85, 687, 138);
	addToDiagram(diagram, pbi, 592, 253, 687, 306);
	addToDiagram(diagram, infodec, 73, 364, 168, 409);
	addToDiagram(diagram, clientes, 72, 499, 172, 547);

	for (i = 0; i < conns.length; i++)
	{
		ensureDiagramLink(diagram, conns[i]);
	}

	diagram.Update();
	Repository.ReloadDiagram(diagram.DiagramID);
	out("Diagrama creado: " + diagram.Name);
}

main();
