!INC Local Scripts.EAConstants-JScript

/*
 * Script Name: Ejecutar SQL Controlado
 * Author: Mauricio Moya (mmoya@arquesoft.com)
 * Purpose: Ejecuta un SQL directo sobre la base de datos
 * Date: 5/12/2017
 */
  
var sql = new Array(
"UPDATE t_objectproperties set Value ='Diligencie esta sección en los tag values de la épica' where PropertyId = 504139"
)
function main() {
	
	for(var i = 0; i < sql.length; i++) {
		Session.Output(i + " de " + sql.length + " : " + sql[i]);
		Repository.Execute (sql[i]);
		
	}
	Session.Output("FIN");

}

main();