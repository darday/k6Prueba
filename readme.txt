Prueba de carga con k6

1. Tecnologias y versiones usadas
- k6 v2.0.0-rc1
- Git 2.47.1
- Windows PowerShell 5.1 o superior

2. Estructura del ejercicio
- data/users.csv: archivo parametrizado con usuarios y contrasenas.
- scripts/login-load-test.js: script principal de la prueba de carga.
- results/summary.json: reporte generado por k6 al ejecutar la prueba.
- conclusiones.txt: hallazgos y conclusiones del ejercicio.

3. Prerrequisitos
- Tener k6 instalado y disponible en PATH.
- Tener acceso a internet para consumir https://fakestoreapi.com/auth/login
- Estar ubicado en la raiz del proyecto.

4. Ejecucion paso a paso

1. Clonar el repositorio 
   git clone https://github.com/darday/k6Prueba.git

2. Verificar la version de k6:
   k6 version

3. Ejecutar la prueba base de 20 TPS durante 1 minuto:
   k6 run scripts/login-load-test.js

4. Ejecutar la prueba con parametros personalizados:
   $env:RATE="25"
   $env:DURATION="2m"
   k6 run scripts/login-load-test.js

5. Revisar el resumen generado:
   - Archivo: results/summary.json
   - Salida estandar de k6


5. Criterios validados en el script
- Throughput objetivo: al menos 20 TPS mediante el escenario constant-arrival-rate.
- Tiempo de respuesta maximo permitido: 1500 ms.
- Tasa de error aceptable: menor a 3%.
- Codigo esperado del servicio: HTTP 201 Created.



6. Observaciones
- En la validacion real del endpoint, el login respondio con HTTP 201 Created y token.
- El script marca como error cualquier respuesta distinta de 201 mediante expectedStatuses.
- El archivo CSV entregado en el enunciado ya esta cargado en data/users.csv.
