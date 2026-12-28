<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="capturas/logo-oscuro.svg">
  <img src="capturas/logo.svg" alt="PasoListo" width="260">
</picture>

# PasoListo

### Trámites y control de pasos fronterizos

Una página web donde el pasajero declara su vehículo, a los menores que viajan con él y lo que trae para el SAG antes de llegar al paso, y donde la PDI, el SAG y el administrador hacen su parte del control.

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-4-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)
![Spring Cloud](https://img.shields.io/badge/Spring_Cloud-Eureka_y_Gateway-6DB33F?style=for-the-badge&logo=spring&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-8-4479A1?style=for-the-badge&logo=mysql&logoColor=white)

### [Abrir PasoListo en línea](https://domimoly.github.io/PasoListo/)

</div>

**Asignatura:** RQY1102 – Ingeniería de Software · Duoc UC · 2026.

> Proyecto académico con datos ficticios. No pertenece al Servicio Nacional de Aduanas, a la PDI ni al SAG, y no se conecta a ningún registro real. En el informe del curso el proyecto se llama TransitBorder.

![Resumen del administrador](capturas/admin-resumen.png)

## El caso

Según el caso del curso, en el paso Los Libertadores se han registrado esperas de 8 a 20 horas, en parte porque muchas personas llegan sin sus papeles y llenan los formularios en la ventanilla. PasoListo adelanta ese trabajo: el pasajero envía todo desde su casa y el funcionario solo lee un código.

## Vistas

**Pasajero.** Declara un vehículo, el viaje de un menor o productos para el SAG. Guarda borradores, descarga su comprobante en PDF, muestra su código QR en el paso y corrige un trámite rechazado sin escribirlo de nuevo.

![Vista del pasajero](capturas/pasajero.png)

**Funcionario de la PDI y Aduanas.** Valida identidades, registra menores, verifica permisos notariales y decide los cruces. Al leer un código ve de inmediato si los documentos, el permiso o la aduana argentina tienen avisos.

![Vista del funcionario](capturas/funcionario.png)

**Inspector del SAG.** Revisa las declaraciones juradas y resuelve las alertas de productos sin certificado. Las que escala quedan para el supervisor regional.

![Vista del inspector del SAG](capturas/sag.png)

**Administrador TI.** Panel de escritorio con tránsitos, registros, alertas, reportes, infraestructura, dispositivos, auditoría y usuarios. Crea las cuentas de los funcionarios y puede enviar un tránsito a inspección, pero no autorizar un cruce.

![Reportes](capturas/admin-reportes.png)

![Estado de los microservicios](capturas/admin-infraestructura.png)

Todas las vistas tienen ayuda y un menú de accesibilidad con tamaño de texto, alto contraste, lectura más fácil y lectura en voz alta.

## Arquitectura

El backend sigue el diagrama de componentes del informe: un punto de entrada que reparte las solicitudes y seis microservicios, cada uno con su propia base de datos.

```mermaid
flowchart LR
  P[Página en React] --> G[ms-gateway]
  G --> S[ms-seguridad]
  G --> I[ms-identidad]
  G --> D[ms-documentos]
  G --> V[ms-vehiculos]
  G --> N[ms-notificaciones]
  G --> R[ms-reportes]
  E[ms-eureka] -.-> G
```

| Servicio | Puerto | Qué hace |
|---|---|---|
| `ms-gateway` | 8080 | Entrega la página, reparte cada ruta y cambia la sesión por un pase interno de un minuto |
| `ms-eureka` | 8761 | Registro donde los servicios se encuentran entre sí |
| `ms-seguridad` | 8081 | Cuentas, roles, contraseñas y segundo paso |
| `ms-identidad` | 8082 | Controles de identidad, menores y permisos notariales |
| `ms-documentos` | 8083 | Trámites, declaraciones del SAG y su revisión |
| `ms-vehiculos` | 8084 | Tránsitos y dispositivos de los pasos |
| `ms-notificaciones` | 8085 | Alertas del SAG y mensajes |
| `ms-reportes` | 8086 | Reportes, auditoría y estado de los servicios |

- Las consultas entre servicios van por REST. Los avisos se guardan primero en una fila propia y se entregan en segundo plano: si el servicio de destino está apagado, llegan cuando vuelve, y si uno falla se reintenta sin detener a los demás.
- Las rutas `/interno` solo aceptan a otro servicio y el gateway no las publica.
- `comun` es una biblioteca con lo que comparten: validaciones, cifrado, pase interno y fila de envíos.

## Equipo

| Integrante | Rol en el proyecto |
|---|---|
| **Dominga Ruiz** ([domimoly](https://github.com/domimoly)) | Jefa de proyecto · vista del funcionario de Aduanas y PDI |
| **Armando Rosselot** | Análisis de requerimientos y documentación |
| **Rayén Aguayo** | Arquitectura de software y diseño de la base de datos |
| **Fabián Mondaca** | Desarrollo y pruebas de calidad |

El grupo hizo la planificación, la especificación de requisitos (IEEE 830), los diagramas de arquitectura y un prototipo móvil por perfil. Esta versión une los cuatro perfiles en una sola página, pasa el administrador a un panel de escritorio y agrega el backend. La vista del funcionario partió de una versión generada con Google AI Studio.

## Cómo probarlo

### En línea

La [versión en línea](https://domimoly.github.io/PasoListo/) es una demostración en GitHub Pages con los cuatro perfiles. Como ahí no hay servidor, las reglas del backend se imitan en el navegador (`frontend/src/demo`): lo que se escribe queda en esa pestaña y se borra al recargar. GitHub Actions corre las pruebas y la publica con cada cambio.

### En su equipo

Requisitos: Java 17 y Node.js 22, o superiores.

En Windows, abra `iniciar.cmd`. Prepara la página, compila y enciende los servicios con bases de datos en memoria, y abre <http://localhost:8080>. Necesita unos 3 GB de memoria libre. Lo que escribe cada servicio queda en `backend/registros`.

Las cuentas de prueba usan la contraseña `transito2026`. Las cuatro primeras están en la pantalla de entrada:

| Cuenta | Documento |
|---|---|
| Pasajera | `44.444.444-4` |
| Funcionaria PDI | `11.111.111-1` |
| Inspector SAG | `22.222.222-2` |
| Administradora | `33.333.333-3` |
| Supervisora regional del SAG | `55.555.555-5` |

| Para probar | Dato |
|---|---|
| Documento con alerta | RUN `99.999.999-9` |
| Permiso notarial rechazado | Folio `0000` |
| Vehículo con aviso de la aduana argentina | Patente `AF123GT` |
| Alerta para el SAG | Declarar un producto sin certificado |

### Para desarrollar la página

Con los servicios encendidos por `iniciar.cmd`:

```powershell
cd frontend
npm install
npm run dev
```

`npm run build` prepara la página que entrega el gateway, sin nada de la demostración. `npm run demo` prepara la versión en línea.

### Con MySQL y Docker

Copie `.env.example` como `.env`, complete las tres claves (`JWT_SECRET` necesita 32 caracteres o más) y ejecute `docker compose up --build`. Solo se publica el puerto 8080. Con `DEMO=false` no se crean las cuentas de prueba ni se muestran códigos en pantalla.

## Requisitos funcionales

| Requisito | Estado | Dónde está |
|---|---|---|
| RF-01 Registro de menores | Listo | El pasajero lo envía antes o el funcionario lo registra en el paso |
| RF-02 Validación de identidad | Listo, con un registro simulado | Funcionario, Identidad |
| RF-03 Verificación del documento notarial | Listo, con un registro simulado | Funcionario, Permisos, y al revisar un viaje de menor |
| RF-04, RF-12 Declaraciones juradas del SAG | Listo | Pasajero, animales o productos |
| RF-05 Ingreso electrónico de vehículos | Listo | Pasajero, vehículo |
| RF-06 Formulario de vehículos en dos copias | Listo | PDF con copia para la aduana y para el conductor |
| RF-07 Validación de formularios | Listo | En la página y en el servidor |
| RF-08 Lista dinámica de documentos | Listo | Cambia con la nacionalidad, el trámite y el tipo de cruce |
| RF-09 Alerta de productos prohibidos | Listo, el correo es simulado | Punto rojo en el menú y sonido en el SAG, más un mensaje a su casilla |
| RF-10 Envío automático al SAG | Listo | La declaración aparece al instante y se descarga en PDF |
| RF-11 Comprobante digital | Listo, el correo es simulado | PDF con folio, resumen y código QR |
| RF-13 Código QR | Listo | En el trámite y en el PDF |
| RF-14 Notificar errores por correo | Listo, el correo es simulado | Mensaje con el motivo y un enlace para corregir |
| RF-15 Estado del trámite | Listo | Con la cuenta o con el folio y el documento |
| RF-16, RF-17 Reportes en PDF y Excel | Listo | Ingresos y salidas de personas y vehículos, menores y SAG, por paso y fechas |
| RF-18 Borradores | Listo | Se retoman desde cualquier equipo |
| RF-19 Cuentas de usuario | Listo | Registro, recuperación y cambio de contraseña. El administrador crea las de los funcionarios |
| RF-20 Acceso por rol | Listo | Entrada propia para funcionarios en `/funcionarios` |

## Requisitos no funcionales

| Requisito | Estado |
|---|---|
| RNF-01, RNF-04 Seguridad y AES-256 | Parcial: nombres, correos, documentos de menores y mensajes van cifrados con AES-256. El documento de la cuenta y los datos de los camiones no, porque se usan para buscar. HTTPS y firewall dependen del servidor |
| RNF-02, RNF-13 Respuesta en 2 segundos y búsquedas rápidas | Casi: con 30 consultas a la vez en un equipo de 2 núcleos, el 95 % respondió en menos de 1,5 segundos y el reporte más lento tardó 2,1 |
| RNF-05 Alerta de riesgo del SAG | Listo: la página consulta cada 2 segundos |
| RNF-06 Multiplataforma | Listo: celular, tablet y computador |
| RNF-07 Compatibilidad con lectores QR | Preparado para lectores que escriben como teclado (HID). No se probó con un lector físico |
| RNF-08 Roles y segundo factor | Listo: cada rol tiene sus rutas y el administrador pide un código |
| RNF-09 Manejo de fallos | Listo: indica el campo, el problema y cómo corregirlo |
| RNF-10 Integridad | Listo: cada dato tiene un solo servicio dueño, los avisos entre servicios no se pierden y se advierte si dos personas deciden a la vez |
| RNF-11 Usabilidad | Ayuda por perfil y accesibilidad. No se midió con usuarios |
| RNF-14 Monitoreo | Listo: estado, memoria y base de datos de cada microservicio, sin Kibana |
| RNF-15 Reglas de validación | Listo: RUN, patentes, edad y plazo |
| RNF-03, RNF-12 Disponibilidad de 99,9 % y escalado automático | No incluidos: dependen de la infraestructura donde se instale. Cada servicio se puede escalar por separado |

## Seguridad

- Cada servicio revisa el rol por su cuenta y rechaza las rutas que no le corresponden.
- El token de la sesión no sirve para hablar directo con un servicio: solo el gateway puede cambiarlo por un pase.
- Las contraseñas se guardan con BCrypt. Cambiar la contraseña cierra las otras sesiones.
- Cinco contraseñas incorrectas bloquean la cuenta por 5 minutos y quedan en la auditoría con su dirección IP.
- Los códigos de 6 dígitos duran 5 minutos. Después de cinco incorrectos, o de pedir cinco seguidos, hay que esperar 15 minutos.
- Cerrar sesión la termina también en el servidor.
- La sesión se cierra sola si no se usa: 15 minutos para los funcionarios y 30 para los pasajeros, con un aviso un minuto antes.
- El funcionario elige su propia contraseña. El administrador crea la cuenta, pero nunca la conoce.
- El servidor solo acepta las opciones que aparecen en los formularios.
- Consultar un folio exige el documento de quien hizo el trámite.
- Las claves van en variables de entorno y los errores no muestran detalles internos.

## Qué es simulado

Los registros de identidad, de notarías y de la aduana argentina, los dispositivos de los pasos y los cruces son datos inventados. Los correos no salen a internet: quedan en la sección Mensajes de cada cuenta. En la versión en línea también es inventado el estado de los microservicios.

## Pruebas

Son 186 pruebas: 94 en la página (Vitest), 15 de ellas para la demostración, y 92 en los servicios (JUnit). GitHub Actions corre todas en cada pull request. Los casos de la planilla del proyecto conservan su código, de `CP-001` a `CP-022`. `CP-013` ya no aplica porque el nombre del pasajero ahora lo entrega el sistema.

```powershell
cd frontend; npm test
cd ../backend; .\mvnw test
```

## Estructura

```
backend/    Microservicios en Spring Boot, uno por carpeta, y la biblioteca comun
frontend/   Página en React: paginas por rol, componentes, utilidades y la demostración en línea
docs/       Casos de prueba y manual del funcionario
capturas/   Imágenes de este documento
```
