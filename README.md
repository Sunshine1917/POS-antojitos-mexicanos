# 🌮 Antojitos Mexicanos - Sistema POS

Sistema de Punto de Venta (POS) *full-stack* desarrollado a medida para optimizar la toma de pedidos, gestión de menús, órdenes abiertas y pagos en un negocio familiar de comida tradicional mexicana. Diseñado con enfoque en arquitectura limpia, operaciones monetarias exactas en centavos y experiencia táctil responsiva para dispositivos móviles y tabletas.

## ✨ Características principales

- **Arquitectura Full-Stack Desacoplada:** API REST modular en **FastAPI** (`/menu`, `/ordenes`, `/pago`) conectada a una interfaz web interactiva en **React + TypeScript + Vite**.
- **Base de Datos Relacional Blindada:** **SQLite** con activación estricta de llaves foráneas (`PRAGMA foreign_keys`), control de transacciones y `dict_factory` para serialización eficiente.
- **Modelo de Árbol Recursivo (Platillo Base + Modificadores):** Estructura recursiva tanto en backend como en el carrito del frontend (`ItemComanda`) para gestionar combinaciones complejas (ej. *Torta de chalupa* con guarniciones y extras) sin duplicar productos en el catálogo.
- **Integridad Financiera (Centavos y Snapshots):** Todos los cálculos internos se realizan en enteros (centavos) mediante funciones puras (`comandaCalculos.ts`), formateando a pesos únicamente en la capa visual y guardando precios históricos inmutables por ticket.
- **Comanda Activa en Tiempo Real:** Gestión de estado local mediante *custom hooks* (`useComanda`), filtrado instantáneo por categorías o búsqueda de platillos y barra flotante de resumen activo.
- **Acceso Multi-Dispositivo en Red Local:** Configuración CORS y variables de entorno (`ALLOWED_ORIGINS` y `VITE_API_URL`) listas para operar simultáneamente desde computadora, tablet o teléfono en la misma red Wi-Fi.
- **Pruebas Automatizadas:** Cobertura de lógica de negocio, integridad de esquema y flujos *End-to-End* (E2E) con **pytest** y **HTTPX**.

## 🛠️ Tecnologías utilizadas

### Backend
- **Python 3.12+**
- **FastAPI** & **Uvicorn** (API web asíncrona de alto rendimiento)
- **Pydantic** (Validación de datos, tipado y serialización)
- **SQLite3** (Base de datos relacional embebida)
- **python-dotenv** (Gestión segura de variables de entorno)
- **pytest** & **HTTPX / TestClient** (Pruebas unitarias y E2E)

### Frontend
- **React 18+** & **TypeScript** (Interfaz tipada basada en componentes)
- **Vite** (Entorno de desarrollo y empaquetado rápido)
- **Custom Hooks & Arquitectura Modular** (`api/`, `components/`, `hooks/`, `styles/`, `utils/`, `views/`)

## 📁 Estructura del proyecto

```text
POS-antojitos-mexicanos/
│
├── backend/
│   ├── routers/          # Endpoints de la API (/menu, /ordenes, /pago)
│   ├── schemas/          # Modelos de validación Pydantic
│   ├── servicios/        # Lógica de negocio y cálculo de árbol recursivo
│   ├── tests/            # Pruebas unitarias y E2E (pytest)
│   ├── config.py         # Configuración y rutas
│   ├── database.py       # Inicialización de esquema y constraints
│   ├── db.py             # Gestión de conexiones y dict_factory
│   ├── errores.py        # Excepciones de dominio personalizadas
│   ├── main.py           # Punto de entrada de FastAPI y CORS
│   └── pytest.ini        # Configuración de pruebas
│
├── frontend/
│   ├── src/
│   │   ├── api/          # Clientes HTTP y formateadores de moneda
│   │   ├── assets/       # Recursos gráficos y logotipos
│   │   ├── components/   # Tarjetas, barras de navegación y barra de orden activa
│   │   ├── constants/    # Constantes y configuraciones de UI
│   │   ├── hooks/        # Estado de comanda (useComanda) y peticiones
│   │   ├── styles/       # Estilos globales y paleta de colores
│   │   ├── utils/        # Cálculos monetarios en centavos (comandaCalculos)
│   │   ├── views/        # Vistas principales (VistaPlatillos, VistaOrdenes)
│   │   └── App.tsx       # Componente raíz y navegación
│   ├── .env              # URL base de la API (VITE_API_URL)
│   ├── package.json
│   └── vite.config.ts
│
├── .env                  # Variables de entorno del backend (DB_NAME, ALLOWED_ORIGINS)
├── .gitignore
├── README.md
└── requirements.txt
```
## Instrucciones de instalación y ejecución local
### Clonar el repositorio
git clone [https://github.com/Sunshine1917/POS-antojitos-mexicanos.git](https://github.com/Sunshine1917/POS-antojitos-mexicanos)
<br>
cd POS-antojitos-mexicanos

### Configura variables de entorno
Crea un archivo .env en la raíz del proyecto para el backend:
<br> <br>
DB_NAME=nombreBaseDeDatos.db <br>
ALLOWED_ORIGINS=http://localhost:5173,http://tu_ip:5173 <br>
**Opcional: agrega la IP local de tu computadora con el puerto :5173 para probar desde el celular**
<br> <br>
Y dentro de frontend/.env define la dirección del servidor FastAPI:
<br>
VITE_API_URL=http://127.0.0.1:8000

### Crear y activar el entorno virtual
python3 -m venv venv
source venv/bin/activate 
<br>*En Windows usa: venv\Scripts\activate*

### Instalar dependencias
pip install -r requirements.txt

### Ejecutar pruebas y levantar el servidor
cd backend <br>
pytest <br>
uvicorn main:app --reload --host 0.0.0.0 --port 8000

### Levantar el Frontend (React + Vite)
cd frontend <br>
npm install <br>
npm run dev -- --host

Una vez iniciado, abre http://localhost:5173 en tu navegador (o la IP de red local mostrada por Vite desde tu teléfono o tableta).La documentación interactiva estará disponible en http://127.0.0.1:8000/docs
