# Calculadora de Dosis de Medicamentos

Una aplicación web responsiva en React para calcular dosis de medicamentos basada en datos del paciente. Interfaz completamente en español, diseño mobile-first.

## Características

- ✅ Cálculo de dosis basado en peso del paciente (mg/kg, mg/kg/día)
- ✅ Soporte para múltiples presentaciones (tabletas, jarabes, gotas, etc.)
- ✅ Conversión automática de unidades (kg ↔ lb, mg → ml/tabletas/gotas)
- ✅ Advertencias de seguridad cuando se exceden límites
- ✅ Guardar medicamentos para futuros cálculos
- ✅ Almacenamiento local (funciona offline)
- ✅ Diseño responsivo (móvil, tablet, escritorio)
- ✅ Interfaz 100% en español

## Tecnologías Utilizadas

- **React 18** + **TypeScript** - UI y type safety
- **Vite** - Build tool rápido
- **Tailwind CSS** - Diseño responsivo
- **Zustand** - State management ligero
- **React Router** - Navegación
- **LocalForage** - Almacenamiento local
- **Zod** - Validación de datos

## Instalación y Uso

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Abrir http://localhost:5173 en tu navegador

# Compilar para producción
npm run build

# Previsualizar build de producción
npm run preview
```

## Cómo Usar la Aplicación

### 1. Calcular Dosis

1. **Paso 1: Datos del Paciente**
   - Ingrese el peso del paciente (kg o lb)
   - Opcionalmente, ingrese la edad

2. **Paso 2: Medicamento**
   - Ingrese el nombre del medicamento
   - Seleccione el tipo de presentación (tableta, jarabe, etc.)
   - Ingrese la concentración (ej: 500mg, 100mg/ml)
   - Ingrese la dosis prescrita por el médico (ej: 10mg/kg)
   - Ingrese la frecuencia (veces al día)

3. **Paso 3: Resultado**
   - Vea la dosis calculada en unidades fáciles de administrar
   - Revise las advertencias de seguridad (si aplica)
   - Opcionalmente, guarde el medicamento para uso futuro

### 2. Medicamentos Guardados

- Acceda a la pestaña "Medicamentos Guardados"
- Vea todos los medicamentos que ha guardado
- Use la búsqueda para encontrar medicamentos rápidamente
- Haga clic en "Usar en Calculadora" para reutilizar un medicamento guardado
- Elimine medicamentos que ya no necesite

## Ejemplos de Uso

### Ejemplo 1: Paracetamol para niño de 25kg

**Entrada:**
- Peso: 25 kg
- Medicamento: Paracetamol
- Presentación: Jarabe 100mg/ml
- Dosis: 10 mg/kg
- Frecuencia: 3 veces al día

**Resultado:**
- Administrar: **2.5 ml** cada 8 horas

### Ejemplo 2: Ibuprofeno tabletas

**Entrada:**
- Peso: 70 kg
- Medicamento: Ibuprofeno
- Presentación: Tableta 400mg
- Dosis: 10 mg/kg
- Frecuencia: 3 veces al día

**Resultado:**
- Administrar: **1.75 tabletas** cada 8 horas

## ⚠️ Advertencias Importantes

**Esta calculadora es una herramienta de apoyo. Siempre consulte con un profesional de la salud.**

- Esta aplicación NO sustituye el consejo médico profesional
- Siempre siga las indicaciones de su médico
- Verifique las dosis calculadas antes de administrar
- En caso de duda, consulte con su médico o farmacéutico

## Estructura del Proyecto

```
src/
├── components/        # Componentes React
│   ├── common/       # Componentes reutilizables
│   ├── calculator/   # Componentes del calculador
│   ├── medications/  # Componentes de medicamentos guardados
│   └── layout/       # Layout y navegación
├── hooks/            # Custom React hooks
├── pages/            # Páginas principales
├── store/            # Zustand stores
├── types/            # Definiciones TypeScript
└── utils/            # Utilidades
    ├── calculations.ts  # Lógica de cálculo de dosis
    ├── constants.ts     # Etiquetas en español
    ├── validators.ts    # Schemas de validación
    └── storage.ts       # LocalForage config
```

## Fórmulas de Cálculo

### mg/kg (Dosis por peso)
```
Dosis = Peso (kg) × Dosis por kg
```

### mg/kg/día (Dosis diaria total)
```
Dosis diaria = Peso (kg) × Dosis por kg por día
Dosis por toma = Dosis diaria / Frecuencia
```

### Conversión a unidades de administración

**Tabletas/Cápsulas:**
```
Cantidad = Dosis (mg) / Concentración por unidad
```

**Jarabes/Suspensiones:**
```
ml = (Dosis (mg) × ml por dosis) / mg por dosis
```

**Gotas:**
```
Gotas = ml × 20 (aprox. 20 gotas/ml)
```

---

**Hecho con ❤️ para ayudar en el cuidado de la salud**
# medi-dosis
