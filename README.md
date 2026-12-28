<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="capturas/logo-oscuro.svg">
  <img src="capturas/logo.svg" alt="PasoListo" width="280">
</picture>

# Trámites listos antes de llegar a la frontera

El pasajero declara su vehículo, a los menores que viajan con él y lo que trae para el SAG. En el paso, la PDI, el SAG y el administrador hacen su parte del control.

### [Abrir PasoListo](https://domimoly.github.io/PasoListo/)

![React](https://img.shields.io/badge/React-61DAFB?style=flat-square&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=flat-square&logo=springboot&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat-square&logo=docker&logoColor=white)

</div>

![Resumen del administrador](capturas/admin-resumen.png)

Según el caso del curso, en el paso Los Libertadores se han registrado esperas de 8 a 20 horas, en parte porque muchas personas llegan sin sus papeles y llenan los formularios en la ventanilla. PasoListo adelanta ese trabajo: todo se envía desde la casa y el funcionario solo lee un código.

> Proyecto académico de Ingeniería de Software (RQY1102), Duoc UC, 2026. Los datos son ficticios. No pertenece a Aduanas, a la PDI ni al SAG, y no se conecta a ningún registro real. En el informe del curso se llama TransitBorder.

## Qué hace cada perfil

- **Pasajero.** Declara un vehículo, el viaje de un menor o productos para el SAG. Guarda borradores, descarga su comprobante en PDF, muestra su código QR y corrige un trámite rechazado sin escribirlo de nuevo.
- **Funcionario de la PDI y Aduanas.** Valida identidades, registra menores, verifica permisos notariales y decide los cruces. Al leer un código ve si los documentos, el permiso o la aduana argentina tienen avisos.
- **Inspector del SAG.** Revisa las declaraciones juradas y resuelve las alertas de productos sin certificado. Las que escala quedan para el supervisor regional.
- **Administrador.** Ve tránsitos, reportes, auditoría y el estado de los servicios. Crea las cuentas de los funcionarios y puede enviar un tránsito a inspección, pero no autorizar un cruce.

Funciona en celular, tablet y computador. Todas las vistas tienen ayuda y un menú de accesibilidad con tamaño de texto, alto contraste, lectura más fácil y lectura en voz alta.

| | |
|---|---|
| ![Trámites del pasajero](capturas/pasajero.png) | ![Inicio del funcionario](capturas/funcionario.png) |
| ![Declaraciones para el SAG](capturas/sag.png) | ![Reportes del administrador](capturas/admin-reportes.png) |

## Con qué está hecho

| Parte | Tecnología | Carpeta |
|---|---|---|
| Página | React, TypeScript y Tailwind CSS | `frontend/` |
| Servicios | Java 17, Spring Boot y Spring Cloud, con Eureka y un gateway | `backend/` |
| Datos | MySQL, con una base por servicio. En la prueba local, H2 en memoria | `backend/` |
| Pruebas | Vitest en la página y JUnit en los servicios | `frontend/src`, `backend/*/src/test` |
| Publicación | GitHub Actions y GitHub Pages para la demostración, Docker para el sistema completo | `.github/`, `docker-compose.yml` |
| Documentos | [Manual del funcionario](docs/manual-funcionario.docx) y [casos de prueba](docs/casos-de-prueba.xlsx) | `docs/` |

## Cómo funciona

La página habla con un solo punto de entrada, que reparte cada solicitud entre seis microservicios.

```mermaid
flowchart LR
    P[Página<br>en React] --> G[ms-gateway]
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

<details>
<summary><b>Cómo se comunican los servicios</b></summary>

- Las consultas van por REST. Las rutas `/interno` solo aceptan a otro servicio y el gateway no las publica.
- Los avisos se guardan primero en una fila propia y se entregan en segundo plano. Si el servicio de destino está apagado, llegan cuando vuelve. Si uno falla, se reintenta sin detener a los demás.
- `comun` es una biblioteca con lo que comparten: validaciones, cifrado, pase interno y fila de envíos.

El administrador ve el estado de cada servicio en Infraestructura:

![Estado de los microservicios](capturas/admin-infraestructura.png)

</details>

## Cómo probarlo

**En línea.** La [demostración](https://domimoly.github.io/PasoListo/) tiene los cuatro perfiles y no necesita instalar nada. Como ahí no hay servidor, las reglas del backend se imitan en el navegador y lo que escribes se borra al recargar.

**En tu computador.** Con Java 17 y Node.js 22, o superiores, abre `iniciar.cmd` en Windows. Compila todo, enciende los servicios con bases en memoria y abre <http://localhost:8080>. Necesita unos 3 GB de memoria libre.

Las cuentas de prueba usan la contraseña `transito2026`:

| Cuenta | Documento |
|---|---|
| Pasajera | `44.444.444-4` |
| Funcionaria PDI | `11.111.111-1` |
| Inspector SAG | `22.222.222-2` |
| Supervisora regional del SAG | `55.555.555-5` |
| Administradora | `33.333.333-3` |

Las 187 pruebas (94 de la página y 93 de los servicios) se corren así, y GitHub Actions las repite en cada pull request:

```powershell
cd frontend; npm install; npm test
cd ../backend; .\mvnw test
```

<details>
<summary><b>Datos para ver las alertas</b></summary>

| Para probar | Dato |
|---|---|
| Documento con alerta | RUN `99.999.999-9` |
| Permiso notarial rechazado | Folio `0000` |
| Vehículo con aviso de la aduana argentina | Patente `AF123GT` |
| Alerta para el SAG | Declarar un producto sin certificado |

</details>

<details>
<summary><b>Cambiar la página</b></summary>

Con los servicios encendidos por `iniciar.cmd`:

```powershell
cd frontend
npm install
npm run dev
```

| Comando | Qué hace |
|---|---|
| `npm run build` | Prepara la página que entrega el gateway, sin nada de la demostración |
| `npm run demo` | Prepara la versión en línea |

Lo que escribe cada servicio queda en `backend/registros`.

</details>

<details>
<summary><b>Con MySQL y Docker</b></summary>

Copia `.env.example` como `.env`, completa las tres claves y enciende todo. `JWT_SECRET` necesita 32 caracteres o más.

```powershell
docker compose up --build
```

Solo se publica el puerto 8080. Con `DEMO=false` no se crean las cuentas de prueba ni se muestran códigos en pantalla.

</details>

## Requisitos del curso

| Requisitos | Estado |
|---|---|
| 20 funcionales | Los 20 listos. La identidad, la notaría y los correos son simulados |
| 15 no funcionales | 7 listos, 6 parciales y 2 que dependen del servidor donde se instale |

<details>
<summary><b>Requisitos funcionales</b></summary>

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

</details>

<details>
<summary><b>Requisitos no funcionales</b></summary>

| Requisito | Estado |
|---|---|
| RNF-01, RNF-04 Seguridad y AES-256 | Parcial: nombres, correos, documentos de menores y mensajes van cifrados con AES-256. El documento de la cuenta y los datos de los camiones no, porque se usan para buscar. HTTPS y firewall dependen del servidor |
| RNF-02, RNF-13 Respuesta en 2 segundos y búsquedas rápidas | Casi: con 30 consultas a la vez en un equipo de 2 núcleos, el 95 % respondió en menos de 1,5 segundos y el reporte más lento tardó 2,1 |
| RNF-03, RNF-12 Disponibilidad de 99,9 % y escalado automático | No incluidos: dependen de la infraestructura donde se instale. Cada servicio se puede escalar por separado |
| RNF-05 Alerta de riesgo del SAG | Listo: la página consulta cada 2 segundos |
| RNF-06 Multiplataforma | Listo: celular, tablet y computador |
| RNF-07 Compatibilidad con lectores QR | Preparado para lectores que escriben como teclado (HID). No se probó con un lector físico |
| RNF-08 Roles y segundo factor | Listo: cada rol tiene sus rutas y el administrador pide un código |
| RNF-09 Manejo de fallos | Listo: indica el campo, el problema y cómo corregirlo |
| RNF-10 Integridad | Listo: cada dato tiene un solo servicio dueño, los avisos entre servicios no se pierden y se advierte si dos personas deciden a la vez |
| RNF-11 Usabilidad | Ayuda por perfil y accesibilidad. No se midió con usuarios |
| RNF-14 Monitoreo | Listo: estado, memoria y base de datos de cada microservicio, sin Kibana |
| RNF-15 Reglas de validación | Listo: RUN, patentes, edad y plazo |

</details>

Los [casos de prueba](docs/casos-de-prueba.xlsx) conservan su código en las pruebas automáticas, de `CP-001` a `CP-022`. `CP-013` ya no aplica porque el nombre del pasajero lo entrega el sistema.

## Límites

- Los registros de identidad, de notarías y de la aduana argentina, los dispositivos de los pasos y los cruces son datos inventados.
- Los correos no salen a internet: quedan en la sección Mensajes de cada cuenta.
- Sin el modo de prueba (`DEMO=false`) solo pueden entrar los pasajeros, porque todavía faltan una primera cuenta de administrador y el envío real de los códigos.
- En la versión en línea, el estado de los microservicios también es inventado.

## Seguridad

- **Sesión.** Las contraseñas se guardan con BCrypt. Cambiar la contraseña cierra las otras sesiones. Cerrar sesión la termina también en el servidor, y si no se usa se cierra sola: 15 minutos para los funcionarios y 30 para los pasajeros.
- **Intentos.** Cinco contraseñas incorrectas bloquean la cuenta por 5 minutos y quedan en la auditoría con su dirección IP. Los códigos duran 5 minutos; después de cinco incorrectos, o de pedir cinco seguidos, hay que esperar 15.
- **Permisos.** Cada servicio revisa el rol por su cuenta. El token de la sesión no sirve para hablar directo con un servicio: solo el gateway puede cambiarlo por un pase. No se aceptan tokens comprimidos ni demasiado largos.
- **Datos.** El servidor solo acepta las opciones que aparecen en los formularios, y consultar un folio exige el documento de quien hizo el trámite.
- **Cuentas de funcionarios.** El administrador las crea, pero cada persona elige su contraseña con un código.
- **Claves.** Van en variables de entorno, y los errores no muestran detalles internos.

## Equipo

| Integrante | Rol en el proyecto |
|---|---|
| **Dominga Ruiz** ([domimoly](https://github.com/domimoly)) | Jefa de proyecto y vista del funcionario de Aduanas y PDI |
| **Armando Rosselot** | Análisis de requerimientos y documentación |
| **Rayén Aguayo** | Arquitectura de software y diseño de la base de datos |
| **Fabián Mondaca** | Desarrollo y pruebas de calidad |

El grupo hizo la planificación, la especificación de requisitos (IEEE 830), los diagramas de arquitectura y un prototipo móvil por perfil. Esta versión une los cuatro perfiles en una sola página, pasa el administrador a un panel de escritorio y agrega el backend. La vista del funcionario partió de una versión generada con Google AI Studio.

Las condiciones de uso están en [LICENSE](LICENSE).
