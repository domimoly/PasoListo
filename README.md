<div align="center">

# TransitBorder

### Vista del funcionario de Aduanas y del oficial de PDI

Prototipo móvil para el control fronterizo: validar la identidad de una persona, registrar el tránsito de un menor de edad y verificar una autorización notarial de viaje.

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-41_pruebas-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)

</div>

**Asignatura:** RQY1102 – Ingeniería de Software · Duoc UC · 2026.

> Proyecto académico con datos ficticios. No pertenece al Servicio Nacional de Aduanas ni a la PDI, y no se conecta a ningún registro real.

| Panel | Validar identidad | Registrar menor | Documento notarial |
|---|---|---|---|
| ![Panel del funcionario](capturas/panel.png) | ![Alerta en la validación de identidad](capturas/identidad-alerta.png) | ![Menor registrado con su folio](capturas/menor.png) | ![Autorización notarial válida](capturas/notarial.png) |

## Equipo

TransitBorder fue un trabajo de cuatro personas. **Este repositorio contiene solo la vista del funcionario, que estuvo a cargo de Dominga Ruiz.**

| Integrante | Rol en el proyecto |
|---|---|
| **Dominga Ruiz** ([domimoly](https://github.com/domimoly)) | Jefa de proyecto · vista del funcionario de Aduanas y PDI |
| **Armando Rosselot** | Análisis de requerimientos y documentación |
| **Rayén Aguayo** | Arquitectura de software y diseño de la base de datos |
| **Fabián Mondaca** | Desarrollo y pruebas de calidad |

## 1. Contexto del proyecto

El encargo era modelar un sistema que redujera los tiempos de espera en las aduanas chilenas, uniendo en una plataforma los trámites de Aduanas, la PDI y el SAG. El grupo hizo la planificación, la especificación de requisitos (IEEE 830), los diagramas de arquitectura y un prototipo por perfil: pasajero, funcionario, inspector del SAG y administrador de TI.

Esta vista cubre tres de los requisitos funcionales:

| Requisito | Pantalla |
|---|---|
| **RF-01** Registro de menores de edad | Registrar Menor de Edad |
| **RF-02** Validación de identidad de personas | Validar Identidad |
| **RF-03** Verificación de documento notarial | Verificar Documento Notarial |

## 2. Cómo se hizo

La primera versión se generó con **Google AI Studio** con prompts escritos para esta vista y se fue corrigiendo con la planilla de pruebas. Después se separó en componentes, se corrigieron las validaciones y los casos de la planilla se pasaron a pruebas automáticas.

## 3. Qué valida

| Dato | Regla |
|---|---|
| RUT | Formato `12.345.678-5`, con o sin puntos, y dígito verificador correcto |
| Pasaporte | De 6 a 9 letras o números |
| Nombre | Mínimo 5 letras, sin números |
| Fecha de nacimiento | No puede ser futura y la persona debe tener menos de 18 años |
| Acompañante | No puede tener el mismo documento que el menor |
| Folio notarial | De 4 a 10 dígitos |
| Fecha del documento notarial | No puede ser futura ni tener más de 10 años |
| Contraseña nueva | Mínimo 6 caracteres |

## 4. Qué es simulado

No hay servidor ni base de datos: las respuestas se deciden en el navegador y todo se borra al recargar la página.

| Para probar | Dato |
|---|---|
| Iniciar sesión | RUT `11.111.111-1`, contraseña `admin1234` |
| Recuperar la contraseña | Código `1234` |
| Documento con alerta | RUT `99.999.999-9` |
| Autorización rechazada | Folio `0000` |

## Pruebas

Son 41 pruebas con Vitest y Testing Library. Incluyen los 22 casos de la planilla de pruebas del proyecto, con su mismo código (`CP-001` a `CP-022`).

```powershell
npm test
```

## Instrucciones de ejecución

Requisito: Node.js 20 o superior.

```powershell
git clone https://github.com/domimoly/TransitBorder.git
cd TransitBorder
npm install
npm run dev
```

La aplicación queda en <http://localhost:5173>.

## Estructura

```
src/
├── pantallas/          Login, Recuperar, Panel, Identidad, Menor y Notarial
├── App.tsx             Marco del teléfono y navegación entre pantallas
├── Campo.tsx           Campo de formulario con su mensaje de error
├── Pantalla.tsx        Encabezado, botón de volver y tarjeta de resultado
├── useFormulario.ts    Datos y errores de cada formulario
├── validaciones.ts     Reglas de validación
└── datos.ts            Datos ficticios de la demostración
```
