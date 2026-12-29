export type ToolCategory =
  | 'unit'
  | 'timezone'
  | 'base'
  | 'color'
  | 'dev'
  | 'regex'
  | 'math'
  | 'science'
  | 'finance'
  | 'ai'
  | 'media'
  | 'reference';

export type ToolRunnerKind =
  | 'unit_converter'
  | 'temp_converter'
  | 'timezone_converter'
  | 'base_converter'
  | 'color_converter'
  | 'text_transform'
  | 'regex_tester'
  | 'hash_crypto'
  | 'json_tool'
  | 'uuid_tool'
  | 'cron_tool'
  | 'curl_tool'
  | 'css_tool'
  | 'formula_calc'
  | 'element_lookup'
  | 'prompt_generator'
  | 'reference_lookup'
  | 'media_utility';

export interface ToolDefinition {
  id: string;
  name: string;
  category: ToolCategory;
  subCategory: string;
  description: string;
  kind: ToolRunnerKind;
  params: Record<string, any>;
}

export interface UnitSpec {
  code: string;
  name: string;
  toBase: number; // multiply to convert unit -> domain base unit
}

export interface UnitDomain {
  id: string;
  label: string;
  units: UnitSpec[];
}

export const TOOL_CATEGORIES: { id: ToolCategory | 'all' | 'favorites' | 'recent'; label: string; color: string }[] = [
  { id: 'all', label: 'All Tools', color: '#22d3ee' },
  { id: 'favorites', label: 'Favorites', color: '#f59e0b' },
  { id: 'recent', label: 'Recently Used', color: '#a855f7' },
  { id: 'unit', label: 'Unit Converters', color: '#06b6d4' },
  { id: 'base', label: 'Number Bases', color: '#8b5cf6' },
  { id: 'timezone', label: 'World Timezones', color: '#3b82f6' },
  { id: 'dev', label: 'Dev & Crypto', color: '#10b981' },
  { id: 'regex', label: 'Regex Testers', color: '#ec4899' },
  { id: 'color', label: 'Color & Design', color: '#f43f5e' },
  { id: 'science', label: 'Science & Elements', color: '#14b8a6' },
  { id: 'math', label: 'Math & CS Lab', color: '#6366f1' },
  { id: 'finance', label: 'Finance & Assets', color: '#84cc16' },
  { id: 'ai', label: 'AI & Vibe Coding', color: '#f97316' },
  { id: 'reference', label: 'Reference Tables', color: '#0ea5e9' },
  { id: 'media', label: 'Media & Audio', color: '#e11d48' },
];

export const UNIT_DOMAINS: UnitDomain[] = [
  {
    id: 'length',
    label: 'Length & Distance',
    units: [
      { code: 'mm', name: 'Millimeters', toBase: 0.001 },
      { code: 'cm', name: 'Centimeters', toBase: 0.01 },
      { code: 'm', name: 'Meters', toBase: 1 },
      { code: 'km', name: 'Kilometers', toBase: 1000 },
      { code: 'in', name: 'Inches', toBase: 0.0254 },
      { code: 'ft', name: 'Feet', toBase: 0.3048 },
      { code: 'yd', name: 'Yards', toBase: 0.9144 },
      { code: 'mi', name: 'Miles', toBase: 1609.344 },
      { code: 'nmi', name: 'Nautical Miles', toBase: 1852 },
      { code: 'um', name: 'Micrometers', toBase: 1e-6 },
      { code: 'nm', name: 'Nanometers', toBase: 1e-9 },
      { code: 'AU', name: 'Astronomical Units', toBase: 1.495978707e11 },
      { code: 'ly', name: 'Light Years', toBase: 9.4607304725808e15 },
      { code: 'pc', name: 'Parsecs', toBase: 3.085677581e16 },
      { code: 'pm', name: 'Picometers', toBase: 1e-12 },
      { code: 'Å', name: 'Angstroms', toBase: 1e-10 },
      { code: 'mil', name: 'Mils (thou)', toBase: 2.54e-5 },
      { code: 'fathom', name: 'Fathoms', toBase: 1.8288 },
      { code: 'furlong', name: 'Furlongs', toBase: 201.168 },
    ],
  },
  {
    id: 'mass',
    label: 'Mass & Weight',
    units: [
      { code: 'ug', name: 'Micrograms', toBase: 1e-9 },
      { code: 'mg', name: 'Milligrams', toBase: 1e-6 },
      { code: 'g', name: 'Grams', toBase: 0.001 },
      { code: 'kg', name: 'Kilograms', toBase: 1 },
      { code: 't', name: 'Metric Tons', toBase: 1000 },
      { code: 'oz', name: 'Ounces', toBase: 0.028349523125 },
      { code: 'lb', name: 'Pounds', toBase: 0.45359237 },
      { code: 'st', name: 'Stone', toBase: 6.35029318 },
      { code: 'tonUS', name: 'Short Tons (US)', toBase: 907.18474 },
      { code: 'tonUK', name: 'Long Tons (UK)', toBase: 1016.0469088 },
      { code: 'ct', name: 'Carats', toBase: 0.0002 },
    ],
  },
  {
    id: 'area',
    label: 'Area',
    units: [
      { code: 'mm²', name: 'Sq Millimeters', toBase: 1e-6 },
      { code: 'cm²', name: 'Sq Centimeters', toBase: 1e-4 },
      { code: 'm²', name: 'Sq Meters', toBase: 1 },
      { code: 'km²', name: 'Sq Kilometers', toBase: 1e6 },
      { code: 'ha', name: 'Hectares', toBase: 10000 },
      { code: 'ac', name: 'Acres', toBase: 4046.8564224 },
      { code: 'in²', name: 'Sq Inches', toBase: 0.00064516 },
      { code: 'ft²', name: 'Sq Feet', toBase: 0.09290304 },
      { code: 'yd²', name: 'Sq Yards', toBase: 0.83612736 },
      { code: 'mi²', name: 'Sq Miles', toBase: 2589988.110336 },
    ],
  },
  {
    id: 'volume',
    label: 'Volume',
    units: [
      { code: 'mL', name: 'Milliliters', toBase: 0.001 },
      { code: 'L', name: 'Liters', toBase: 1 },
      { code: 'm³', name: 'Cubic Meters', toBase: 1000 },
      { code: 'cm³', name: 'Cubic Centimeters', toBase: 0.001 },
      { code: 'tsp', name: 'Teaspoons (US)', toBase: 0.00492892 },
      { code: 'tbsp', name: 'Tablespoons (US)', toBase: 0.0147868 },
      { code: 'floz', name: 'Fluid Ounces (US)', toBase: 0.0295735 },
      { code: 'cup', name: 'Cups (US)', toBase: 0.236588 },
      { code: 'pt', name: 'Pints (US)', toBase: 0.473176 },
      { code: 'qt', name: 'Quarts (US)', toBase: 0.946353 },
      { code: 'gal', name: 'Gallons (US)', toBase: 3.785411784 },
      { code: 'galUK', name: 'Gallons (UK)', toBase: 4.54609 },
      { code: 'ft³', name: 'Cubic Feet', toBase: 28.316846592 },
      { code: 'in³', name: 'Cubic Inches', toBase: 0.016387064 },
    ],
  },
  {
    id: 'speed',
    label: 'Speed & Velocity',
    units: [
      { code: 'm/s', name: 'Meters / sec', toBase: 1 },
      { code: 'km/h', name: 'Kilometers / hr', toBase: 1 / 3.6 },
      { code: 'mph', name: 'Miles / hr', toBase: 0.44704 },
      { code: 'ft/s', name: 'Feet / sec', toBase: 0.3048 },
      { code: 'kn', name: 'Knots', toBase: 0.514444444 },
      { code: 'Mach', name: 'Mach (Sea Level)', toBase: 340.29 },
      { code: 'c', name: 'Speed of Light', toBase: 299792458 },
    ],
  },
  {
    id: 'data',
    label: 'Data Storage',
    units: [
      { code: 'b', name: 'Bits', toBase: 0.125 },
      { code: 'B', name: 'Bytes', toBase: 1 },
      { code: 'KB', name: 'Kilobytes (SI)', toBase: 1e3 },
      { code: 'MB', name: 'Megabytes (SI)', toBase: 1e6 },
      { code: 'GB', name: 'Gigabytes (SI)', toBase: 1e9 },
      { code: 'TB', name: 'Terabytes (SI)', toBase: 1e12 },
      { code: 'PB', name: 'Petabytes (SI)', toBase: 1e15 },
      { code: 'KiB', name: 'Kibibytes', toBase: 1024 },
      { code: 'MiB', name: 'Mebibytes', toBase: 1024 ** 2 },
      { code: 'GiB', name: 'Gibibytes', toBase: 1024 ** 3 },
      { code: 'TiB', name: 'Tebibytes', toBase: 1024 ** 4 },
      { code: 'PiB', name: 'Pebibytes', toBase: 1024 ** 5 },
    ],
  },
  {
    id: 'datarate',
    label: 'Data Transfer Rate',
    units: [
      { code: 'bps', name: 'Bits / sec', toBase: 0.125 },
      { code: 'Kbps', name: 'Kilobits / sec', toBase: 125 },
      { code: 'Mbps', name: 'Megabits / sec', toBase: 125000 },
      { code: 'Gbps', name: 'Gigabits / sec', toBase: 125e6 },
      { code: 'Tbps', name: 'Terabits / sec', toBase: 125e9 },
      { code: 'B/s', name: 'Bytes / sec', toBase: 1 },
      { code: 'KB/s', name: 'Kilobytes / sec', toBase: 1e3 },
      { code: 'MB/s', name: 'Megabytes / sec', toBase: 1e6 },
      { code: 'GB/s', name: 'Gigabytes / sec', toBase: 1e9 },
      { code: 'KiB/s', name: 'Kibibytes / sec', toBase: 1024 },
      { code: 'MiB/s', name: 'Mebibytes / sec', toBase: 1024 ** 2 },
      { code: 'GiB/s', name: 'Gibibytes / sec', toBase: 1024 ** 3 },
    ],
  },
  {
    id: 'time',
    label: 'Time & Duration',
    units: [
      { code: 'ns', name: 'Nanoseconds', toBase: 1e-9 },
      { code: 'us', name: 'Microseconds', toBase: 1e-6 },
      { code: 'ms', name: 'Milliseconds', toBase: 0.001 },
      { code: 's', name: 'Seconds', toBase: 1 },
      { code: 'min', name: 'Minutes', toBase: 60 },
      { code: 'h', name: 'Hours', toBase: 3600 },
      { code: 'd', name: 'Days', toBase: 86400 },
      { code: 'wk', name: 'Weeks', toBase: 604800 },
      { code: 'fn', name: 'Fortnights', toBase: 1209600 },
      { code: 'mo', name: 'Months (30d)', toBase: 2592000 },
      { code: 'yr', name: 'Years (365.25d)', toBase: 31557600 },
      { code: 'dec', name: 'Decades', toBase: 315576000 },
      { code: 'cent', name: 'Centuries', toBase: 3155760000 },
    ],
  },
  {
    id: 'frequency',
    label: 'Frequency & Clock',
    units: [
      { code: 'Hz', name: 'Hertz', toBase: 1 },
      { code: 'kHz', name: 'Kilohertz', toBase: 1e3 },
      { code: 'MHz', name: 'Megahertz', toBase: 1e6 },
      { code: 'GHz', name: 'Gigahertz', toBase: 1e9 },
      { code: 'THz', name: 'Terahertz', toBase: 1e12 },
      { code: 'RPM', name: 'Rev / min', toBase: 1 / 60 },
      { code: 'RPS', name: 'Rev / sec', toBase: 1 },
    ],
  },
  {
    id: 'energy',
    label: 'Energy & Work',
    units: [
      { code: 'J', name: 'Joules', toBase: 1 },
      { code: 'kJ', name: 'Kilojoules', toBase: 1e3 },
      { code: 'MJ', name: 'Megajoules', toBase: 1e6 },
      { code: 'cal', name: 'Calories', toBase: 4.184 },
      { code: 'kcal', name: 'Kilocalories', toBase: 4184 },
      { code: 'Wh', name: 'Watt-hours', toBase: 3600 },
      { code: 'kWh', name: 'Kilowatt-hours', toBase: 3.6e6 },
      { code: 'BTU', name: 'BTU', toBase: 1055.05585262 },
      { code: 'eV', name: 'Electron-volts', toBase: 1.602176634e-19 },
      { code: 'ftlb', name: 'Foot-pounds', toBase: 1.35581794833 },
    ],
  },
  {
    id: 'power',
    label: 'Power',
    units: [
      { code: 'mW', name: 'Milliwatts', toBase: 0.001 },
      { code: 'W', name: 'Watts', toBase: 1 },
      { code: 'kW', name: 'Kilowatts', toBase: 1e3 },
      { code: 'MW', name: 'Megawatts', toBase: 1e6 },
      { code: 'GW', name: 'Gigawatts', toBase: 1e9 },
      { code: 'hp', name: 'Horsepower (mech)', toBase: 745.699872 },
      { code: 'BTU/h', name: 'BTU / hour', toBase: 0.29307107 },
    ],
  },
  {
    id: 'pressure',
    label: 'Pressure',
    units: [
      { code: 'Pa', name: 'Pascals', toBase: 1 },
      { code: 'hPa', name: 'Hectopascals', toBase: 100 },
      { code: 'kPa', name: 'Kilopascals', toBase: 1e3 },
      { code: 'MPa', name: 'Megapascals', toBase: 1e6 },
      { code: 'bar', name: 'Bar', toBase: 1e5 },
      { code: 'mbar', name: 'Millibar', toBase: 100 },
      { code: 'atm', name: 'Atmospheres', toBase: 101325 },
      { code: 'psi', name: 'PSI', toBase: 6894.757293178 },
      { code: 'mmHg', name: 'Torr / mmHg', toBase: 133.322387415 },
    ],
  },
  {
    id: 'angle',
    label: 'Angle',
    units: [
      { code: 'deg', name: 'Degrees', toBase: 1 },
      { code: 'rad', name: 'Radians', toBase: 180 / Math.PI },
      { code: 'grad', name: 'Gradians', toBase: 0.9 },
      { code: 'turn', name: 'Turns', toBase: 360 },
      { code: 'arcmin', name: 'Arcminutes', toBase: 1 / 60 },
      { code: 'arcsec', name: 'Arcseconds', toBase: 1 / 3600 },
    ],
  },
  {
    id: 'force',
    label: 'Force',
    units: [
      { code: 'mN', name: 'Millinewtons', toBase: 0.001 },
      { code: 'N', name: 'Newtons', toBase: 1 },
      { code: 'kN', name: 'Kilonewtons', toBase: 1e3 },
      { code: 'dyn', name: 'Dynes', toBase: 1e-5 },
      { code: 'lbf', name: 'Pound-force', toBase: 4.448221615 },
      { code: 'kgf', name: 'Kilogram-force', toBase: 9.80665 },
    ],
  },
  {
    id: 'torque',
    label: 'Torque',
    units: [
      { code: 'Nm', name: 'Newton-meters', toBase: 1 },
      { code: 'kNm', name: 'Kilonewton-meters', toBase: 1e3 },
      { code: 'Ncm', name: 'Newton-cm', toBase: 0.01 },
      { code: 'ftlb', name: 'Foot-pounds', toBase: 1.355817948 },
      { code: 'inlb', name: 'Inch-pounds', toBase: 0.112984829 },
      { code: 'kgfm', name: 'kgf-meters', toBase: 9.80665 },
    ],
  },
  {
    id: 'current',
    label: 'Electric Current',
    units: [
      { code: 'uA', name: 'Microamperes', toBase: 1e-6 },
      { code: 'mA', name: 'Milliamperes', toBase: 1e-3 },
      { code: 'A', name: 'Amperes', toBase: 1 },
      { code: 'kA', name: 'Kiloamperes', toBase: 1e3 },
    ],
  },
  {
    id: 'voltage',
    label: 'Voltage',
    units: [
      { code: 'uV', name: 'Microvolts', toBase: 1e-6 },
      { code: 'mV', name: 'Millivolts', toBase: 1e-3 },
      { code: 'V', name: 'Volts', toBase: 1 },
      { code: 'kV', name: 'Kilovolts', toBase: 1e3 },
      { code: 'MV', name: 'Megavolts', toBase: 1e6 },
    ],
  },
  {
    id: 'resistance',
    label: 'Resistance',
    units: [
      { code: 'mΩ', name: 'Milliohms', toBase: 1e-3 },
      { code: 'Ω', name: 'Ohms', toBase: 1 },
      { code: 'kΩ', name: 'Kilohms', toBase: 1e3 },
      { code: 'MΩ', name: 'Megohms', toBase: 1e6 },
      { code: 'GΩ', name: 'Gigohms', toBase: 1e9 },
    ],
  },
  {
    id: 'capacitance',
    label: 'Capacitance',
    units: [
      { code: 'pF', name: 'Picofarads', toBase: 1e-12 },
      { code: 'nF', name: 'Nanofarads', toBase: 1e-9 },
      { code: 'uF', name: 'Microfarads', toBase: 1e-6 },
      { code: 'mF', name: 'Millifarads', toBase: 1e-3 },
      { code: 'F', name: 'Farads', toBase: 1 },
    ],
  },
  {
    id: 'inductance',
    label: 'Inductance',
    units: [
      { code: 'nH', name: 'Nanohenries', toBase: 1e-9 },
      { code: 'uH', name: 'Microhenries', toBase: 1e-6 },
      { code: 'mH', name: 'Millihenries', toBase: 1e-3 },
      { code: 'H', name: 'Henries', toBase: 1 },
    ],
  },
  {
    id: 'flow',
    label: 'Flow Rate',
    units: [
      { code: 'mL/s', name: 'mL / sec', toBase: 1e-6 },
      { code: 'L/s', name: 'Liters / sec', toBase: 0.001 },
      { code: 'L/min', name: 'Liters / min', toBase: 0.001 / 60 },
      { code: 'L/h', name: 'Liters / hour', toBase: 0.001 / 3600 },
      { code: 'm³/s', name: 'm³ / sec', toBase: 1 },
      { code: 'm³/h', name: 'm³ / hour', toBase: 1 / 3600 },
      { code: 'GPM', name: 'Gal (US) / min', toBase: 0.003785411784 / 60 },
      { code: 'CFM', name: 'ft³ / min', toBase: 0.028316846592 / 60 },
    ],
  },
  {
    id: 'density',
    label: 'Density',
    units: [
      { code: 'kg/m³', name: 'kg / m³', toBase: 1 },
      { code: 'g/cm³', name: 'g / cm³', toBase: 1000 },
      { code: 'g/L', name: 'g / L', toBase: 1 },
      { code: 'kg/L', name: 'kg / L', toBase: 1000 },
      { code: 'lb/ft³', name: 'lb / ft³', toBase: 16.0184634 },
      { code: 'lb/gal', name: 'lb / gal (US)', toBase: 119.826427 },
    ],
  },
  {
    id: 'cssunit',
    label: 'CSS & Typography',
    units: [
      { code: 'px', name: 'Pixels (96dpi)', toBase: 1 },
      { code: 'pt', name: 'Points', toBase: 96 / 72 },
      { code: 'pc', name: 'Picas', toBase: 16 },
      { code: 'rem', name: 'REM (16px)', toBase: 16 },
      { code: 'em', name: 'EM (16px)', toBase: 16 },
      { code: 'in', name: 'CSS Inches', toBase: 96 },
      { code: 'cm', name: 'CSS Centimeters', toBase: 96 / 2.54 },
      { code: 'mm', name: 'CSS Millimeters', toBase: 96 / 25.4 },
    ],
  },
  {
    id: 'radiation',
    label: 'Radiation Dose',
    units: [
      { code: 'nSv', name: 'Nanosieverts', toBase: 1e-9 },
      { code: 'uSv', name: 'Microsieverts', toBase: 1e-6 },
      { code: 'mSv', name: 'Millisieverts', toBase: 1e-3 },
      { code: 'Sv', name: 'Sieverts', toBase: 1 },
      { code: 'mrem', name: 'Millirem', toBase: 1e-5 },
      { code: 'rem', name: 'Rem', toBase: 0.01 },
    ],
  },
  {
    id: 'angular',
    label: 'Angular Velocity',
    units: [
      { code: 'rad/s', name: 'Radians / sec', toBase: 1 },
      { code: 'deg/s', name: 'Degrees / sec', toBase: Math.PI / 180 },
      { code: 'rpm', name: 'RPM', toBase: (2 * Math.PI) / 60 },
      { code: 'rps', name: 'RPS', toBase: 2 * Math.PI },
    ],
  },
  {
    id: 'magnetic',
    label: 'Magnetic Flux Density',
    units: [
      { code: 'nT', name: 'Nanotesla', toBase: 1e-9 },
      { code: 'uT', name: 'Microtesla', toBase: 1e-6 },
      { code: 'mT', name: 'Millitesla', toBase: 1e-3 },
      { code: 'T', name: 'Tesla', toBase: 1 },
      { code: 'G', name: 'Gauss', toBase: 1e-4 },
      { code: 'mG', name: 'Milligauss', toBase: 1e-7 },
      { code: 'kG', name: 'Kilogauss', toBase: 0.1 },
    ],
  },
  {
    id: 'illuminance',
    label: 'Illuminance & Light',
    units: [
      { code: 'lx', name: 'Lux (lm/m²)', toBase: 1 },
      { code: 'klx', name: 'Kilolux', toBase: 1000 },
      { code: 'fc', name: 'Foot-candles', toBase: 10.7639104 },
      { code: 'phot', name: 'Phot (lm/cm²)', toBase: 10000 },
      { code: 'nox', name: 'Nox', toBase: 0.001 },
    ],
  },
  {
    id: 'charge',
    label: 'Electric Charge',
    units: [
      { code: 'nC', name: 'Nanocoulombs', toBase: 1e-9 },
      { code: 'uC', name: 'Microcoulombs', toBase: 1e-6 },
      { code: 'mC', name: 'Millicoulombs', toBase: 1e-3 },
      { code: 'C', name: 'Coulombs', toBase: 1 },
      { code: 'mAh', name: 'Milliamp-hours', toBase: 3.6 },
      { code: 'Ah', name: 'Amp-hours', toBase: 3600 },
    ],
  },
  {
    id: 'specificheat',
    label: 'Specific Heat Capacity',
    units: [
      { code: 'J/kgK', name: 'J / (kg·K)', toBase: 1 },
      { code: 'kJ/kgK', name: 'kJ / (kg·K)', toBase: 1000 },
      { code: 'cal/gC', name: 'cal / (g·°C)', toBase: 4184 },
      { code: 'BTU/lbF', name: 'BTU / (lb·°F)', toBase: 4186.8 },
    ],
  },
];

export const TIMEZONES = [
  { id: 'UTC', label: 'UTC', offset: 0 },
  { id: 'Asia/Phnom_Penh', label: 'Phnom Penh (ICT)', offset: 7 },
  { id: 'Asia/Bangkok', label: 'Bangkok (ICT)', offset: 7 },
  { id: 'Asia/Ho_Chi_Minh', label: 'Ho Chi Minh', offset: 7 },
  { id: 'Asia/Jakarta', label: 'Jakarta (WIB)', offset: 7 },
  { id: 'Asia/Singapore', label: 'Singapore (SGT)', offset: 8 },
  { id: 'Asia/Kuala_Lumpur', label: 'Kuala Lumpur', offset: 8 },
  { id: 'Asia/Hong_Kong', label: 'Hong Kong (HKT)', offset: 8 },
  { id: 'Asia/Shanghai', label: 'Beijing / Shanghai', offset: 8 },
  { id: 'Asia/Taipei', label: 'Taipei', offset: 8 },
  { id: 'Asia/Manila', label: 'Manila', offset: 8 },
  { id: 'Asia/Tokyo', label: 'Tokyo (JST)', offset: 9 },
  { id: 'Asia/Seoul', label: 'Seoul (KST)', offset: 9 },
  { id: 'Australia/Sydney', label: 'Sydney (AEST)', offset: 10 },
  { id: 'Pacific/Auckland', label: 'Auckland (NZST)', offset: 12 },
  { id: 'Asia/Kolkata', label: 'Mumbai / Delhi (IST)', offset: 5.5 },
  { id: 'Asia/Dubai', label: 'Dubai (GST)', offset: 4 },
  { id: 'Asia/Riyadh', label: 'Riyadh (AST)', offset: 3 },
  { id: 'Europe/Moscow', label: 'Moscow (MSK)', offset: 3 },
  { id: 'Europe/Istanbul', label: 'Istanbul (TRT)', offset: 3 },
  { id: 'Africa/Cairo', label: 'Cairo (EET)', offset: 2 },
  { id: 'Africa/Johannesburg', label: 'Johannesburg', offset: 2 },
  { id: 'Europe/Paris', label: 'Paris (CET)', offset: 1 },
  { id: 'Europe/Berlin', label: 'Berlin (CET)', offset: 1 },
  { id: 'Europe/Zurich', label: 'Zurich (CET)', offset: 1 },
  { id: 'Europe/London', label: 'London (GMT)', offset: 0 },
  { id: 'America/Sao_Paulo', label: 'São Paulo (BRT)', offset: -3 },
  { id: 'America/New_York', label: 'New York (EST)', offset: -5 },
  { id: 'America/Toronto', label: 'Toronto (EST)', offset: -5 },
  { id: 'America/Chicago', label: 'Chicago (CST)', offset: -6 },
  { id: 'America/Denver', label: 'Denver (MST)', offset: -7 },
  { id: 'America/Phoenix', label: 'Phoenix (MST)', offset: -7 },
  { id: 'America/Los_Angeles', label: 'Los Angeles (PST)', offset: -8 },
  { id: 'America/Mexico_City', label: 'Mexico City (CST)', offset: -6 },
  { id: 'America/Buenos_Aires', label: 'Buenos Aires (ART)', offset: -3 },
  { id: 'Africa/Lagos', label: 'Lagos (WAT)', offset: 1 },
  { id: 'Africa/Nairobi', label: 'Nairobi (EAT)', offset: 3 },
  { id: 'Asia/Yangon', label: 'Yangon (MMT)', offset: 6.5 },
  { id: 'Asia/Kathmandu', label: 'Kathmandu (NPT)', offset: 5.75 },
  { id: 'Asia/Tehran', label: 'Tehran (IRST)', offset: 3.5 },
  { id: 'Pacific/Honolulu', label: 'Honolulu (HST)', offset: -10 },
];

export const TEMP_UNITS = [
  { code: 'C', name: 'Celsius (°C)' },
  { code: 'F', name: 'Fahrenheit (°F)' },
  { code: 'K', name: 'Kelvin (K)' },
  { code: 'R', name: 'Rankine (°R)' },
  { code: 'Re', name: 'Réaumur (°Ré)' },
];

export const BASE_NAMES: Record<number, string> = {
  2: 'Binary',
  3: 'Ternary',
  4: 'Quaternary',
  5: 'Quinary',
  6: 'Senary',
  7: 'Septenary',
  8: 'Octal',
  9: 'Nonary',
  10: 'Decimal',
  11: 'Undecimal',
  12: 'Duodecimal',
  16: 'Hexadecimal',
  20: 'Vigesimal',
  24: 'Base-24',
  32: 'Base-32',
  36: 'Base-36',
};

export interface ElementData {
  z: number;
  symbol: string;
  name: string;
  mass: number;
  group: string;
}

// All 118 chemical elements (compact format: symbol|name|mass|group)
const ELEMENTS_RAW = `H|Hydrogen|1.008|Nonmetal
He|Helium|4.0026|Noble Gas
Li|Lithium|6.94|Alkali Metal
Be|Beryllium|9.0122|Alkaline Earth
B|Boron|10.81|Metalloid
C|Carbon|12.011|Nonmetal
N|Nitrogen|14.007|Nonmetal
O|Oxygen|15.999|Nonmetal
F|Fluorine|18.998|Halogen
Ne|Neon|20.180|Noble Gas
Na|Sodium|22.990|Alkali Metal
Mg|Magnesium|24.305|Alkaline Earth
Al|Aluminum|26.982|Post-Transition
Si|Silicon|28.085|Metalloid
P|Phosphorus|30.974|Nonmetal
S|Sulfur|32.06|Nonmetal
Cl|Chlorine|35.45|Halogen
Ar|Argon|39.948|Noble Gas
K|Potassium|39.098|Alkali Metal
Ca|Calcium|40.078|Alkaline Earth
Sc|Scandium|44.956|Transition Metal
Ti|Titanium|47.867|Transition Metal
V|Vanadium|50.942|Transition Metal
Cr|Chromium|51.996|Transition Metal
Mn|Manganese|54.938|Transition Metal
Fe|Iron|55.845|Transition Metal
Co|Cobalt|58.933|Transition Metal
Ni|Nickel|58.693|Transition Metal
Cu|Copper|63.546|Transition Metal
Zn|Zinc|65.38|Transition Metal
Ga|Gallium|69.723|Post-Transition
Ge|Germanium|72.630|Metalloid
As|Arsenic|74.922|Metalloid
Se|Selenium|78.971|Nonmetal
Br|Bromine|79.904|Halogen
Kr|Krypton|83.798|Noble Gas
Rb|Rubidium|85.468|Alkali Metal
Sr|Strontium|87.62|Alkaline Earth
Y|Yttrium|88.906|Transition Metal
Zr|Zirconium|91.224|Transition Metal
Nb|Niobium|92.906|Transition Metal
Mo|Molybdenum|95.95|Transition Metal
Tc|Technetium|98|Transition Metal
Ru|Ruthenium|101.07|Transition Metal
Rh|Rhodium|102.91|Transition Metal
Pd|Palladium|106.42|Transition Metal
Ag|Silver|107.87|Transition Metal
Cd|Cadmium|112.41|Transition Metal
In|Indium|114.82|Post-Transition
Sn|Tin|118.71|Post-Transition
Sb|Antimony|121.76|Metalloid
Te|Tellurium|127.60|Metalloid
I|Iodine|126.90|Halogen
Xe|Xenon|131.29|Noble Gas
Cs|Cesium|132.91|Alkali Metal
Ba|Barium|137.33|Alkaline Earth
La|Lanthanum|138.91|Lanthanide
Ce|Cerium|140.12|Lanthanide
Pr|Praseodymium|140.91|Lanthanide
Nd|Neodymium|144.24|Lanthanide
Pm|Promethium|145|Lanthanide
Sm|Samarium|150.36|Lanthanide
Eu|Europium|151.96|Lanthanide
Gd|Gadolinium|157.25|Lanthanide
Tb|Terbium|158.93|Lanthanide
Dy|Dysprosium|162.50|Lanthanide
Ho|Holmium|164.93|Lanthanide
Er|Erbium|167.26|Lanthanide
Tm|Thulium|168.93|Lanthanide
Yb|Ytterbium|173.05|Lanthanide
Lu|Lutetium|174.97|Lanthanide
Hf|Hafnium|178.49|Transition Metal
Ta|Tantalum|180.95|Transition Metal
W|Tungsten|183.84|Transition Metal
Re|Rhenium|186.21|Transition Metal
Os|Osmium|190.23|Transition Metal
Ir|Iridium|192.22|Transition Metal
Pt|Platinum|195.08|Transition Metal
Au|Gold|196.97|Transition Metal
Hg|Mercury|200.59|Transition Metal
Tl|Thallium|204.38|Post-Transition
Pb|Lead|207.2|Post-Transition
Bi|Bismuth|208.98|Post-Transition
Po|Polonium|209|Post-Transition
At|Astatine|210|Halogen
Rn|Radon|222|Noble Gas
Fr|Francium|223|Alkali Metal
Ra|Radium|226|Alkaline Earth
Ac|Actinium|227|Actinide
Th|Thorium|232.04|Actinide
Pa|Protactinium|231.04|Actinide
U|Uranium|238.03|Actinide
Np|Neptunium|237|Actinide
Pu|Plutonium|244|Actinide
Am|Americium|243|Actinide
Cm|Curium|247|Actinide
Bk|Berkelium|247|Actinide
Cf|Californium|251|Actinide
Es|Einsteinium|252|Actinide
Fm|Fermium|257|Actinide
Md|Mendelevium|258|Actinide
No|Nobelium|259|Actinide
Lr|Lawrencium|266|Actinide
Rf|Rutherfordium|267|Transition Metal
Db|Dubnium|268|Transition Metal
Sg|Seaborgium|269|Transition Metal
Bh|Bohrium|270|Transition Metal
Hs|Hassium|277|Transition Metal
Mt|Meitnerium|278|Transition Metal
Ds|Darmstadtium|281|Transition Metal
Rg|Roentgenium|282|Transition Metal
Cn|Copernicium|285|Transition Metal
Nh|Nihonium|286|Post-Transition
Fl|Flerovium|289|Post-Transition
Mc|Moscovium|290|Post-Transition
Lv|Livermorium|293|Post-Transition
Ts|Tennessine|294|Halogen
Og|Oganesson|294|Noble Gas`;

export const ELEMENTS: ElementData[] = ELEMENTS_RAW.split('\n').map((line, i) => {
  const [symbol, name, mass, group] = line.split('|');
  return { z: i + 1, symbol, name, mass: Number(mass), group };
});

export interface FormulaField {
  key: string;
  label: string;
  defaultValue: number;
  unit?: string;
  step?: number;
}

export interface FormulaSpec {
  id: string;
  name: string;
  category: 'math' | 'science' | 'finance';
  subCategory: string;
  description: string;
  formulaText: string;
  fields: FormulaField[];
  compute: (v: Record<string, number>) => { label: string; value: string; note?: string }[];
}

export const FORMULA_SPECS: FormulaSpec[] = [
  // --- SCIENCE & PHYSICS ---
  {
    id: 'ohms-law',
    name: "Ohm's Law & Power Calculator",
    category: 'science',
    subCategory: 'Electronics',
    description: 'Compute voltage, power, and conductance from current and resistance.',
    formulaText: 'V = I × R, P = V × I',
    fields: [
      { key: 'I', label: 'Current', defaultValue: 2, unit: 'A' },
      { key: 'R', label: 'Resistance', defaultValue: 100, unit: 'Ω' },
    ],
    compute: ({ I, R }) => {
      const V = I * R;
      const P = V * I;
      return [
        { label: 'Voltage (V)', value: `${V.toFixed(4)} V` },
        { label: 'Power (P)', value: `${P.toFixed(4)} W` },
        { label: 'Conductance (G)', value: `${(R ? 1 / R : 0).toExponential(3)} S` },
      ];
    },
  },
  {
    id: 'photon-energy',
    name: 'Photon Energy & Wavelength',
    category: 'science',
    subCategory: 'Quantum Optics',
    description: 'Calculate photon frequency and energy from wavelength in nanometers.',
    formulaText: 'E = h × c / λ',
    fields: [{ key: 'lambda', label: 'Wavelength', defaultValue: 550, unit: 'nm' }],
    compute: ({ lambda }) => {
      const m = lambda * 1e-9;
      const c = 299792458;
      const h = 6.62607015e-34;
      const f = m > 0 ? c / m : 0;
      const E = h * f;
      return [
        { label: 'Frequency', value: `${(f / 1e12).toFixed(3)} THz` },
        { label: 'Energy (J)', value: `${E.toExponential(4)} J` },
        { label: 'Energy (eV)', value: `${(E / 1.602176634e-19).toFixed(4)} eV` },
      ];
    },
  },
  {
    id: 'kinetic-energy',
    name: 'Kinetic Energy & Momentum',
    category: 'science',
    subCategory: 'Mechanics',
    description: 'Compute classical kinetic energy and linear momentum.',
    formulaText: 'KE = ½mv², p = mv',
    fields: [
      { key: 'm', label: 'Mass', defaultValue: 10, unit: 'kg' },
      { key: 'v', label: 'Velocity', defaultValue: 25, unit: 'm/s' },
    ],
    compute: ({ m, v }) => [
      { label: 'Kinetic Energy', value: `${(0.5 * m * v * v).toLocaleString(undefined, { maximumFractionDigits: 3 })} J` },
      { label: 'Momentum', value: `${(m * v).toLocaleString(undefined, { maximumFractionDigits: 3 })} kg·m/s` },
    ],
  },
  {
    id: 'ideal-gas',
    name: 'Ideal Gas Law (PV = nRT)',
    category: 'science',
    subCategory: 'Thermodynamics',
    description: 'Solve for gas pressure given moles, temperature, and volume.',
    formulaText: 'P = nRT / V (R = 8.31446 J/mol·K)',
    fields: [
      { key: 'n', label: 'Moles', defaultValue: 1, unit: 'mol' },
      { key: 'T', label: 'Temperature', defaultValue: 300, unit: 'K' },
      { key: 'V', label: 'Volume', defaultValue: 24.9, unit: 'L' },
    ],
    compute: ({ n, T, V }) => {
      const m3 = V * 0.001;
      const P = m3 > 0 ? (n * 8.314462618 * T) / m3 : 0;
      return [
        { label: 'Pressure (Pa)', value: `${P.toFixed(2)} Pa` },
        { label: 'Pressure (kPa)', value: `${(P / 1000).toFixed(3)} kPa` },
        { label: 'Pressure (atm)', value: `${(P / 101325).toFixed(4)} atm` },
      ];
    },
  },
  {
    id: 'dilution',
    name: 'Chemistry Dilution (C₁V₁ = C₂V₂)',
    category: 'science',
    subCategory: 'Chemistry',
    description: 'Find required stock solution volume for a target concentration.',
    formulaText: 'V₁ = (C₂ × V₂) / C₁',
    fields: [
      { key: 'c1', label: 'Stock Conc (C₁)', defaultValue: 10, unit: 'M' },
      { key: 'c2', label: 'Target Conc (C₂)', defaultValue: 2, unit: 'M' },
      { key: 'v2', label: 'Target Volume (V₂)', defaultValue: 500, unit: 'mL' },
    ],
    compute: ({ c1, c2, v2 }) => {
      const v1 = c1 > 0 ? (c2 * v2) / c1 : 0;
      return [
        { label: 'Stock Volume (V₁)', value: `${v1.toFixed(2)} mL` },
        { label: 'Solvent to Add', value: `${Math.max(0, v2 - v1).toFixed(2)} mL` },
      ];
    },
  },
  {
    id: 'half-life',
    name: 'Radioactive Half-Life Decay',
    category: 'science',
    subCategory: 'Nuclear Physics',
    description: 'Calculate remaining quantity after elapsed time.',
    formulaText: 'N(t) = N₀ × (½)^(t / t½)',
    fields: [
      { key: 'n0', label: 'Initial Amount (N₀)', defaultValue: 100, unit: 'g' },
      { key: 't', label: 'Elapsed Time', defaultValue: 30, unit: 'yr' },
      { key: 'h', label: 'Half-Life (t½)', defaultValue: 10, unit: 'yr' },
    ],
    compute: ({ n0, t, h }) => {
      const rem = h > 0 ? n0 * Math.pow(0.5, t / h) : 0;
      return [
        { label: 'Remaining Amount', value: `${rem.toFixed(4)} g` },
        { label: 'Decayed Amount', value: `${(n0 - rem).toFixed(4)} g` },
        { label: 'Half-Lives Elapsed', value: `${(h > 0 ? t / h : 0).toFixed(3)}` },
      ];
    },
  },
  {
    id: 'rc-constant',
    name: 'RC Circuit Time Constant & Cutoff',
    category: 'science',
    subCategory: 'Electronics',
    description: 'Compute τ = R×C and low-pass / high-pass cutoff frequency.',
    formulaText: 'τ = RC, f_c = 1 / (2πRC)',
    fields: [
      { key: 'R', label: 'Resistance', defaultValue: 10000, unit: 'Ω' },
      { key: 'C', label: 'Capacitance', defaultValue: 10, unit: 'µF' },
    ],
    compute: ({ R, C }) => {
      const cF = C * 1e-6;
      const tau = R * cF;
      const fc = tau > 0 ? 1 / (2 * Math.PI * tau) : 0;
      return [
        { label: 'Time Constant (τ)', value: `${(tau * 1000).toFixed(3)} ms` },
        { label: '5τ Full Charge', value: `${(tau * 5000).toFixed(3)} ms` },
        { label: 'Cutoff Freq (f_c)', value: `${fc.toFixed(3)} Hz` },
      ];
    },
  },
  {
    id: 'lorentz',
    name: 'Relativity: Lorentz Factor & Time Dilation',
    category: 'science',
    subCategory: 'Astrophysics',
    description: 'Compute relativistic gamma factor γ for fraction of light speed.',
    formulaText: 'γ = 1 / √(1 − v²/c²)',
    fields: [
      { key: 'beta', label: 'Velocity (v/c)', defaultValue: 0.8, unit: 'c' },
      { key: 't0', label: 'Proper Time', defaultValue: 1, unit: 'yr' },
    ],
    compute: ({ beta, t0 }) => {
      const b = Math.min(0.9999999, Math.max(0, beta));
      const gamma = 1 / Math.sqrt(1 - b * b);
      return [
        { label: 'Lorentz Factor (γ)', value: `${gamma.toFixed(5)}` },
        { label: 'Dilated Time', value: `${(t0 * gamma).toFixed(4)} yr` },
        { label: 'Length Contraction', value: `${((1 / gamma) * 100).toFixed(2)}%` },
      ];
    },
  },
  {
    id: 'escape-velocity',
    name: 'Escape & Orbital Velocity',
    category: 'science',
    subCategory: 'Astrophysics',
    description: 'Escape and circular orbit speed for a planet mass & radius.',
    formulaText: 'v_esc = √(2GM / R)',
    fields: [
      { key: 'mass', label: 'Mass (×10²⁴ kg)', defaultValue: 5.972, unit: '×10²⁴ kg' },
      { key: 'radius', label: 'Radius', defaultValue: 6371, unit: 'km' },
    ],
    compute: ({ mass, radius }) => {
      const G = 6.6743e-11;
      const M = mass * 1e24;
      const R = radius * 1e3;
      const vEsc = R > 0 ? Math.sqrt((2 * G * M) / R) : 0;
      const vOrb = vEsc / Math.sqrt(2);
      return [
        { label: 'Escape Velocity', value: `${(vEsc / 1000).toFixed(3)} km/s` },
        { label: 'Orbital Velocity', value: `${(vOrb / 1000).toFixed(3)} km/s` },
      ];
    },
  },
  {
    id: 'projectile',
    name: 'Projectile Motion Range & Height',
    category: 'science',
    subCategory: 'Mechanics',
    description: 'Flight time, max height, and range on flat ground.',
    formulaText: 'R = v²sin(2θ)/g',
    fields: [
      { key: 'v', label: 'Launch Speed', defaultValue: 30, unit: 'm/s' },
      { key: 'angle', label: 'Angle', defaultValue: 45, unit: 'deg' },
      { key: 'g', label: 'Gravity', defaultValue: 9.81, unit: 'm/s²' },
    ],
    compute: ({ v, angle, g }) => {
      const rad = (angle * Math.PI) / 180;
      const t = g > 0 ? (2 * v * Math.sin(rad)) / g : 0;
      const h = g > 0 ? (v * v * Math.sin(rad) ** 2) / (2 * g) : 0;
      const r = g > 0 ? (v * v * Math.sin(2 * rad)) / g : 0;
      return [
        { label: 'Range', value: `${r.toFixed(2)} m` },
        { label: 'Max Height', value: `${h.toFixed(2)} m` },
        { label: 'Flight Time', value: `${t.toFixed(2)} s` },
      ];
    },
  },
  {
    id: 'heat-transfer',
    name: 'Specific Heat Transfer (Q = mcΔT)',
    category: 'science',
    subCategory: 'Thermodynamics',
    description: 'Calculate thermal energy needed to heat a substance.',
    formulaText: 'Q = m × c × ΔT',
    fields: [
      { key: 'm', label: 'Mass', defaultValue: 2, unit: 'kg' },
      { key: 'c', label: 'Specific Heat', defaultValue: 4184, unit: 'J/kg·K' },
      { key: 'dt', label: 'Temp Change (ΔT)', defaultValue: 50, unit: '°C' },
    ],
    compute: ({ m, c, dt }) => {
      const Q = m * c * dt;
      return [
        { label: 'Heat Energy (J)', value: `${Q.toLocaleString()} J` },
        { label: 'Heat Energy (kJ)', value: `${(Q / 1000).toFixed(3)} kJ` },
        { label: 'Heat Energy (kWh)', value: `${(Q / 3.6e6).toFixed(5)} kWh` },
      ];
    },
  },
  {
    id: 'ph-calc',
    name: 'pH / pOH & Hydrogen Ion Calculator',
    category: 'science',
    subCategory: 'Chemistry',
    description: 'Convert H⁺ molarity to pH, pOH, and OH⁻ concentration.',
    formulaText: 'pH = -log₁₀[H⁺], pOH = 14 - pH',
    fields: [{ key: 'exp', label: 'H⁺ Exponent (10⁻ˣ)', defaultValue: 7, step: 0.1 }],
    compute: ({ exp }) => {
      const pH = exp;
      const pOH = 14 - pH;
      const nature = pH < 7 ? 'Acidic' : pH > 7 ? 'Basic / Alkaline' : 'Neutral';
      return [
        { label: 'pH', value: pH.toFixed(2) },
        { label: 'pOH', value: pOH.toFixed(2) },
        { label: 'Classification', value: nature },
      ];
    },
  },

  // --- MATH & CS LAB ---
  {
    id: 'quadratic',
    name: 'Quadratic Equation Solver',
    category: 'math',
    subCategory: 'Algebra',
    description: 'Solve ax² + bx + c = 0 for real or complex roots.',
    formulaText: 'x = (-b ± √(b² − 4ac)) / 2a',
    fields: [
      { key: 'a', label: 'a', defaultValue: 1 },
      { key: 'b', label: 'b', defaultValue: -5 },
      { key: 'c', label: 'c', defaultValue: 6 },
    ],
    compute: ({ a, b, c }) => {
      if (!a) return [{ label: 'Error', value: 'a must be non-zero' }];
      const d = b * b - 4 * a * c;
      if (d >= 0) {
        const x1 = (-b + Math.sqrt(d)) / (2 * a);
        const x2 = (-b - Math.sqrt(d)) / (2 * a);
        return [
          { label: 'Discriminant (Δ)', value: d.toFixed(4) },
          { label: 'Root x₁', value: x1.toFixed(6) },
          { label: 'Root x₂', value: x2.toFixed(6) },
        ];
      }
      const real = (-b / (2 * a)).toFixed(4);
      const imag = (Math.sqrt(-d) / (2 * a)).toFixed(4);
      return [
        { label: 'Discriminant (Δ)', value: `${d.toFixed(4)} (complex)` },
        { label: 'Roots', value: `${real} ± ${imag}i` },
      ];
    },
  },
  {
    id: 'amdahl',
    name: "Amdahl's Law (Parallel Speedup)",
    category: 'math',
    subCategory: 'Computer Architecture',
    description: 'Theoretical max speedup with N CPU cores.',
    formulaText: 'S = 1 / ((1 − P) + P / N)',
    fields: [
      { key: 'P', label: 'Parallel Portion', defaultValue: 0.9, unit: '0–1', step: 0.05 },
      { key: 'N', label: 'Cores / Processors', defaultValue: 16, unit: 'cores' },
    ],
    compute: ({ P, N }) => {
      const p = Math.min(1, Math.max(0, P));
      const n = Math.max(1, N);
      const s = 1 / ((1 - p) + p / n);
      const maxS = p < 1 ? 1 / (1 - p) : Infinity;
      return [
        { label: 'Speedup (S)', value: `${s.toFixed(3)}×` },
        { label: 'Efficiency', value: `${((s / n) * 100).toFixed(2)}%` },
        { label: 'Infinite-Core Limit', value: Number.isFinite(maxS) ? `${maxS.toFixed(2)}×` : '∞' },
      ];
    },
  },
  {
    id: 'shannon-entropy',
    name: 'Binary Entropy & Channel Capacity',
    category: 'math',
    subCategory: 'Information Theory',
    description: 'Compute Shannon-Hartley max bitrate over bandwidth & SNR.',
    formulaText: 'C = B × log₂(1 + SNR)',
    fields: [
      { key: 'B', label: 'Bandwidth', defaultValue: 20, unit: 'MHz' },
      { key: 'snrDb', label: 'SNR', defaultValue: 25, unit: 'dB' },
    ],
    compute: ({ B, snrDb }) => {
      const snr = Math.pow(10, snrDb / 10);
      const C = B * Math.log2(1 + snr);
      return [
        { label: 'Linear SNR', value: snr.toFixed(2) },
        { label: 'Max Capacity', value: `${C.toFixed(2)} Mbps` },
        { label: 'Spectral Efficiency', value: `${Math.log2(1 + snr).toFixed(3)} bits/s/Hz` },
      ];
    },
  },
  {
    id: 'gcd-lcm',
    name: 'GCD, LCM & Modular Arithmetic',
    category: 'math',
    subCategory: 'Number Theory',
    description: 'Greatest common divisor, least common multiple, and coprime check.',
    formulaText: 'lcm(a,b) = |a·b| / gcd(a,b)',
    fields: [
      { key: 'a', label: 'Integer a', defaultValue: 84 },
      { key: 'b', label: 'Integer b', defaultValue: 120 },
    ],
    compute: ({ a, b }) => {
      const gcd = (x: number, y: number): number => (!y ? Math.abs(x) : gcd(y, x % y));
      const g = gcd(Math.round(a), Math.round(b));
      const l = g ? Math.abs(Math.round(a) * Math.round(b)) / g : 0;
      return [
        { label: 'GCD', value: `${g}` },
        { label: 'LCM', value: `${l}` },
        { label: 'Coprime?', value: g === 1 ? 'Yes (relatively prime)' : 'No' },
      ];
    },
  },
  {
    id: 'combinatorics',
    name: 'Permutations & Combinations (nPr / nCr)',
    category: 'math',
    subCategory: 'Discrete Math',
    description: 'Count ordered permutations and unordered combinations.',
    formulaText: 'nCr = n! / (r!(n−r)!)',
    fields: [
      { key: 'n', label: 'Total items (n)', defaultValue: 10 },
      { key: 'r', label: 'Choose (r)', defaultValue: 3 },
    ],
    compute: ({ n, r }) => {
      const ni = Math.max(0, Math.min(20, Math.round(n)));
      const ri = Math.max(0, Math.min(ni, Math.round(r)));
      const fact = (k: number) => {
        let res = 1;
        for (let i = 2; i <= k; i++) res *= i;
        return res;
      };
      const npr = fact(ni) / fact(ni - ri);
      const ncr = npr / fact(ri);
      return [
        { label: 'Permutations (nPr)', value: npr.toLocaleString() },
        { label: 'Combinations (nCr)', value: ncr.toLocaleString() },
        { label: 'n!', value: fact(ni).toLocaleString() },
      ];
    },
  },
  {
    id: 'ipv4-subnet',
    name: 'IPv4 CIDR Subnet Capacity Calculator',
    category: 'math',
    subCategory: 'Computer Networks',
    description: 'Calculate total addresses, usable hosts, and wildcard count.',
    formulaText: 'Hosts = 2^(32 − prefix) − 2',
    fields: [{ key: 'cidr', label: 'CIDR Prefix', defaultValue: 24, unit: '/n' }],
    compute: ({ cidr }) => {
      const p = Math.min(32, Math.max(0, Math.round(cidr)));
      const total = Math.pow(2, 32 - p);
      const usable = p >= 31 ? total : Math.max(0, total - 2);
      const maskInt = p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0;
      const mask = [24, 16, 8, 0].map((s) => (maskInt >>> s) & 255).join('.');
      return [
        { label: 'Subnet Mask', value: mask },
        { label: 'Total IPs', value: total.toLocaleString() },
        { label: 'Usable Hosts', value: usable.toLocaleString() },
      ];
    },
  },
  {
    id: 'llm-cost',
    name: 'LLM Token & API Cost Estimator',
    category: 'math',
    subCategory: 'AI Engineering',
    description: 'Estimate monthly API spend from prompt/completion tokens.',
    formulaText: 'Cost = (Tin × Pin + Tout × Pout) / 1M',
    fields: [
      { key: 'calls', label: 'Requests / Day', defaultValue: 500 },
      { key: 'tin', label: 'Avg Input Tokens', defaultValue: 1200 },
      { key: 'tout', label: 'Avg Output Tokens', defaultValue: 400 },
      { key: 'pin', label: 'Input $/1M', defaultValue: 0.5, step: 0.1 },
      { key: 'pout', label: 'Output $/1M', defaultValue: 1.5, step: 0.1 },
    ],
    compute: ({ calls, tin, tout, pin, pout }) => {
      const perDay = (calls * (tin * pin + tout * pout)) / 1e6;
      return [
        { label: 'Daily Cost', value: `$${perDay.toFixed(4)}` },
        { label: 'Monthly Cost (30d)', value: `$${(perDay * 30).toFixed(2)}` },
        { label: 'Yearly Cost (365d)', value: `$${(perDay * 365).toFixed(2)}` },
      ];
    },
  },
  {
    id: 'littles-law',
    name: "Little's Law (Queueing Theory)",
    category: 'math',
    subCategory: 'Systems & Ops',
    description: 'Average items in a system from arrival rate and latency.',
    formulaText: 'L = λ × W',
    fields: [
      { key: 'lambda', label: 'Arrival Rate (λ)', defaultValue: 120, unit: 'req/s' },
      { key: 'w', label: 'Avg Latency (W)', defaultValue: 0.25, unit: 's', step: 0.05 },
    ],
    compute: ({ lambda, w }) => [
      { label: 'Concurrent In-Flight (L)', value: `${(lambda * w).toFixed(2)} items` },
    ],
  },

  // --- FINANCE, PROCUREMENT & FIXED ASSETS ---
  {
    id: 'compound-interest',
    name: 'Compound Interest & Growth',
    category: 'finance',
    subCategory: 'Investing',
    description: 'Future value with monthly contributions and compounding.',
    formulaText: 'A = P(1+r/n)^(nt)',
    fields: [
      { key: 'P', label: 'Principal', defaultValue: 5000, unit: '$' },
      { key: 'pmt', label: 'Monthly Contribution', defaultValue: 300, unit: '$' },
      { key: 'rate', label: 'Annual Rate', defaultValue: 8, unit: '%', step: 0.1 },
      { key: 'years', label: 'Years', defaultValue: 10 },
    ],
    compute: ({ P, pmt, rate, years }) => {
      const r = rate / 100 / 12;
      const n = Math.max(1, years * 12);
      const fvP = P * Math.pow(1 + r, n);
      const fvC = r > 0 ? pmt * ((Math.pow(1 + r, n) - 1) / r) : pmt * n;
      const total = fvP + fvC;
      const invested = P + pmt * n;
      return [
        { label: 'Future Value', value: `$${total.toLocaleString(undefined, { maximumFractionDigits: 2 })}` },
        { label: 'Total Contributed', value: `$${invested.toLocaleString(undefined, { maximumFractionDigits: 2 })}` },
        { label: 'Interest Earned', value: `$${(total - invested).toLocaleString(undefined, { maximumFractionDigits: 2 })}` },
      ];
    },
  },
  {
    id: 'straight-line-depr',
    name: 'Fixed Asset Depreciation (Straight-Line)',
    category: 'finance',
    subCategory: 'Fixed Asset Control',
    description: 'Annual depreciation and book value for industrial equipment.',
    formulaText: 'D = (Cost − Salvage) / Useful Life',
    fields: [
      { key: 'cost', label: 'Asset Cost', defaultValue: 50000, unit: '$' },
      { key: 'salvage', label: 'Salvage Value', defaultValue: 5000, unit: '$' },
      { key: 'life', label: 'Useful Life', defaultValue: 10, unit: 'years' },
      { key: 'age', label: 'Years Elapsed', defaultValue: 4, unit: 'years' },
    ],
    compute: ({ cost, salvage, life, age }) => {
      const annual = life > 0 ? (cost - salvage) / life : 0;
      const accum = Math.min(cost - salvage, annual * Math.max(0, age));
      return [
        { label: 'Annual Depreciation', value: `$${annual.toLocaleString(undefined, { maximumFractionDigits: 2 })}/yr` },
        { label: 'Monthly Depreciation', value: `$${(annual / 12).toLocaleString(undefined, { maximumFractionDigits: 2 })}/mo` },
        { label: 'Accumulated Depr.', value: `$${accum.toLocaleString(undefined, { maximumFractionDigits: 2 })}` },
        { label: 'Net Book Value', value: `$${(cost - accum).toLocaleString(undefined, { maximumFractionDigits: 2 })}` },
      ];
    },
  },
  {
    id: 'eoq',
    name: 'Procurement EOQ (Economic Order Quantity)',
    category: 'finance',
    subCategory: 'Procurement & Supply Chain',
    description: 'Optimal order quantity minimizing holding and ordering costs.',
    formulaText: 'EOQ = √(2DS / H)',
    fields: [
      { key: 'D', label: 'Annual Demand', defaultValue: 10000, unit: 'units' },
      { key: 'S', label: 'Order Cost (per PO)', defaultValue: 75, unit: '$' },
      { key: 'H', label: 'Holding Cost / unit / yr', defaultValue: 3, unit: '$' },
    ],
    compute: ({ D, S, H }) => {
      const eoq = H > 0 ? Math.sqrt((2 * D * S) / H) : 0;
      const orders = eoq > 0 ? D / eoq : 0;
      return [
        { label: 'Optimal Order (EOQ)', value: `${Math.round(eoq).toLocaleString()} units` },
        { label: 'Orders per Year', value: `${orders.toFixed(1)}` },
        { label: 'Days Between Orders', value: `${(orders > 0 ? 365 / orders : 0).toFixed(1)} days` },
      ];
    },
  },
  {
    id: 'margin-markup',
    name: 'Profit Margin & Markup Calculator',
    category: 'finance',
    subCategory: 'Pricing',
    description: 'Compare gross margin, markup percentage, and profit per unit.',
    formulaText: 'Margin = (Price − Cost) / Price',
    fields: [
      { key: 'cost', label: 'Unit Cost', defaultValue: 65, unit: '$' },
      { key: 'price', label: 'Selling Price', defaultValue: 100, unit: '$' },
    ],
    compute: ({ cost, price }) => {
      const profit = price - cost;
      return [
        { label: 'Gross Profit', value: `$${profit.toFixed(2)}` },
        { label: 'Gross Margin', value: `${(price > 0 ? (profit / price) * 100 : 0).toFixed(2)}%` },
        { label: 'Markup %', value: `${(cost > 0 ? (profit / cost) * 100 : 0).toFixed(2)}%` },
      ];
    },
  },
  {
    id: 'roi-cagr',
    name: 'ROI & CAGR Investment Calculator',
    category: 'finance',
    subCategory: 'Investing',
    description: 'Total return on investment and compound annual growth rate.',
    formulaText: 'CAGR = (End/Start)^(1/n) − 1',
    fields: [
      { key: 'start', label: 'Initial Value', defaultValue: 10000, unit: '$' },
      { key: 'end', label: 'Final Value', defaultValue: 16500, unit: '$' },
      { key: 'years', label: 'Years', defaultValue: 5 },
    ],
    compute: ({ start, end, years }) => {
      const roi = start > 0 ? ((end - start) / start) * 100 : 0;
      const cagr = start > 0 && years > 0 ? (Math.pow(end / start, 1 / years) - 1) * 100 : 0;
      return [
        { label: 'Total ROI', value: `${roi.toFixed(2)}%` },
        { label: 'CAGR', value: `${cagr.toFixed(2)}% / yr` },
        { label: 'Net Gain', value: `$${(end - start).toLocaleString()}` },
      ];
    },
  },
  {
    id: 'loan-emi',
    name: 'Loan Payment / EMI Calculator',
    category: 'finance',
    subCategory: 'Loans',
    description: 'Monthly payment and total interest for fixed-rate loans.',
    formulaText: 'EMI = P·r·(1+r)^n / ((1+r)^n − 1)',
    fields: [
      { key: 'P', label: 'Loan Principal', defaultValue: 25000, unit: '$' },
      { key: 'rate', label: 'Annual Interest', defaultValue: 6.5, unit: '%', step: 0.1 },
      { key: 'months', label: 'Term', defaultValue: 60, unit: 'months' },
    ],
    compute: ({ P, rate, months }) => {
      const r = rate / 100 / 12;
      const n = Math.max(1, months);
      const emi = r > 0 ? (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : P / n;
      const total = emi * n;
      return [
        { label: 'Monthly Payment', value: `$${emi.toFixed(2)}` },
        { label: 'Total Repaid', value: `$${total.toLocaleString(undefined, { maximumFractionDigits: 2 })}` },
        { label: 'Total Interest', value: `$${(total - P).toLocaleString(undefined, { maximumFractionDigits: 2 })}` },
      ];
    },
  },
  {
    id: 'bmi-bmr',
    name: 'BMI, BMR & Daily Calories',
    category: 'finance',
    subCategory: 'Health & Everyday',
    description: 'Quick body mass index and Mifflin-St Jeor basal metabolic rate.',
    formulaText: 'BMI = kg / m²',
    fields: [
      { key: 'weight', label: 'Weight', defaultValue: 70, unit: 'kg' },
      { key: 'height', label: 'Height', defaultValue: 175, unit: 'cm' },
      { key: 'age', label: 'Age', defaultValue: 30, unit: 'yr' },
    ],
    compute: ({ weight, height, age }) => {
      const m = height / 100;
      const bmi = m > 0 ? weight / (m * m) : 0;
      const bmr = 10 * weight + 6.25 * height - 5 * age + 5;
      return [
        { label: 'BMI', value: bmi.toFixed(1) },
        { label: 'BMR (kcal/day)', value: `${Math.round(bmr)} kcal` },
        { label: 'Light Activity TDEE', value: `${Math.round(bmr * 1.375)} kcal` },
      ];
    },
  },
  {
    id: 'screen-ppi',
    name: 'Display PPI & Aspect Ratio',
    category: 'finance',
    subCategory: 'Hardware & Everyday',
    description: 'Pixels per inch from resolution and diagonal screen size.',
    formulaText: 'PPI = √(W² + H²) / diag',
    fields: [
      { key: 'w', label: 'Width', defaultValue: 2560, unit: 'px' },
      { key: 'h', label: 'Height', defaultValue: 1440, unit: 'px' },
      { key: 'diag', label: 'Diagonal', defaultValue: 27, unit: 'in', step: 0.1 },
    ],
    compute: ({ w, h, diag }) => {
      const ppi = diag > 0 ? Math.hypot(w, h) / diag : 0;
      const gcd = (a: number, b: number): number => (!b ? a : gcd(b, a % b));
      const g = gcd(Math.round(w), Math.round(h)) || 1;
      return [
        { label: 'Pixel Density', value: `${ppi.toFixed(1)} PPI` },
        { label: 'Aspect Ratio', value: `${Math.round(w / g)}:${Math.round(h / g)}` },
        { label: 'Total Pixels', value: `${((w * h) / 1e6).toFixed(2)} MP` },
      ];
    },
  },
];

const TEXT_TRANSFORMS: { id: string; name: string; sub: string; desc: string }[] = [
  { id: 'upper', name: 'UPPERCASE Converter', sub: 'Case Tools', desc: 'Convert text to uppercase letters.' },
  { id: 'lower', name: 'lowercase Converter', sub: 'Case Tools', desc: 'Convert text to lowercase letters.' },
  { id: 'title', name: 'Title Case Converter', sub: 'Case Tools', desc: 'Capitalize the first letter of each word.' },
  { id: 'sentence', name: 'Sentence case Converter', sub: 'Case Tools', desc: 'Capitalize the first letter of each sentence.' },
  { id: 'camel', name: 'camelCase Converter', sub: 'Case Tools', desc: 'Convert words to JavaScript camelCase.' },
  { id: 'pascal', name: 'PascalCase Converter', sub: 'Case Tools', desc: 'Convert words to TypeScript PascalCase.' },
  { id: 'snake', name: 'snake_case Converter', sub: 'Case Tools', desc: 'Convert words to Python/SQL snake_case.' },
  { id: 'screaming', name: 'SCREAMING_SNAKE_CASE', sub: 'Case Tools', desc: 'Convert text to constant naming format.' },
  { id: 'kebab', name: 'kebab-case Converter', sub: 'Case Tools', desc: 'Convert text to URL/CSS kebab-case.' },
  { id: 'dot', name: 'dot.case Converter', sub: 'Case Tools', desc: 'Convert text to dot.separated.identifiers.' },
  { id: 'path', name: 'path/case Converter', sub: 'Case Tools', desc: 'Convert text to slash/path/format.' },
  { id: 'slug', name: 'URL Slug Generator', sub: 'Case Tools', desc: 'Create clean SEO-friendly URL slugs.' },
  { id: 'alternating', name: 'aLtErNaTiNg cAsE', sub: 'Case Tools', desc: 'Alternate letter casing across text.' },
  { id: 'invert', name: 'Invert Case', sub: 'Case Tools', desc: 'Swap uppercase and lowercase characters.' },
  { id: 'reverse', name: 'Reverse Text', sub: 'Text Ops', desc: 'Reverse characters in the input string.' },
  { id: 'reverse-words', name: 'Reverse Word Order', sub: 'Text Ops', desc: 'Reverse the order of words per line.' },
  { id: 'sort-az', name: 'Sort Lines (A → Z)', sub: 'Line Tools', desc: 'Alphabetically sort lines ascending.' },
  { id: 'sort-za', name: 'Sort Lines (Z → A)', sub: 'Line Tools', desc: 'Alphabetically sort lines descending.' },
  { id: 'sort-len', name: 'Sort Lines by Length', sub: 'Line Tools', desc: 'Order lines shortest to longest.' },
  { id: 'dedupe', name: 'Remove Duplicate Lines', sub: 'Line Tools', desc: 'Keep only unique lines preserving order.' },
  { id: 'trim', name: 'Trim Whitespace', sub: 'Line Tools', desc: 'Trim leading and trailing spaces per line.' },
  { id: 'strip-empty', name: 'Remove Blank Lines', sub: 'Line Tools', desc: 'Delete empty or whitespace-only lines.' },
  { id: 'number-lines', name: 'Number Lines (1, 2, 3…)', sub: 'Line Tools', desc: 'Prefix each line with its index number.' },
  { id: 'single-line', name: 'Join Lines to Single Line', sub: 'Line Tools', desc: 'Flatten multiline text with spaces.' },
  { id: 'extract-emails', name: 'Extract Email Addresses', sub: 'Extractors', desc: 'Pull all unique email addresses from text.' },
  { id: 'extract-urls', name: 'Extract URLs / Links', sub: 'Extractors', desc: 'Pull all http/https links from pasted text.' },
  { id: 'extract-numbers', name: 'Extract Numbers', sub: 'Extractors', desc: 'Extract all integer and decimal numbers.' },
  { id: 'b64-enc', name: 'Base64 Encoder', sub: 'Encoders', desc: 'Encode UTF-8 text into Base64.' },
  { id: 'b64-dec', name: 'Base64 Decoder', sub: 'Encoders', desc: 'Decode Base64 string to UTF-8 text.' },
  { id: 'url-enc', name: 'URL Percent Encoder', sub: 'Encoders', desc: 'Encode text for safe URL query strings.' },
  { id: 'url-dec', name: 'URL Percent Decoder', sub: 'Encoders', desc: 'Decode percent-encoded URL components.' },
  { id: 'html-enc', name: 'HTML Entity Escaper', sub: 'Encoders', desc: 'Escape <, >, &, quotes for safe HTML.' },
  { id: 'html-dec', name: 'HTML Entity Unescaper', sub: 'Encoders', desc: 'Decode HTML entities back to plain text.' },
  { id: 'text-hex', name: 'Text → Hex Bytes', sub: 'Encoders', desc: 'Convert UTF-8 string into hex byte pairs.' },
  { id: 'hex-text', name: 'Hex Bytes → Text', sub: 'Encoders', desc: 'Convert hex byte pairs back to UTF-8 text.' },
  { id: 'text-bin', name: 'Text → Binary Bits', sub: 'Encoders', desc: 'Convert text into 8-bit binary representation.' },
  { id: 'rot13', name: 'ROT13 Cipher', sub: 'Ciphers', desc: 'Apply symmetric ROT13 letter substitution.' },
  { id: 'morse-enc', name: 'Text → Morse Code', sub: 'Ciphers', desc: 'Translate letters and digits to Morse dots/dashes.' },
  { id: 'json-escape', name: 'JSON String Escaper', sub: 'Formatters', desc: 'Escape text for safe embedding inside JSON.' },
  { id: 'json-unescape', name: 'JSON String Unescaper', sub: 'Formatters', desc: 'Unescape JSON-escaped string literals.' },
  { id: 'markdown-strip', name: 'Strip Markdown Formatting', sub: 'Formatters', desc: 'Convert Markdown syntax to clean plain text.' },
  { id: 'word-freq', name: 'Word Frequency Analyzer', sub: 'Analysis', desc: 'Rank the most frequently used words.' },
  { id: 'stats', name: 'Text Stats & Entropy Report', sub: 'Analysis', desc: 'Chars, words, sentences, reading time & entropy.' },
];

export const REGEX_LIBRARY: { id: string; name: string; pattern: string; flags: string; sample: string; desc: string }[] = [
  { id: 'email', name: 'Email Address Validator', pattern: '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}', flags: 'g', sample: 'Send to chin@company.com or ops-team@can-sports.co.kh today.', desc: 'Matches standard email addresses.' },
  { id: 'url', name: 'HTTP / HTTPS URL Matcher', pattern: 'https?:\\/\\/[\\w\\-.]+(?::[0-9]+)?(?:\\/[\\w\\-._~:/?#[\\]@!$&\'()*+,;=]*)?', flags: 'gi', sample: 'Docs: https://react.dev/reference and http://localhost:3000/api/health', desc: 'Extracts web links with paths and ports.' },
  { id: 'ipv4', name: 'IPv4 Address Matcher', pattern: '\\b(?:(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\.){3}(?:25[0-5]|2[0-4]\\d|[01]?\\d\\d?)\\b', flags: 'g', sample: 'Hosts: 192.168.1.10, 10.0.0.255, invalid 999.1.2.3', desc: 'Strict 0–255 octet IPv4 detector.' },
  { id: 'ipv6', name: 'IPv6 Address Matcher', pattern: '\\b(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}\\b', flags: 'gi', sample: 'Full IPv6: 2001:0db8:85a3:0000:0000:8a2e:0370:7334', desc: 'Matches full 8-group IPv6 addresses.' },
  { id: 'uuid', name: 'UUID / GUID Matcher', pattern: '[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}', flags: 'gi', sample: 'id=550e8400-e29b-41d4-a716-446655440000', desc: 'Matches RFC 4122 UUIDs.' },
  { id: 'semver', name: 'Semantic Version (SemVer)', pattern: '\\bv?(0|[1-9]\\d*)\\.(0|[1-9]\\d*)\\.(0|[1-9]\\d*)(?:-[a-zA-Z0-9.-]+)?', flags: 'g', sample: 'Upgraded react from v18.2.0 to 19.0.1-rc.2', desc: 'Matches major.minor.patch version tags.' },
  { id: 'iso-date', name: 'ISO 8601 Date (YYYY-MM-DD)', pattern: '\\b\\d{4}-(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\\d|3[01])\\b', flags: 'g', sample: 'Audit dates: 2026-01-15 and 2026-12-31', desc: 'Finds ISO formatted calendar dates.' },
  { id: 'time-24h', name: '24-Hour Time (HH:MM)', pattern: '\\b(?:[01]\\d|2[0-3]):[0-5]\\d\\b', flags: 'g', sample: 'Shift starts 07:30 and ends 16:45', desc: 'Matches valid 24-hour timestamps.' },
  { id: 'hex-color', name: 'CSS Hex Color Matcher', pattern: '#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\\b', flags: 'gi', sample: 'Palette: #22d3ee, #0f172a, #fff', desc: 'Matches 3-digit and 6-digit hex codes.' },
  { id: 'mac', name: 'MAC Address Matcher', pattern: '\\b(?:[0-9A-Fa-f]{2}[:-]){5}(?:[0-9A-Fa-f]{2})\\b', flags: 'g', sample: 'NIC: 00:1A:2B:3C:4D:5E and AA-BB-CC-DD-EE-FF', desc: 'Matches network interface MAC addresses.' },
  { id: 'jwt', name: 'JWT Token Matcher', pattern: 'eyJ[A-Za-z0-9_-]+\\.eyJ[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+', flags: 'g', sample: 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjMifQ.abc123_XYZ', desc: 'Detects JSON Web Tokens in logs.' },
  { id: 'html-tag', name: 'HTML Tag Matcher', pattern: '<\\/?[a-zA-Z][a-zA-Z0-9-]*(?:\\s[^>]*)?\\/?>', flags: 'g', sample: '<div class="card">Hello <strong>world</strong></div>', desc: 'Matches opening and closing HTML tags.' },
  { id: 'md-link', name: 'Markdown Link Extractor', pattern: '\\[([^\\]]+)\\]\\((https?:\\/\\/[^)]+)\\)', flags: 'g', sample: 'Read [TypeScript](https://typescriptlang.org) docs.', desc: 'Captures [text](url) pairs.' },
  { id: 'hashtag', name: 'Hashtag Extractor', pattern: '#[a-zA-Z][a-zA-Z0-9_]*', flags: 'g', sample: 'Topics: #AI #ComputerScience #VibeCoding', desc: 'Extracts social and note hashtags.' },
  { id: 'mention', name: '@Mention Extractor', pattern: '@[a-zA-Z0-9_]+', flags: 'g', sample: 'Ping @engineering and @procurement', desc: 'Matches @username handles.' },
  { id: 'credit-card', name: 'Card Number Pattern', pattern: '\\b(?:\\d[ -]*?){13,16}\\b', flags: 'g', sample: 'Test 4111-1111-1111-1111 (masked)', desc: 'Matches 13–16 digit card-like sequences.' },
  { id: 'phone-intl', name: 'International Phone Matcher', pattern: '\\+?[1-9][\\d\\s\\-()]{7,16}', flags: 'g', sample: 'Call +855 12 345 678 or +1 (415) 555-0199', desc: 'Matches global phone numbers.' },
  { id: 'aws-arn', name: 'AWS ARN Matcher', pattern: 'arn:aws:[a-z0-9-]+:[a-z0-9-]*:\\d{12}:[^\\s]+', flags: 'g', sample: 'arn:aws:s3:::my-bucket/assets', desc: 'Identifies AWS Resource Names.' },
  { id: 'docker-img', name: 'Container Image Tag', pattern: '\\b[a-z0-9._\\/-]+:[a-zA-Z0-9._-]+\\b', flags: 'g', sample: 'Pull node:22-alpine and postgres:16.2', desc: 'Matches Docker/OCI image:tag strings.' },
  { id: 'asset-code', name: 'Asset ID / Serial Pattern', pattern: '\\b[A-Z]{2,5}-\\d{4,8}\\b', flags: 'g', sample: 'Assets: FCM-001245, SAP-908812, IT-00421', desc: 'Matches fixed asset and ERP serial codes.' },
];

export const AI_PROMPT_TEMPLATES: { id: string; name: string; sub: string; desc: string; template: string; defaults: Record<string, string> }[] = [
  {
    id: 'vibe-app-spec',
    name: 'Vibe Coding Full App Spec',
    sub: 'Vibe Coding',
    desc: 'Generate a structured architecture & UI prompt for AI app builders.',
    defaults: { topic: 'Science & Tech Bookmark Vault', stack: 'React + TypeScript + Tailwind v4', audience: 'CS enthusiasts & developers' },
    template: `Build a complete, responsive web app for: {{topic}}.
Target users: {{audience}}.
Tech stack: {{stack}}.

Requirements:
1. Clean modern UI with accessible contrast, switchable themes, and smooth subtle animations.
2. Core interactive workflows with zero placeholder buttons.
3. Local persistence plus JSON / CSV import & export.
4. Modular component architecture with strict TypeScript types.
5. Clear empty, search, filter, and confirmation states.`,
  },
  {
    id: 'code-review',
    name: 'Senior Code Review Prompt',
    sub: 'Engineering',
    desc: 'Ask an AI assistant for a strict, actionable pull request review.',
    defaults: { topic: 'React state management & API route', stack: 'TypeScript / Express', audience: 'Production deployment' },
    template: `Act as a principal software engineer reviewing code for: {{topic}} ({{stack}}).
Context: {{audience}}.

Analyze and report concisely:
- Bugs, race conditions, or edge cases
- Security vulnerabilities (injection, auth, input validation)
- Performance bottlenecks & unnecessary re-renders
- Concrete refactored code snippets for the top 3 improvements`,
  },
  {
    id: 'debug-root-cause',
    name: 'Root-Cause Debugging Prompt',
    sub: 'Engineering',
    desc: 'Systematically diagnose tricky stack traces and regressions.',
    defaults: { topic: 'WebSocket connection closed in Vite dev mode', stack: 'Node.js + Vite', audience: 'Cloud preview proxy' },
    template: `Diagnose this technical failure systematically:
Problem: {{topic}}
Stack: {{stack}}
Environment: {{audience}}

Provide:
1. Top 3 likely root causes ranked by probability.
2. Exact diagnostic commands or logs to confirm each hypothesis.
3. Minimal, surgical fix with zero unintended side effects.`,
  },
  {
    id: 'agent-system-prompt',
    name: 'Autonomous AI Agent System Prompt',
    sub: 'AI Agents',
    desc: 'Craft structured tool-using system instructions for agents.',
    defaults: { topic: 'CS Research Paper Synthesizer', stack: 'JSON output + citations', audience: 'Technical learners' },
    template: `You are an autonomous agent specialized in: {{topic}}.
Output format: {{stack}}.
Audience: {{audience}}.

Operating loop:
1. Clarify the objective and list unknowns.
2. Break the task into verifiable sub-steps.
3. Ground every claim in concrete evidence; never fabricate citations.
4. Return a crisp summary followed by recommended next actions.`,
  },
  {
    id: 'cs-paper-explainer',
    name: 'CS Paper & Algorithm Explainer',
    sub: 'Learning & CS',
    desc: 'Break dense arXiv papers down to intuition, math, and code.',
    defaults: { topic: 'Attention Is All You Need (Transformers)', stack: 'Python pseudocode', audience: 'CS student' },
    template: `Explain {{topic}} clearly for a {{audience}}.
Include:
1. One-paragraph intuition (no jargon).
2. Core mathematical or algorithmic idea step by step.
3. Minimal working implementation in {{stack}}.
4. Time/space complexity and real-world limitations.`,
  },
  {
    id: 'procurement-rfq',
    name: 'Procurement RFQ & Vendor Email',
    sub: 'Procurement & Assets',
    desc: 'Draft crisp overseas machinery/IT vendor RFQ and negotiation emails.',
    defaults: { topic: 'Industrial QC Lab Testing Equipment', stack: 'FOB / CIF + 2-yr warranty', audience: 'Global supplier sales director' },
    template: `Draft a professional Request for Quotation (RFQ) email addressed to: {{audience}}.
Item / Scope: {{topic}}.
Required Terms: {{stack}}.

Include:
- Clear technical specifications table placeholder
- Delivery lead time, MOQ, spare parts list, and after-sales SLA
- Polite request for best unit pricing and payment terms`,
  },
  {
    id: 'asset-audit-sop',
    name: 'Fixed Asset Audit SOP Generator',
    sub: 'Procurement & Assets',
    desc: 'Create an audit-ready fixed asset tracking & disposal checklist.',
    defaults: { topic: 'Manufacturing Machinery Annual Audit', stack: 'SAP / ERP / BPM', audience: 'Internal & external auditors' },
    template: `Create a practical Standard Operating Procedure (SOP) for: {{topic}}.
Systems used: {{stack}}.
Stakeholders: {{audience}}.

Include: tagging standards, transfer approval workflow, physical verification steps, scrapping/disposal documentation, and KPI summary.`,
  },
  {
    id: 'sql-architect',
    name: 'Database Schema & SQL Prompt',
    sub: 'Engineering',
    desc: 'Design normalized tables, indexes, and queries.',
    defaults: { topic: 'Fixed Asset & Maintenance Tracking DB', stack: 'PostgreSQL', audience: 'ERP integration' },
    template: `Design a clean, normalized {{stack}} schema for: {{topic}}.
Integration context: {{audience}}.

Deliver:
1. CREATE TABLE statements with constraints and foreign keys.
2. Recommended indexes for common queries.
3. Three analytical SQL queries (CTEs / window functions).`,
  },
];

export const REFERENCE_TABLES: Record<string, { title: string; columns: string[]; rows: string[][] }> = {
  'http-status': {
    title: 'HTTP Status Codes',
    columns: ['Code', 'Name', 'Meaning'],
    rows: [
      ['200', 'OK', 'Request succeeded'],
      ['201', 'Created', 'Resource created successfully'],
      ['204', 'No Content', 'Success with empty body'],
      ['301', 'Moved Permanently', 'Permanent URL redirect'],
      ['304', 'Not Modified', 'Use cached response'],
      ['400', 'Bad Request', 'Malformed syntax or invalid input'],
      ['401', 'Unauthorized', 'Authentication required'],
      ['403', 'Forbidden', 'Authenticated but lacking permission'],
      ['404', 'Not Found', 'Resource does not exist'],
      ['409', 'Conflict', 'State conflict (e.g. duplicate key)'],
      ['422', 'Unprocessable Entity', 'Semantic validation failed'],
      ['429', 'Too Many Requests', 'Rate limit exceeded'],
      ['500', 'Internal Server Error', 'Unhandled server failure'],
      ['502', 'Bad Gateway', 'Invalid upstream response'],
      ['503', 'Service Unavailable', 'Temporarily overloaded or down'],
      ['504', 'Gateway Timeout', 'Upstream timed out'],
    ],
  },
  'ports': {
    title: 'Common Network Ports',
    columns: ['Port', 'Protocol', 'Service'],
    rows: [
      ['22', 'TCP', 'SSH'],
      ['25', 'TCP', 'SMTP'],
      ['53', 'TCP/UDP', 'DNS'],
      ['80', 'TCP', 'HTTP'],
      ['443', 'TCP', 'HTTPS / TLS'],
      ['1433', 'TCP', 'SQL Server'],
      ['3000', 'TCP', 'Node / Dev Server'],
      ['3306', 'TCP', 'MySQL / MariaDB'],
      ['5173', 'TCP', 'Vite Dev Server'],
      ['5432', 'TCP', 'PostgreSQL'],
      ['6379', 'TCP', 'Redis'],
      ['8080', 'TCP', 'HTTP Alternate / Proxy'],
      ['27017', 'TCP', 'MongoDB'],
    ],
  },
  'constants': {
    title: 'Mathematical & Physical Constants',
    columns: ['Symbol', 'Name', 'Value'],
    rows: [
      ['π', 'Pi', '3.141592653589793'],
      ['e', "Euler's Number", '2.718281828459045'],
      ['φ', 'Golden Ratio', '1.618033988749895'],
      ['c', 'Speed of Light', '299,792,458 m/s'],
      ['h', 'Planck Constant', '6.62607015 × 10⁻³⁴ J·s'],
      ['G', 'Gravitational Constant', '6.67430 × 10⁻¹¹ m³/(kg·s²)'],
      ['k_B', 'Boltzmann Constant', '1.380649 × 10⁻²³ J/K'],
      ['N_A', 'Avogadro Constant', '6.02214076 × 10²³ mol⁻¹'],
      ['R', 'Gas Constant', '8.314462618 J/(mol·K)'],
      ['g', 'Standard Gravity', '9.80665 m/s²'],
      ['e⁻', 'Elementary Charge', '1.602176634 × 10⁻¹⁹ C'],
    ],
  },
  'big-o': {
    title: 'Algorithm Big-O Complexity',
    columns: ['Complexity', 'Label', 'Typical Example'],
    rows: [
      ['O(1)', 'Constant', 'Hash map lookup, array index'],
      ['O(log n)', 'Logarithmic', 'Binary search, balanced BST'],
      ['O(n)', 'Linear', 'Single pass scan, Kadane'],
      ['O(n log n)', 'Linearithmic', 'Mergesort, heapsort, Timsort'],
      ['O(n²)', 'Quadratic', 'Bubble sort, nested loops'],
      ['O(n³)', 'Cubic', 'Naive matrix multiplication'],
      ['O(2ⁿ)', 'Exponential', 'Recursive subset generation'],
      ['O(n!)', 'Factorial', 'Traveling salesperson brute force'],
    ],
  },
  'si-prefixes': {
    title: 'SI Prefixes (Metric)',
    columns: ['Prefix', 'Symbol', 'Power of 10'],
    rows: [
      ['quetta', 'Q', '10³⁰'],
      ['ronna', 'R', '10²⁷'],
      ['yotta', 'Y', '10²⁴'],
      ['zetta', 'Z', '10²¹'],
      ['exa', 'E', '10¹⁸'],
      ['peta', 'P', '10¹⁵'],
      ['tera', 'T', '10¹²'],
      ['giga', 'G', '10⁹'],
      ['mega', 'M', '10⁶'],
      ['kilo', 'k', '10³'],
      ['milli', 'm', '10⁻³'],
      ['micro', 'µ', '10⁻⁶'],
      ['nano', 'n', '10⁻⁹'],
      ['pico', 'p', '10⁻¹²'],
      ['femto', 'f', '10⁻¹⁵'],
    ],
  },
  'git': {
    title: 'Essential Git Commands',
    columns: ['Command', 'Purpose', 'Notes'],
    rows: [
      ['git status', 'Inspect working tree', 'Shows staged/unstaged changes'],
      ['git log --oneline -10', 'Compact history', 'Last 10 commits'],
      ['git switch -c feat/x', 'Create & switch branch', 'Modern replacement for checkout'],
      ['git stash push -m "wip"', 'Temporarily save changes', 'Restore with git stash pop'],
      ['git rebase -i HEAD~3', 'Interactive rebase', 'Squash or reorder commits'],
      ['git cherry-pick <sha>', 'Apply single commit', 'Copies commit to current branch'],
      ['git bisect start', 'Binary search bug commit', 'Mark good/bad commits'],
      ['git reflog', 'Recovery log', 'Find lost commits/HEAD moves'],
    ],
  },
  'ascii': {
    title: 'ASCII Printable Quick Table (32–126)',
    columns: ['Dec', 'Hex', 'Char'],
    rows: Array.from({ length: 95 }, (_, idx) => {
      const code = 32 + idx;
      return [String(code), `0x${code.toString(16).toUpperCase()}`, code === 32 ? 'SPACE' : String.fromCharCode(code)];
    }),
  },
  'mime': {
    title: 'Common MIME Types',
    columns: ['Extension', 'MIME Type', 'Usage'],
    rows: [
      ['.json', 'application/json', 'REST APIs & configs'],
      ['.html', 'text/html', 'Web documents'],
      ['.css', 'text/css', 'Stylesheets'],
      ['.js', 'text/javascript', 'JavaScript modules'],
      ['.svg', 'image/svg+xml', 'Vector graphics'],
      ['.png', 'image/png', 'Lossless raster'],
      ['.webp', 'image/webp', 'Modern web image'],
      ['.pdf', 'application/pdf', 'Printable documents'],
      ['.csv', 'text/csv', 'Tabular exports'],
      ['.wasm', 'application/wasm', 'WebAssembly binaries'],
    ],
  },
};

const COLOR_SPACES = ['HEX', 'RGB', 'HSL', 'HSV', 'HWB', 'CMYK', 'OKLCH', 'Linear RGB', 'Luminance', 'CSS Contrast'];

// --- Generate 5,000+ genuine, distinct, functional tools ---
let _cachedCatalog: ToolDefinition[] | null = null;

export function getToolsCatalog(): ToolDefinition[] {
  if (_cachedCatalog) return _cachedCatalog;

  const list: ToolDefinition[] = [];

  // 1. Flagship Dev Utilities (JSON, UUID, Cron, cURL, CSS, Hashing)
  list.push(
    { id: 'dev-json-format', name: 'JSON Formatter & Validator', category: 'dev', subCategory: 'Formatters', description: 'Prettify, validate, and minify JSON payloads.', kind: 'json_tool', params: { mode: 'format' } },
    { id: 'dev-json-minify', name: 'JSON Minifier', category: 'dev', subCategory: 'Formatters', description: 'Strip whitespace for compact JSON output.', kind: 'json_tool', params: { mode: 'minify' } },
    { id: 'dev-json-sort', name: 'JSON Key Sorter', category: 'dev', subCategory: 'Formatters', description: 'Sort object keys alphabetically recursively.', kind: 'json_tool', params: { mode: 'sort' } },
    { id: 'dev-uuid-v4', name: 'UUID v4 Generator', category: 'dev', subCategory: 'Generators', description: 'Generate cryptographically random RFC 4122 UUIDs.', kind: 'uuid_tool', params: {} },
    { id: 'dev-cron-exp', name: 'Cron Schedule Explainer', category: 'dev', subCategory: 'DevOps', description: 'Translate 5-field cron syntax to plain English.', kind: 'cron_tool', params: {} },
    { id: 'dev-curl-build', name: 'cURL Command Builder', category: 'dev', subCategory: 'Networking', description: 'Construct HTTP GET/POST/PUT/DELETE cURL commands.', kind: 'curl_tool', params: {} },
    { id: 'dev-css-shadow', name: 'CSS Box Shadow & Gradient Lab', category: 'color', subCategory: 'CSS Generators', description: 'Interactive shadow sliders with live preview and CSS copy.', kind: 'css_tool', params: {} },
    { id: 'dev-sha256', name: 'SHA-256 Hash Generator', category: 'dev', subCategory: 'Cryptography', description: 'Real Web Crypto API SHA-256 digest.', kind: 'hash_crypto', params: { algo: 'SHA-256' } },
    { id: 'dev-sha512', name: 'SHA-512 Hash Generator', category: 'dev', subCategory: 'Cryptography', description: 'Real Web Crypto API SHA-512 digest.', kind: 'hash_crypto', params: { algo: 'SHA-512' } },
    { id: 'dev-sha384', name: 'SHA-384 Hash Generator', category: 'dev', subCategory: 'Cryptography', description: 'Real Web Crypto API SHA-384 digest.', kind: 'hash_crypto', params: { algo: 'SHA-384' } },
    { id: 'dev-sha1', name: 'SHA-1 Hash Generator', category: 'dev', subCategory: 'Cryptography', description: 'Legacy Web Crypto SHA-1 digest.', kind: 'hash_crypto', params: { algo: 'SHA-1' } },
    { id: 'dev-fnv1a', name: 'FNV-1a & CRC32 Checksum', category: 'dev', subCategory: 'Cryptography', description: 'Fast non-crypto checksums and password generator.', kind: 'hash_crypto', params: { algo: 'CHECKSUM' } },
    { id: 'dev-password', name: 'Secure Password Generator', category: 'dev', subCategory: 'Security', description: 'Generate strong crypto-random passwords.', kind: 'hash_crypto', params: { algo: 'PASSWORD' } },
    { id: 'dev-jwt-decode', name: 'JWT Payload Decoder', category: 'dev', subCategory: 'Security', description: 'Inspect JWT header and payload claims locally.', kind: 'hash_crypto', params: { algo: 'JWT' } }
  );

  // 2. Text Transforms & Codecs
  for (const t of TEXT_TRANSFORMS) {
    list.push({
      id: `txt-${t.id}`,
      name: t.name,
      category: 'dev',
      subCategory: t.sub,
      description: t.desc,
      kind: 'text_transform',
      params: { mode: t.id },
    });
  }

  // 3. Regex Testers
  for (const r of REGEX_LIBRARY) {
    list.push({
      id: `regex-${r.id}`,
      name: `Regex: ${r.name}`,
      category: 'regex',
      subCategory: 'Patterns',
      description: r.desc,
      kind: 'regex_tester',
      params: { pattern: r.pattern, flags: r.flags, sample: r.sample },
    });
  }

  // 4. Media & Audio Browser API Utilities
  list.push(
    { id: 'media-img-png', name: 'Image Converter → PNG', category: 'media', subCategory: 'Images', description: 'Convert JPG/WebP images to lossless PNG in browser.', kind: 'media_utility', params: { mode: 'image', format: 'image/png' } },
    { id: 'media-img-jpg', name: 'Image Converter → JPEG', category: 'media', subCategory: 'Images', description: 'Compress and convert images to JPEG.', kind: 'media_utility', params: { mode: 'image', format: 'image/jpeg' } },
    { id: 'media-img-webp', name: 'Image Converter → WebP', category: 'media', subCategory: 'Images', description: 'Convert images to compact WebP format.', kind: 'media_utility', params: { mode: 'image', format: 'image/webp' } },
    { id: 'media-img-b64', name: 'Image → Base64 Data URL', category: 'media', subCategory: 'Images', description: 'Encode uploaded images directly into Base64.', kind: 'media_utility', params: { mode: 'image', format: 'base64' } },
    { id: 'media-tts', name: 'Text to Speech Synthesizer', category: 'media', subCategory: 'Audio', description: 'Read text aloud with Web Speech API.', kind: 'media_utility', params: { mode: 'tts' } },
    { id: 'media-tone', name: 'Audio Frequency Tone Generator', category: 'media', subCategory: 'Audio', description: 'Generate sine/square/triangle test tones.', kind: 'media_utility', params: { mode: 'tone' } }
  );

  // 5. Formulas (Science, Math, CS, Finance, Procurement, Fixed Assets)
  for (const f of FORMULA_SPECS) {
    list.push({
      id: `calc-${f.id}`,
      name: f.name,
      category: f.category,
      subCategory: f.subCategory,
      description: f.description,
      kind: 'formula_calc',
      params: { formulaId: f.id },
    });
  }

  // 6. All 118 Chemical Elements
  for (const el of ELEMENTS) {
    list.push({
      id: `el-${el.z}`,
      name: `Element #${el.z}: ${el.name} (${el.symbol})`,
      category: 'science',
      subCategory: `Periodic Table · ${el.group}`,
      description: `Atomic mass ${el.mass} u · ${el.group} element properties & molar mass calc.`,
      kind: 'element_lookup',
      params: { z: el.z },
    });
  }

  // 7. AI & Vibe Coding Prompt Builders
  for (const p of AI_PROMPT_TEMPLATES) {
    list.push({
      id: `ai-${p.id}`,
      name: p.name,
      category: 'ai',
      subCategory: p.sub,
      description: p.desc,
      kind: 'prompt_generator',
      params: { templateId: p.id },
    });
  }

  // 8. Reference Lookup Tables
  for (const [key, tbl] of Object.entries(REFERENCE_TABLES)) {
    list.push({
      id: `ref-${key}`,
      name: `Reference: ${tbl.title}`,
      category: 'reference',
      subCategory: 'Cheat Sheets',
      description: `Searchable ${tbl.rows.length}-entry lookup table for ${tbl.title.toLowerCase()}.`,
      kind: 'reference_lookup',
      params: { tableKey: key },
    });
  }

  // 9. Color Space Converters (10×9 = 90)
  for (const from of COLOR_SPACES) {
    for (const to of COLOR_SPACES) {
      if (from === to) continue;
      list.push({
        id: `color-${from.toLowerCase().replace(/\s/g, '')}-${to.toLowerCase().replace(/\s/g, '')}`,
        name: `${from} → ${to} Color Converter`,
        category: 'color',
        subCategory: 'Color Spaces',
        description: `Convert colors between ${from} and ${to} with live contrast & palette preview.`,
        kind: 'color_converter',
        params: { from, to },
      });
    }
  }

  // 10. Temperature Converters (5×4 = 20)
  for (const from of TEMP_UNITS) {
    for (const to of TEMP_UNITS) {
      if (from.code === to.code) continue;
      list.push({
        id: `temp-${from.code}-${to.code}`,
        name: `${from.name} → ${to.name}`,
        category: 'unit',
        subCategory: 'Temperature',
        description: `Convert temperature accurately from ${from.name} to ${to.name}.`,
        kind: 'temp_converter',
        params: { from: from.code, to: to.code },
      });
    }
  }

  // 11. Unit Converters across 25 physical & CS domains (~2,050+ pairs)
  for (const domain of UNIT_DOMAINS) {
    for (const from of domain.units) {
      for (const to of domain.units) {
        if (from.code === to.code) continue;
        list.push({
          id: `u-${domain.id}-${from.code}-${to.code}`,
          name: `${from.name} → ${to.name}`,
          category: 'unit',
          subCategory: domain.label,
          description: `Convert ${from.code} to ${to.code} (${domain.label.toLowerCase()}).`,
          kind: 'unit_converter',
          params: { domainId: domain.id, from: from.code, to: to.code },
        });
      }
    }
  }

  // 12. Arbitrary Number Base Converters: Base 2..36 (35×34 = 1,190 pairs)
  for (let from = 2; from <= 36; from++) {
    for (let to = 2; to <= 36; to++) {
      if (from === to) continue;
      const fromLabel = BASE_NAMES[from] ? `${BASE_NAMES[from]} (${from})` : `Base-${from}`;
      const toLabel = BASE_NAMES[to] ? `${BASE_NAMES[to]} (${to})` : `Base-${to}`;
      list.push({
        id: `base-${from}-${to}`,
        name: `${fromLabel} → ${toLabel}`,
        category: 'base',
        subCategory: from === 2 || from === 8 || from === 10 || from === 16 ? 'Popular Bases' : 'Radix Bases',
        description: `Convert integers between radix ${from} and radix ${to} with bitwise preview.`,
        kind: 'base_converter',
        params: { from, to },
      });
    }
  }

  // 13. Caesar Shift Ciphers (25 distinct shifts)
  for (let shift = 1; shift <= 25; shift++) {
    list.push({
      id: `cipher-caesar-${shift}`,
      name: `Caesar Cipher (Shift +${shift})`,
      category: 'dev',
      subCategory: 'Ciphers',
      description: `Encrypt or shift English letters by +${shift} positions modulo 26.`,
      kind: 'text_transform',
      params: { mode: 'caesar', shift },
    });
  }

  // 14. World Timezone Converters (40×39 = 1,560 pairs)
  for (const from of TIMEZONES) {
    for (const to of TIMEZONES) {
      if (from.id === to.id) continue;
      list.push({
        id: `tz-${from.id}-${to.id}`,
        name: `${from.label} → ${to.label}`,
        category: 'timezone',
        subCategory: 'World Clocks',
        description: `Convert times from ${from.label} (UTC${from.offset >= 0 ? '+' : ''}${from.offset}) to ${to.label} (UTC${to.offset >= 0 ? '+' : ''}${to.offset}).`,
        kind: 'timezone_converter',
        params: { fromId: from.id, toId: to.id },
      });
    }
  }

  _cachedCatalog = list;
  return list;
}
