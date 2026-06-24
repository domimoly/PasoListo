import React, { useState, useRef } from "react";
import {
  Shield,
  UserCheck,
  FileCheck,
  Baby,
  LogOut,
  ArrowLeft,
  AlertCircle,
  Calendar,
  User,
  Hash,
  FileDigit,
  Lock,
  CheckCircle2,
  XCircle
} from "lucide-react";

export default function App() {
  // Estado de navegación: 'login' | 'dashboard' | 'validate' | 'minor' | 'notary' | 'forgot'
  const [screen, setScreen] = useState<"login" | "dashboard" | "validate" | "minor" | "notary" | "forgot">("login");
  
  // Autenticación
  const [rut, setRut] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [errorsLogin, setErrorsLogin] = useState<{ rut?: string; password?: string }>({});
  const [validLogin, setValidLogin] = useState<{ rut?: boolean; password?: boolean }>({});
  const [funcionario, setFuncionario] = useState<{ nombre: string; rut: string } | null>(null);

  // --- PANTALLA 3: VALIDAR IDENTIDAD DE PERSONAS ---
  const [docType, setDocType] = useState("Cédula de Identidad");
  const [docNumber, setDocNumber] = useState("");
  const [passengerName, setPassengerName] = useState("");
  const [errorsScreen3, setErrorsScreen3] = useState<{ docNumber?: string; passengerName?: string }>({});
  const [validScreen3, setValidScreen3] = useState<{ docNumber?: boolean; passengerName?: boolean }>({});
  const [validationResult, setValidationResult] = useState<{ success: boolean; msg: string } | null>(null);

  // --- PANTALLA 4: REGISTRAR MENOR DE EDAD ---
  const [minorName, setMinorName] = useState("");
  const [minorId, setMinorId] = useState("");
  const [minorDob, setMinorDob] = useState("");
  const [adultName, setAdultName] = useState("");
  const [adultId, setAdultId] = useState("");
  const [movementType, setMovementType] = useState("Salida del país");
  const [errorsScreen4, setErrorsScreen4] = useState<{
    minorName?: string;
    minorId?: string;
    minorDob?: string;
    adultName?: string;
    adultId?: string;
    movementType?: string;
  }>({});
  const [validScreen4, setValidScreen4] = useState<{
    minorName?: boolean;
    minorId?: boolean;
    minorDob?: boolean;
    adultName?: boolean;
    adultId?: boolean;
    movementType?: boolean;
  }>({});
  const [minorRegisterResult, setMinorRegisterResult] = useState<{ success: boolean; msg: string; folio?: string } | null>(null);

  // --- PANTALLA 5: VERIFICAR DOCUMENTO NOTARIAL ---
  const [notaryFolio, setNotaryFolio] = useState("");
  const [notaryMinorName, setNotaryMinorName] = useState("");
  const [notaryName, setNotaryName] = useState("");
  const [notaryDate, setNotaryDate] = useState("");
  const [errorsScreen5, setErrorsScreen5] = useState<{
    notaryFolio?: string;
    notaryMinorName?: string;
    notaryName?: string;
    notaryDate?: string;
  }>({});
  const [validScreen5, setValidScreen5] = useState<{
    notaryFolio?: boolean;
    notaryMinorName?: boolean;
    notaryName?: boolean;
    notaryDate?: boolean;
  }>({});
  const [notaryResult, setNotaryResult] = useState<{ success: boolean; msg: string } | null>(null);

  // --- PANTALLA 6: OLVIDÉ MI CONTRASEÑA ---
  const [codeDigits, setCodeDigits] = useState(["", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");
  const codeRefs = [
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
    useRef<HTMLInputElement>(null),
  ];

  // Helper de validación de RUT Chileno básico
  const validateRutFormat = (value: string) => {
    const rutRegex = /^\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]$/;
    return rutRegex.test(value.trim());
  };

  // Helper de validación de Pasaporte (6 a 9 caracteres alfanuméricos)
  const validatePassportFormat = (value: string) => {
    const passportRegex = /^[A-Za-z0-9]{6,9}$/;
    return passportRegex.test(value.trim());
  };

  // Helper de validación de nombres (letras, espacios y tildes, min 5)
  const validateNameFormat = (value: string) => {
    const nameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]{5,}$/;
    return nameRegex.test(value.trim());
  };

  // Helper para dar formato de RUT chileno (con puntos y guión)
  const formatRut = (rutStr: string) => {
    const clean = rutStr.replace(/\./g, "").replace(/-/g, "").trim();
    if (clean.length < 2) return rutStr;
    const body = clean.slice(0, -1);
    const dv = clean.slice(-1).toUpperCase();
    
    let formattedBody = "";
    let count = 0;
    for (let i = body.length - 1; i >= 0; i--) {
      formattedBody = body[i] + formattedBody;
      count++;
      if (count % 3 === 0 && i !== 0) {
        formattedBody = "." + formattedBody;
      }
    }
    return `${formattedBody}-${dv}`;
  };

  // Manejo de Inicio de Sesión
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors: { rut?: string; password?: string } = {};
    const valids: { rut?: boolean; password?: boolean } = {};

    const cleanRut = rut.trim();
    const cleanPassword = password;

    // 1. Validar RUT
    if (!cleanRut) {
      errors.rut = "❌ RUT inválido. Formato esperado: 12.345.678-9";
    } else if (!validateRutFormat(cleanRut)) {
      errors.rut = "❌ RUT inválido. Formato esperado: 12.345.678-9";
    } else {
      // Si el formato es válido, verificar si es el registrado
      const formattedInputRut = formatRut(cleanRut);
      if (formattedInputRut !== "11.111.111-1") {
        errors.rut = "❌ RUT no registrado en el sistema.";
      } else {
        valids.rut = true;
      }
    }

    // 2. Validar contraseña
    if (!cleanPassword) {
      errors.password = "❌ Ingrese su contraseña.";
    } else if (cleanPassword !== "admin1234") {
      errors.password = "❌ Contraseña incorrecta.";
    } else {
      valids.password = true;
    }

    setErrorsLogin(errors);
    setValidLogin(valids);

    if (Object.keys(errors).length > 0) {
      return;
    }

    // Si ambos son correctos, iniciar sesión
    setFuncionario({
      nombre: "Oficial Dom Ruiz",
      rut: "11.111.111-1"
    });
    setScreen("dashboard");
  };

  // Manejo de Cerrar Sesión
  const handleLogout = () => {
    setFuncionario(null);
    setRut("");
    setPassword("");
    setLoginError("");
    setErrorsLogin({});
    setValidLogin({});
    resetAllForms();
    setScreen("login");
  };

  // Limpiar todos los campos y estados de validación
  const resetAllForms = () => {
    // Pantalla de Login
    setErrorsLogin({});
    setValidLogin({});

    // Pantalla 3
    setDocNumber("");
    setPassengerName("");
    setErrorsScreen3({});
    setValidScreen3({});
    setValidationResult(null);

    // Pantalla 4
    setMinorName("");
    setMinorId("");
    setMinorDob("");
    setAdultName("");
    setAdultId("");
    setMovementType("Salida del país");
    setErrorsScreen4({});
    setValidScreen4({});
    setMinorRegisterResult(null);

    // Pantalla 5
    setNotaryFolio("");
    setNotaryMinorName("");
    setNotaryName("");
    setNotaryDate("");
    setErrorsScreen5({});
    setValidScreen5({});
    setNotaryResult(null);

    // Pantalla 6
    setCodeDigits(["", "", "", ""]);
    setNewPassword("");
    setConfirmPassword("");
    setForgotError("");
    setForgotSuccess("");
  };

  // --- ACCIÓN PANTALLA 3: VALIDAR IDENTIDAD ---
  const handleVerifyIdentity = (e: React.FormEvent) => {
    e.preventDefault();
    
    const errors: { docNumber?: string; passengerName?: string } = {};
    const valids: { docNumber?: boolean; passengerName?: boolean } = {};

    // Validar Número de Documento
    if (docType === "Cédula de Identidad") {
      if (!validateRutFormat(docNumber)) {
        errors.docNumber = "❌ RUT inválido. Formato esperado: 12.345.678-9";
      } else {
        valids.docNumber = true;
      }
    } else {
      if (!validatePassportFormat(docNumber)) {
        errors.docNumber = "❌ Pasaporte inválido. Debe tener entre 6 y 9 caracteres alfanuméricos.";
      } else {
        valids.docNumber = true;
      }
    }

    // Validar Nombre
    if (!validateNameFormat(passengerName)) {
      errors.passengerName = "❌ Ingrese un nombre válido (mínimo 5 letras, sin números).";
    } else {
      valids.passengerName = true;
    }

    setErrorsScreen3(errors);
    setValidScreen3(valids);

    if (Object.keys(errors).length > 0) {
      setValidationResult(null);
      return;
    }

    // Si pasa todas las validaciones
    const isAlerta = docNumber.toLowerCase().includes("vencido") || passengerName.toLowerCase().includes("alerta") || docNumber.includes("999");
    if (!isAlerta) {
      setValidationResult({
        success: true,
        msg: `✅ Documento VIGENTE — Identidad de ${passengerName} (${docType} N° ${docNumber}) verificada correctamente sin alertas vigentes.`
      });
    } else {
      setValidationResult({
        success: false,
        msg: `⚠️ ALERTA — El documento presenta orden de retención o se encuentra vencido en el Registro Civil de Chile.`
      });
    }
  };

  // --- ACCIÓN PANTALLA 4: REGISTRAR MENOR DE EDAD ---
  const handleRegisterMinor = (e: React.FormEvent) => {
    e.preventDefault();

    const errors: {
      minorName?: string;
      minorId?: string;
      minorDob?: string;
      adultName?: string;
      adultId?: string;
      movementType?: string;
    } = {};
    const valids: {
      minorName?: boolean;
      minorId?: boolean;
      minorDob?: boolean;
      adultName?: boolean;
      adultId?: boolean;
      movementType?: boolean;
    } = {};

    // Nombre menor
    if (!validateNameFormat(minorName)) {
      errors.minorName = "❌ Ingrese un nombre válido (mínimo 5 letras, sin números).";
    } else {
      valids.minorName = true;
    }

    // RUN/Pasaporte menor
    const isMinorIdRut = validateRutFormat(minorId);
    const isMinorIdPass = validatePassportFormat(minorId);
    if (!isMinorIdRut && !isMinorIdPass) {
      errors.minorId = "❌ Documento inválido. Use formato RUT (12.345.678-9) o Pasaporte (6-9 caracteres).";
    } else {
      valids.minorId = true;
    }

    // Fecha Nacimiento
    if (!minorDob) {
      errors.minorDob = "❌ Seleccione una fecha de nacimiento válida.";
    } else {
      const dobDate = new Date(minorDob);
      const hoy = new Date();
      if (dobDate > hoy) {
        errors.minorDob = "❌ La fecha de nacimiento no puede ser una fecha futura.";
      } else {
        let edad = hoy.getFullYear() - dobDate.getFullYear();
        const m = hoy.getMonth() - dobDate.getMonth();
        if (m < 0 || (m === 0 && hoy.getDate() < dobDate.getDate())) {
          edad--;
        }
        if (edad >= 18) {
          errors.minorDob = "❌ La persona registrada debe ser menor de 18 años.";
        } else {
          valids.minorDob = true;
        }
      }
    }

    // Nombre acompañante
    if (!validateNameFormat(adultName)) {
      errors.adultName = "❌ Ingrese un nombre válido para el acompañante (mínimo 5 letras, sin números).";
    } else {
      valids.adultName = true;
    }

    // RUN/Pasaporte acompañante
    const isAdultIdRut = validateRutFormat(adultId);
    const isAdultIdPass = validatePassportFormat(adultId);
    if (!isAdultIdRut && !isAdultIdPass) {
      errors.adultId = "❌ Documento del acompañante inválido. Use formato RUT (12.345.678-9) o Pasaporte (6-9 caracteres).";
    } else {
      valids.adultId = true;
    }

    // Tipo de movimiento
    if (!movementType) {
      errors.movementType = "❌ Seleccione el tipo de movimiento.";
    } else {
      valids.movementType = true;
    }

    setErrorsScreen4(errors);
    setValidScreen4(valids);

    if (Object.keys(errors).length > 0) {
      setMinorRegisterResult(null);
      return;
    }

    // Si todo es válido
    const folioNum = Math.floor(10000 + Math.random() * 90000);
    setMinorRegisterResult({
      success: true,
      msg: `✅ Menor registrado exitosamente para el movimiento de "${movementType}".`,
      folio: `#00${folioNum}`
    });
  };

  // --- ACCIÓN PANTALLA 5: VERIFICAR DOCUMENTO NOTARIAL ---
  const handleVerifyNotary = (e: React.FormEvent) => {
    e.preventDefault();

    const errors: {
      notaryFolio?: string;
      notaryMinorName?: string;
      notaryName?: string;
      notaryDate?: string;
    } = {};
    const valids: {
      notaryFolio?: boolean;
      notaryMinorName?: boolean;
      notaryName?: boolean;
      notaryDate?: boolean;
    } = {};

    // Folio notarial (Solo números, de 4 a 10 dígitos)
    const folioRegex = /^\d{4,10}$/;
    if (!folioRegex.test(notaryFolio.trim())) {
      errors.notaryFolio = "❌ El folio notarial debe contener entre 4 y 10 dígitos numéricos.";
    } else {
      valids.notaryFolio = true;
    }

    // Nombre menor
    if (!validateNameFormat(notaryMinorName)) {
      errors.notaryMinorName = "❌ Ingrese un nombre válido (mínimo 5 letras, sin números).";
    } else {
      valids.notaryMinorName = true;
    }

    // Nombre de notaría o notario
    const notaryNameRegex = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s°0-9]{5,}$/;
    if (!notaryNameRegex.test(notaryName.trim())) {
      errors.notaryName = "❌ Ingrese un nombre de notario o notaría válido.";
    } else {
      valids.notaryName = true;
    }

    // Fecha de documento
    if (!notaryDate) {
      errors.notaryDate = "❌ Seleccione la fecha del documento.";
    } else {
      const docDate = new Date(notaryDate);
      const hoy = new Date();
      const diezAnosAtras = new Date();
      diezAnosAtras.setFullYear(hoy.getFullYear() - 10);

      if (docDate > hoy) {
        errors.notaryDate = "❌ La fecha del documento no puede ser futura.";
      } else if (docDate < diezAnosAtras) {
        errors.notaryDate = "❌ El documento es demasiado antiguo para ser válido (más de 10 años).";
      } else {
        valids.notaryDate = true;
      }
    }

    setErrorsScreen5(errors);
    setValidScreen5(valids);

    if (Object.keys(errors).length > 0) {
      setNotaryResult(null);
      return;
    }

    // Lógica ficticia
    const isInvalid = notaryFolio.includes("0000") || notaryMinorName.toLowerCase().includes("vencido");
    if (!isInvalid) {
      setNotaryResult({
        success: true,
        msg: "✅ Autorización VÁLIDA — Documento notarial verificado con firma electrónica avanzada y notaría registrada vigente."
      });
    } else {
      setNotaryResult({
        success: false,
        msg: "❌ Autorización RECHAZADA o EXPIRADA — La fecha excede los 90 días reglamentarios o el folio no figura en la base de datos nacional."
      });
    }
  };

  // --- ACCIÓN PANTALLA 6: OLVIDÉ MI CONTRASEÑA ---
  const handleDigitChange = (index: number, val: string) => {
    // Solo números
    const cleanVal = val.replace(/[^0-9]/g, "");
    const newDigits = [...codeDigits];
    newDigits[index] = cleanVal.slice(-1);
    setCodeDigits(newDigits);

    // Auto-avance
    if (cleanVal !== "" && index < 3) {
      codeRefs[index + 1].current?.focus();
    }
  };

  const handleDigitKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && codeDigits[index] === "" && index > 0) {
      codeRefs[index - 1].current?.focus();
    }
  };

  const handleConfirmForgotPassword = (e: React.FormEvent) => {
    e.preventDefault();
    const fullCode = codeDigits.join("");

    if (fullCode.length < 4) {
      setForgotError("❌ Complete los 4 dígitos del código de verificación.");
      setForgotSuccess("");
      return;
    }

    if (fullCode !== "1234") {
      setForgotError("❌ Código incorrecto. Intente nuevamente.");
      setForgotSuccess("");
      return;
    }

    if (!newPassword.trim()) {
      setForgotError("❌ La nueva contraseña no puede estar vacía.");
      setForgotSuccess("");
      return;
    }

    if (newPassword !== confirmPassword) {
      setForgotError("❌ Las contraseñas no coinciden.");
      setForgotSuccess("");
      return;
    }

    setForgotError("");
    setForgotSuccess("✅ Contraseña actualizada exitosamente.");

    setTimeout(() => {
      resetAllForms();
      setScreen("login");
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-0 sm:p-4 text-slate-800">
      
      {/* Contenedor del celular simulado */}
      <div className="w-full max-w-[390px] min-h-[780px] sm:h-[844px] bg-[#f4f6f9] rounded-none sm:rounded-[36px] shadow-2xl relative overflow-hidden flex flex-col border-4 border-slate-950">
        
        {/* Barra de estado del teléfono */}
        <div className="bg-[#1a3a5c] text-white/80 text-[10px] px-6 pt-3 pb-1.5 flex justify-between items-center select-none font-mono shrink-0">
          <span>TransitBorder v2.6</span>
          <div className="w-20 h-4 bg-slate-950 rounded-full absolute left-1/2 -translate-x-1/2 top-1.5 flex items-center justify-center">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-900 block"></span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="px-1 py-0.2 bg-emerald-500 text-[8px] rounded text-white font-bold">PDI-ADUANA</span>
            <span>14:00</span>
          </div>
        </div>

        {/* Header Principal de la App */}
        {screen !== "login" && screen !== "forgot" && (
          <header className="bg-[#1a3a5c] text-white px-4 py-3 shadow-md flex items-center justify-between shrink-0 border-b border-blue-900/40">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-amber-400 fill-amber-400/20" />
              <div>
                <h1 className="font-bold text-xs tracking-wide text-white uppercase">TransitBorder</h1>
                <span className="text-[9px] text-slate-300 block leading-none">Aduanas y Control de Fronteras</span>
              </div>
            </div>
            
            {funcionario && (
              <div className="flex items-center gap-1.5 bg-white/10 px-2 py-1 rounded text-[10px]">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 block animate-pulse"></span>
                <span className="font-semibold text-slate-100 max-w-[80px] truncate">{funcionario.nombre}</span>
              </div>
            )}
          </header>
        )}

        {/* ÁREA DE PANTALLAS */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col justify-between">
          
          {/* ================= PANTALLA 1: INICIO DE SESIÓN ================= */}
          {screen === "login" && (
            <div className="flex-1 flex flex-col justify-between py-4">
              <div className="flex flex-col items-center text-center mt-6">
                <div className="w-20 h-20 bg-gradient-to-b from-[#1a3a5c] to-blue-900 rounded-2xl flex items-center justify-center shadow-md border-2 border-amber-400 mb-4">
                  <Shield className="w-10 h-10 text-amber-400 fill-amber-400/10" />
                </div>
                <h2 className="text-lg font-bold text-[#1a3a5c] tracking-tight">TransitBorder</h2>
                <p className="text-[11px] text-slate-500 max-w-[260px] mt-1 leading-normal">
                  Aplicación móvil para funcionarios de Aduanas Chile y Oficiales de la Policía de Investigaciones (PDI).
                </p>
              </div>

              <form onSubmit={handleLogin} className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200/80 space-y-4 my-4">
                <div className="text-center pb-2 border-b border-slate-100">
                  <span className="text-[10px] text-[#1a3a5c] font-bold tracking-wider uppercase">
                    ACCESO DE FUNCIONARIO
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
                    RUT o ID Funcionario
                  </label>
                  <div className="relative">
                    <User className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      className={`w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                        errorsLogin.rut ? "input-error" : validLogin.rut ? "input-valid" : ""
                      }`}
                      placeholder="Ej: 12.345.678-K"
                      value={rut}
                      onChange={(e) => {
                        setRut(e.target.value);
                        setErrorsLogin(prev => ({ ...prev, rut: undefined }));
                        setValidLogin(prev => ({ ...prev, rut: undefined }));
                      }}
                    />
                  </div>
                  {errorsLogin.rut && (
                    <span className="error-msg block mt-1 text-[11px] text-red-600 font-medium">{errorsLogin.rut}</span>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider block">
                    Contraseña
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400" />
                    <input
                      type="password"
                      className={`w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                        errorsLogin.password ? "input-error" : validLogin.password ? "input-valid" : ""
                      }`}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        setErrorsLogin(prev => ({ ...prev, password: undefined }));
                        setValidLogin(prev => ({ ...prev, password: undefined }));
                      }}
                    />
                  </div>
                  {errorsLogin.password && (
                    <span className="error-msg block mt-1 text-[11px] text-red-600 font-medium">{errorsLogin.password}</span>
                  )}
                </div>

                <button
                  type="submit"
                  id="btn-login-submit"
                  className="w-full bg-[#1a3a5c] hover:bg-[#122a44] text-white font-semibold py-2 px-4 rounded-lg text-xs shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer mt-1"
                >
                  <UserCheck className="w-4 h-4" />
                  Iniciar Sesión
                </button>
              </form>

              <div className="text-center">
                <button
                  type="button"
                  id="btn-forgot-password-trigger"
                  className="text-xs text-[#1a3a5c] hover:underline font-semibold"
                  onClick={() => setScreen("forgot")}
                >
                  ¿Olvidaste tu contraseña?
                </button>
                <div className="mt-6 text-[9px] text-slate-400 leading-normal max-w-[290px] mx-auto">
                  Atención: El ingreso no autorizado está penado por el Art. 2 de la Ley N° 21.459 de Delitos Informáticos en Chile.
                </div>
              </div>
            </div>
          )}


          {/* ================= PANTALLA 2: DASHBOARD PRINCIPAL ================= */}
          {screen === "dashboard" && (
            <div className="flex-1 flex flex-col space-y-4">
              
              {/* Tarjeta institucional de bienvenida */}
              <div className="bg-gradient-to-r from-[#1a3a5c] to-blue-900 text-white rounded-xl p-4 shadow relative overflow-hidden">
                <span className="text-[9px] font-bold tracking-widest text-slate-300 bg-white/10 px-2 py-0.5 rounded uppercase">
                  Estación Fronteriza Activa
                </span>
                <h3 className="text-sm font-bold mt-2">¡Hola, {funcionario?.nombre}!</h3>
                <p className="text-[11px] text-slate-200 mt-0.5 leading-relaxed">
                  Sistema de control integrado. Seleccione un procedimiento para comenzar el registro y validación digital.
                </p>
                <div className="mt-2.5 pt-2.5 border-t border-white/10 flex justify-between text-[10px] text-slate-300">
                  <span>RUT: {funcionario?.rut}</span>
                  <span className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 block animate-pulse"></span> Listo para operar
                  </span>
                </div>
              </div>

              <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                Procedimientos Operativos
              </div>

              {/* Botones de navegación principal */}
              <div className="grid grid-cols-1 gap-2.5">
                
                {/* 🪪 Validar Identidad */}
                <button
                  id="btn-nav-validate"
                  onClick={() => setScreen("validate")}
                  className="bg-white p-3.5 rounded-xl shadow-xs border border-slate-200/80 hover:border-blue-400 text-left flex items-center gap-3 transition-all active:scale-[0.99] cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-blue-50 text-[#1a3a5c] flex items-center justify-center shrink-0">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs">Validar Identidad de Personas</h4>
                    <p className="text-[10px] text-slate-400">Verificar cédulas RUT, pasaportes y vigencia.</p>
                  </div>
                </button>

                {/* 👶 Registrar Menor de Edad */}
                <button
                  id="btn-nav-minor"
                  onClick={() => setScreen("minor")}
                  className="bg-white p-3.5 rounded-xl shadow-xs border border-slate-200/80 hover:border-emerald-400 text-left flex items-center gap-3 transition-all active:scale-[0.99] cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                    <Baby className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs">Registrar Menor de Edad</h4>
                    <p className="text-[10px] text-slate-400">Registro de salidas e ingresos de menores de 18 años.</p>
                  </div>
                </button>

                {/* 📄 Verificar Documento Notarial */}
                <button
                  id="btn-nav-notary"
                  onClick={() => setScreen("notary")}
                  className="bg-white p-3.5 rounded-xl shadow-xs border border-slate-200/80 hover:border-purple-400 text-left flex items-center gap-3 transition-all active:scale-[0.99] cursor-pointer"
                >
                  <div className="w-10 h-10 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-800 text-xs">Verificar Documento Notarial</h4>
                    <p className="text-[10px] text-slate-400">Comprobar autorizaciones notariales de viaje.</p>
                  </div>
                </button>

              </div>

              {/* Botón de Cerrar Sesión del Funcionario */}
              <div className="pt-4 border-t border-slate-200/60">
                <button
                  onClick={handleLogout}
                  className="w-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all border border-slate-300 cursor-pointer"
                >
                  <LogOut className="w-4 h-4 text-slate-500" />
                  Cerrar Sesión del Funcionario
                </button>
              </div>
            </div>
          )}


          {/* ================= PANTALLA 3: VALIDAR IDENTIDAD DE PERSONAS ================= */}
          {screen === "validate" && (
            <div className="flex-1 flex flex-col space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                <button
                  onClick={() => {
                    setScreen("dashboard");
                    setValidationResult(null);
                    setErrorsScreen3({});
                    setValidScreen3({});
                  }}
                  className="p-1 hover:bg-slate-200 rounded-full text-[#1a3a5c] transition-all"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-xs font-bold text-[#1a3a5c] uppercase tracking-wider">Validar Identidad</h2>
                  <p className="text-[9px] text-slate-500">Comprobar vigencia de cédula de identidad o pasaporte</p>
                </div>
              </div>

              <form onSubmit={handleVerifyIdentity} className="bg-white p-4 rounded-xl border border-slate-200/80 space-y-3 shadow-xs">
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Tipo de Documento</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]"
                    value={docType}
                    onChange={(e) => {
                      setDocType(e.target.value);
                      setDocNumber("");
                      setErrorsScreen3(prev => ({ ...prev, docNumber: undefined }));
                      setValidScreen3(prev => ({ ...prev, docNumber: undefined }));
                    }}
                  >
                    <option value="Cédula de Identidad">Cédula de Identidad (RUT)</option>
                    <option value="Pasaporte">Pasaporte</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Número de Documento</label>
                  <input
                    type="text"
                    className={`w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                      errorsScreen3.docNumber ? "input-error" : validScreen3.docNumber ? "input-valid" : ""
                    }`}
                    placeholder={docType === "Cédula de Identidad" ? "Ej: 12.345.678-9" : "Ej: G3829021"}
                    value={docNumber}
                    onChange={(e) => {
                      setDocNumber(e.target.value);
                      setErrorsScreen3(prev => ({ ...prev, docNumber: undefined }));
                      setValidScreen3(prev => ({ ...prev, docNumber: undefined }));
                    }}
                  />
                  {errorsScreen3.docNumber && (
                    <span className="error-msg">{errorsScreen3.docNumber}</span>
                  )}
                </div>

                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Nombre Completo del Pasajero</label>
                  <input
                    type="text"
                    className={`w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                      errorsScreen3.passengerName ? "input-error" : validScreen3.passengerName ? "input-valid" : ""
                    }`}
                    placeholder="Ej: Juan Carlos Pérez"
                    value={passengerName}
                    onChange={(e) => {
                      setPassengerName(e.target.value);
                      setErrorsScreen3(prev => ({ ...prev, passengerName: undefined }));
                      setValidScreen3(prev => ({ ...prev, passengerName: undefined }));
                    }}
                  />
                  {errorsScreen3.passengerName && (
                    <span className="error-msg">{errorsScreen3.passengerName}</span>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#1a3a5c] text-white font-semibold py-2 px-4 rounded text-xs hover:bg-[#122a44] transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <UserCheck className="w-4 h-4" />
                  Verificar Documento
                </button>
              </form>

              {validationResult && (
                <div className={`p-3.5 rounded-xl border ${
                  validationResult.success ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"
                }`}>
                  <div className="flex items-start gap-2">
                    {validationResult.success ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                    )}
                    <p className="text-xs font-medium leading-normal">{validationResult.msg}</p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setScreen("dashboard");
                  setValidationResult(null);
                  setErrorsScreen3({});
                  setValidScreen3({});
                }}
                className="w-full bg-transparent border border-[#1a3a5c] text-[#1a3a5c] font-semibold py-2 rounded text-xs hover:bg-slate-100 transition-all cursor-pointer"
              >
                Volver al Menú
              </button>
            </div>
          )}


          {/* ================= PANTALLA 4: REGISTRAR MENOR DE EDAD ================= */}
          {screen === "minor" && (
            <div className="flex-1 flex flex-col space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                <button
                  onClick={() => {
                    setScreen("dashboard");
                    setMinorRegisterResult(null);
                    setErrorsScreen4({});
                    setValidScreen4({});
                  }}
                  className="p-1 hover:bg-slate-200 rounded-full text-[#1a3a5c] transition-all"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-xs font-bold text-[#1a3a5c] uppercase tracking-wider">Registrar Menor de Edad</h2>
                  <p className="text-[9px] text-slate-500">Módulo de control para menores de 18 años</p>
                </div>
              </div>

              <form onSubmit={handleRegisterMinor} className="bg-white p-4 rounded-xl border border-slate-200 space-y-2.5 shadow-xs">
                
                {/* Nombre Menor */}
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-0.5">Nombre Completo del Menor</label>
                  <input
                    type="text"
                    className={`w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                      errorsScreen4.minorName ? "input-error" : validScreen4.minorName ? "input-valid" : ""
                    }`}
                    placeholder="Ej: Sofia Valentina Ruiz"
                    value={minorName}
                    onChange={(e) => {
                      setMinorName(e.target.value);
                      setErrorsScreen4(prev => ({ ...prev, minorName: undefined }));
                      setValidScreen4(prev => ({ ...prev, minorName: undefined }));
                    }}
                  />
                  {errorsScreen4.minorName && (
                    <span className="error-msg">{errorsScreen4.minorName}</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {/* RUN / Pasaporte Menor */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 uppercase block mb-0.5">RUN / Pasaporte</label>
                    <input
                      type="text"
                      className={`w-full bg-slate-50 border border-slate-300 rounded px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                        errorsScreen4.minorId ? "input-error" : validScreen4.minorId ? "input-valid" : ""
                      }`}
                      placeholder="Ej: 24.120.392-1"
                      value={minorId}
                      onChange={(e) => {
                        setMinorId(e.target.value);
                        setErrorsScreen4(prev => ({ ...prev, minorId: undefined }));
                        setValidScreen4(prev => ({ ...prev, minorId: undefined }));
                      }}
                    />
                    {errorsScreen4.minorId && (
                      <span className="error-msg">{errorsScreen4.minorId}</span>
                    )}
                  </div>

                  {/* Fecha Nacimiento */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 uppercase block mb-0.5">Fecha Nacimiento</label>
                    <input
                      type="date"
                      className={`w-full bg-slate-50 border border-slate-300 rounded px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                        errorsScreen4.minorDob ? "input-error" : validScreen4.minorDob ? "input-valid" : ""
                      }`}
                      value={minorDob}
                      onChange={(e) => {
                        setMinorDob(e.target.value);
                        setErrorsScreen4(prev => ({ ...prev, minorDob: undefined }));
                        setValidScreen4(prev => ({ ...prev, minorDob: undefined }));
                      }}
                    />
                    {errorsScreen4.minorDob && (
                      <span className="error-msg">{errorsScreen4.minorDob}</span>
                    )}
                  </div>
                </div>

                {/* Nombre Acompañante */}
                <div className="border-t border-slate-100 pt-2">
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-0.5">Nombre Acompañante Adulto</label>
                  <input
                    type="text"
                    className={`w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                      errorsScreen4.adultName ? "input-error" : validScreen4.adultName ? "input-valid" : ""
                    }`}
                    placeholder="Ej: Andrés Ruiz Castro"
                    value={adultName}
                    onChange={(e) => {
                      setAdultName(e.target.value);
                      setErrorsScreen4(prev => ({ ...prev, adultName: undefined }));
                      setValidScreen4(prev => ({ ...prev, adultName: undefined }));
                    }}
                  />
                  {errorsScreen4.adultName && (
                    <span className="error-msg">{errorsScreen4.adultName}</span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2">
                  {/* RUN / Pasaporte Acompañante */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 uppercase block mb-0.5">RUN / Pasaporte</label>
                    <input
                      type="text"
                      className={`w-full bg-slate-50 border border-slate-300 rounded px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                        errorsScreen4.adultId ? "input-error" : validScreen4.adultId ? "input-valid" : ""
                      }`}
                      placeholder="Ej: 14.120.948-4"
                      value={adultId}
                      onChange={(e) => {
                        setAdultId(e.target.value);
                        setErrorsScreen4(prev => ({ ...prev, adultId: undefined }));
                        setValidScreen4(prev => ({ ...prev, adultId: undefined }));
                      }}
                    />
                    {errorsScreen4.adultId && (
                      <span className="error-msg">{errorsScreen4.adultId}</span>
                    )}
                  </div>

                  {/* Tipo de movimiento */}
                  <div>
                    <label className="text-[10px] font-bold text-slate-600 uppercase block mb-0.5">Tipo Movimiento</label>
                    <select
                      className={`w-full bg-slate-50 border border-slate-300 rounded px-2 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                        errorsScreen4.movementType ? "input-error" : validScreen4.movementType ? "input-valid" : ""
                      }`}
                      value={movementType}
                      onChange={(e) => {
                        setMovementType(e.target.value);
                        setErrorsScreen4(prev => ({ ...prev, movementType: undefined }));
                        setValidScreen4(prev => ({ ...prev, movementType: undefined }));
                      }}
                    >
                      <option value="Salida del país">🛫 Salida del país</option>
                      <option value="Ingreso al país">🛬 Ingreso al país</option>
                    </select>
                    {errorsScreen4.movementType && (
                      <span className="error-msg">{errorsScreen4.movementType}</span>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#1a3a5c] text-white font-semibold py-2 px-4 rounded text-xs hover:bg-[#122a44] transition-all cursor-pointer flex items-center justify-center gap-1.5 mt-1"
                >
                  <Baby className="w-4 h-4" />
                  Registrar Tránsito de Menor
                </button>
              </form>

              {minorRegisterResult && (
                <div className={`p-3 rounded-xl border ${
                  minorRegisterResult.success ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"
                }`}>
                  <div className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold">{minorRegisterResult.msg}</p>
                      {minorRegisterResult.folio && (
                        <span className="inline-block mt-1 bg-emerald-600 text-white font-mono text-[10px] font-bold px-1.5 py-0.2 rounded">
                          Folio: {minorRegisterResult.folio}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setScreen("dashboard");
                  setMinorRegisterResult(null);
                  setErrorsScreen4({});
                  setValidScreen4({});
                }}
                className="w-full bg-transparent border border-[#1a3a5c] text-[#1a3a5c] font-semibold py-2 rounded text-xs hover:bg-slate-100 transition-all cursor-pointer"
              >
                Volver al Menú
              </button>
            </div>
          )}


          {/* ================= PANTALLA 5: VERIFICAR DOCUMENTO NOTARIAL ================= */}
          {screen === "notary" && (
            <div className="flex-1 flex flex-col space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                <button
                  onClick={() => {
                    setScreen("dashboard");
                    setNotaryResult(null);
                    setErrorsScreen5({});
                    setValidScreen5({});
                  }}
                  className="p-1 hover:bg-slate-200 rounded-full text-[#1a3a5c] transition-all"
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div>
                  <h2 className="text-xs font-bold text-[#1a3a5c] uppercase tracking-wider">Verificar Documento Notarial</h2>
                  <p className="text-[9px] text-slate-500">Validar salvoconductos y escrituras notariales</p>
                </div>
              </div>

              <form onSubmit={handleVerifyNotary} className="bg-white p-4 rounded-xl border border-slate-200 space-y-3 shadow-xs">
                
                {/* Folio */}
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Número de Escritura o Folio</label>
                  <input
                    type="text"
                    className={`w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                      errorsScreen5.notaryFolio ? "input-error" : validScreen5.notaryFolio ? "input-valid" : ""
                    }`}
                    placeholder="Ej: 1049"
                    value={notaryFolio}
                    onChange={(e) => {
                      setNotaryFolio(e.target.value);
                      setErrorsScreen5(prev => ({ ...prev, notaryFolio: undefined }));
                      setValidScreen5(prev => ({ ...prev, notaryFolio: undefined }));
                    }}
                  />
                  {errorsScreen5.notaryFolio && (
                    <span className="error-msg">{errorsScreen5.notaryFolio}</span>
                  )}
                </div>

                {/* Nombre Menor */}
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Nombre del Menor</label>
                  <input
                    type="text"
                    className={`w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                      errorsScreen5.notaryMinorName ? "input-error" : validScreen5.notaryMinorName ? "input-valid" : ""
                    }`}
                    placeholder="Ej: Sofia Valentina Ruiz"
                    value={notaryMinorName}
                    onChange={(e) => {
                      setNotaryMinorName(e.target.value);
                      setErrorsScreen5(prev => ({ ...prev, notaryMinorName: undefined }));
                      setValidScreen5(prev => ({ ...prev, notaryMinorName: undefined }));
                    }}
                  />
                  {errorsScreen5.notaryMinorName && (
                    <span className="error-msg">{errorsScreen5.notaryMinorName}</span>
                  )}
                </div>

                {/* Notaría o Notario */}
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Nombre del Notario o Notaría</label>
                  <input
                    type="text"
                    className={`w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                      errorsScreen5.notaryName ? "input-error" : validScreen5.notaryName ? "input-valid" : ""
                    }`}
                    placeholder="Ej: Notaría Aliro Veloso - Santiago o Notaría N° 12"
                    value={notaryName}
                    onChange={(e) => {
                      setNotaryName(e.target.value);
                      setErrorsScreen5(prev => ({ ...prev, notaryName: undefined }));
                      setValidScreen5(prev => ({ ...prev, notaryName: undefined }));
                    }}
                  />
                  {errorsScreen5.notaryName && (
                    <span className="error-msg">{errorsScreen5.notaryName}</span>
                  )}
                </div>

                {/* Fecha Firma */}
                <div>
                  <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Fecha de Firma</label>
                  <input
                    type="date"
                    className={`w-full bg-slate-50 border border-slate-300 rounded px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] ${
                      errorsScreen5.notaryDate ? "input-error" : validScreen5.notaryDate ? "input-valid" : ""
                    }`}
                    value={notaryDate}
                    onChange={(e) => {
                      setNotaryDate(e.target.value);
                      setErrorsScreen5(prev => ({ ...prev, notaryDate: undefined }));
                      setValidScreen5(prev => ({ ...prev, notaryDate: undefined }));
                    }}
                  />
                  {errorsScreen5.notaryDate && (
                    <span className="error-msg">{errorsScreen5.notaryDate}</span>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full bg-[#1a3a5c] text-white font-semibold py-2 px-4 rounded text-xs hover:bg-[#122a44] transition-all cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <FileCheck className="w-4 h-4" />
                  Verificar Autorización
                </button>
              </form>

              {notaryResult && (
                <div className={`p-3 rounded-xl border ${
                  notaryResult.success ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-red-50 border-red-200 text-red-800"
                }`}>
                  <div className="flex items-start gap-2">
                    {notaryResult.success ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    ) : (
                      <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                    )}
                    <p className="text-xs font-medium leading-normal">{notaryResult.msg}</p>
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setScreen("dashboard");
                  setNotaryResult(null);
                  setErrorsScreen5({});
                  setValidScreen5({});
                }}
                className="w-full bg-transparent border border-[#1a3a5c] text-[#1a3a5c] font-semibold py-2 rounded text-xs hover:bg-slate-100 transition-all cursor-pointer"
              >
                Volver al Menú
              </button>
            </div>
          )}


          {/* ================= PANTALLA 6: OLVIDÉ MI CONTRASEÑA ================= */}
          {screen === "forgot" && (
            <div className="flex-1 flex flex-col justify-between py-2">
              <div className="space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-slate-200">
                  <button
                    onClick={() => {
                      setScreen("login");
                      setForgotError("");
                      setForgotSuccess("");
                    }}
                    className="p-1 hover:bg-slate-200 rounded-full text-[#1a3a5c] transition-all"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <div>
                    <h2 className="text-xs font-bold text-[#1a3a5c] uppercase tracking-wider">Olvidé mi contraseña</h2>
                    <p className="text-[9px] text-slate-500">Módulo de recuperación de cuenta oficial</p>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-center space-y-1">
                  <span className="text-[11px] font-bold text-[#1a3a5c] uppercase tracking-wide block">Código de Verificación</span>
                  <p className="text-[11px] text-slate-600 leading-normal">
                    Ingrese el código de 4 dígitos que hemos enviado al correo <strong className="text-blue-900 font-bold select-all">funcionario@aduanas.cl</strong> para continuar:
                  </p>
                </div>

                <form onSubmit={handleConfirmForgotPassword} className="space-y-4 bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
                  
                  {forgotError && (
                    <div className="p-2.5 bg-red-50 border border-red-200 text-red-600 rounded-lg text-xs flex items-start gap-1.5">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{forgotError}</span>
                    </div>
                  )}

                  {forgotSuccess && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-lg text-xs flex items-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{forgotSuccess}</span>
                    </div>
                  )}

                  {/* 4 dígitos del código */}
                  <div className="space-y-1.5 text-center">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Código de 4 dígitos (Demo: 1234)</label>
                    <div className="flex justify-center gap-2.5">
                      {codeDigits.map((digit, index) => (
                        <input
                          key={index}
                          ref={codeRefs[index]}
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={1}
                          className="w-12 h-14 text-center text-xl font-bold bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1a3a5c] focus:bg-white text-slate-850"
                          value={digit}
                          onChange={(e) => handleDigitChange(index, e.target.value)}
                          onKeyDown={(e) => handleDigitKeyDown(index, e)}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Nueva Contraseña */}
                  <div className="space-y-2 pt-2 border-t border-slate-100">
                    <div>
                      <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Digite su nueva contraseña</label>
                      <div className="relative">
                        <Lock className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400" />
                        <input
                          type="password"
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]"
                          placeholder="Mínimo 6 caracteres"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-slate-600 uppercase block mb-1">Vuelva a digitar su nueva contraseña</label>
                      <div className="relative">
                        <Lock className="absolute left-2.5 top-2.5 w-4 h-4 text-slate-400" />
                        <input
                          type="password"
                          className="w-full bg-slate-50 border border-slate-300 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1a3a5c]"
                          placeholder="Confirmar contraseña"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    id="btn-confirm-forgot"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-4 rounded-lg text-xs shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer mt-2"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    Confirmar nueva contraseña 🔒
                  </button>
                </form>
              </div>

              <button
                type="button"
                id="btn-back-forgot"
                onClick={() => {
                  setScreen("login");
                  setForgotError("");
                  setForgotSuccess("");
                }}
                className="w-full bg-transparent border border-slate-300 text-slate-600 font-semibold py-2 rounded text-xs hover:bg-slate-100 transition-all cursor-pointer mt-4"
              >
                Volver ✕
              </button>
            </div>
          )}

        </div>

        {/* Pie de página con indicador de sistema integrado */}
        <div className="bg-slate-100 border-t border-slate-200 py-2.5 text-center shrink-0 flex items-center justify-center gap-1.5 select-none text-[10px] text-slate-500">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
          <span className="font-medium tracking-wide">RED INTRANET GOBIERNO CHILE</span>
        </div>

      </div>
    </div>
  );
}
