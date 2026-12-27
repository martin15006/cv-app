---
estado: aprobado
---

# Cláusulas · cv-app

> Reglas que no se negocian en este proyecto. Todo pacto se revisa contra ellas.
> Una cláusula aprobada cambia solo con el OK explícito de Martín, anotado en el historial.

| ID | Cláusula | Por qué | Origen |
|---|---|---|---|
| **CL-01** | La app es React + Vite en el navegador y Supabase para los datos; no hay servidor propio. | No hay nada que mantener encendido (inferido). | diseño §3 + código |
| **CL-02** | Toda tabla tiene RLS: cualquiera lee y solo quien inició sesión escribe. La llave `service_role` nunca llega al navegador. | Si falla, cualquiera puede editar el CV. | diseño §5 + código |
| **CL-03** | Los datos del CV se editan en `/admin`; ninguno va escrito fijo en el código. | Poder actualizar el CV sin programar. | diseño §1 |
| **CL-04** | Todo cambio de base de datos es un archivo SQL nuevo y numerado en `sql/`, y lo corre Martín. | La base en línea solo la toca él. | CLAUDE.md + código |
| **CL-05** | El PDF se genera en el navegador con texto real, que se puede seleccionar. | Los filtros automáticos de las empresas tienen que poder leerlo. | diseño §8 + código |
| **CL-06** | Nombres de tablas y funciones en español. Las llaves van solo en `.env`, que no se sube. | Coherencia y seguridad (inferido). | código + diseño §11 |
| **CL-07** | La web pública conserva el diseño «El Monarca». | Es la identidad del proyecto (inferido). | diseño §6 |

## Stack fijo

- React 19, Vite 8, React Router 7
- Supabase (Postgres, Auth, RLS)
- `@react-pdf/renderer` 4, Vitest, oxlint

## Historial

| Fecha | Cambio | Motivo |
|---|---|---|
| 2026-12-27 | Primera versión (borrador) | Primer pacto del proyecto |
| 2026-12-27 | Aprobada por Martín junto con el pacto | Firma de `cv-empleo-beca` |
