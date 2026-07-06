import { useState } from 'react';
import { useAuthStore } from '../authStore.js';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const DEPARTAMENTOS_GUATEMALA = [
  'Guatemala', 'Sacatepéquez', 'Chimaltenango', 'El Progreso',
  'Escuintla', 'Santa Rosa', 'Sololá', 'Totonicapán',
  'Quetzaltenango', 'Suchitepéquez', 'Retalhuleu', 'San Marcos',
  'Huehuetenango', 'Quiché', 'Baja Verapaz', 'Alta Verapaz',
  'Petén', 'Izabal', 'Zacapa', 'Chiquimula',
  'Jalapa', 'Jutiapa'
];

export const RegisterForm = ({ onSwitch, darkMode }) => {
    const registerUser = useAuthStore((state) => state.register);
    const loginUser = useAuthStore((state) => state.login);
    const saveKycProfile = useAuthStore((state) => state.saveKycProfile);
    const loading = useAuthStore((state) => state.loading);
    const error = useAuthStore((state) => state.error);
    
    const [step, setStep] = useState(1);
    const [showPassword, setShowPassword] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const {
        register,
        handleSubmit,
        trigger,
        formState: { errors },
    } = useForm({
        defaultValues: {
            address: { department: 'Guatemala', zone: 1 },
            gender: 'M',
            incomeSource: 'EMPLEO'
        }
    });

    const onSubmit = async (data) => {
        setIsSubmitting(true);
        
        try {
            // 1. Preparar credenciales para Auth Service
            const formData = new FormData();
            formData.append("name", data.name);
            formData.append("surname", data.surname);
            formData.append("username", data.username);
            formData.append("email", data.email);
            formData.append("password", data.password);
            formData.append("phone", data.phone);

            // 2. Registrar en Auth Service (PostgreSQL)
            const registerRes = await registerUser(formData);
            if (!registerRes.success) {
                setIsSubmitting(false);
                return;
            }

            // 3. Auto-Login para obtener el token
            const loginRes = await loginUser({ 
                emailOrUsername: data.email, 
                password: data.password 
            });
            if (!loginRes.success) {
                setIsSubmitting(false);
                toast.error("Registro exitoso, pero falló el auto-login.");
                onSwitch(); // Volver al login
                return;
            }

            // 4. Preparar datos KYC para el Backend del Usuario (MongoDB)
            const kycData = {
                name: data.name,
                lastName: data.surname,
                dpi: data.dpi,
                nit: data.nit,
                dateOfBirth: data.dateOfBirth,
                gender: data.gender,
                phone: data.phone,
                address: {
                    street: data.address.street,
                    zone: parseInt(data.address.zone),
                    municipality: data.address.municipality,
                    department: data.address.department
                },
                occupation: data.occupation,
                monthlyIncome: parseFloat(data.monthlyIncome),
                incomeSource: data.incomeSource
            };

            // 5. Guardar perfil KYC completo
            const kycRes = await saveKycProfile(kycData);
            if (kycRes.success) {
                toast.success("¡Cuenta creada y expediente KYC completado exitosamente!");
                // No necesitamos onSwitch porque el store ya actualizó isAuthenticated = true
            } else {
                setIsSubmitting(false);
                toast.error("Cuenta creada, pero faltaron datos KYC. Puedes actualizarlos luego.");
            }
        } catch (err) {
            console.error(err);
            setIsSubmitting(false);
        }
    };

    const handleNextStep = async () => {
        let fieldsToValidate = [];
        if (step === 1) fieldsToValidate = ['name', 'surname', 'username', 'email', 'phone', 'password'];
        else if (step === 2) fieldsToValidate = ['dpi', 'nit', 'dateOfBirth'];
        else if (step === 3) fieldsToValidate = ['address.street', 'address.zone', 'address.municipality'];

        const isStepValid = await trigger(fieldsToValidate);
        if (isStepValid) setStep(step + 1);
    };

    const handlePrevStep = () => setStep(step - 1);

    const inputBase = `
        w-full px-3 py-2 text-[11px] rounded-lg border outline-none transition-all duration-200
        ${darkMode
            ? 'bg-[#0B1C2C] border-[#1B4F72] text-[#EAF2F8] placeholder-[#A9CCE3]/50 focus:border-[#5DADE2] focus:ring-1 focus:ring-[#5DADE2]/30'
            : 'bg-[#F4F7FB] border-[#D6EAF8] text-[#0A2540] placeholder-[#5D6D7E]/50 focus:border-[#5DADE2] focus:ring-1 focus:ring-[#5DADE2]/30'
        }
    `;
    const labelBase = `block text-[9px] font-semibold uppercase tracking-widest mb-1 ${darkMode ? 'text-[#A9CCE3]' : 'text-[#5D6D7E]'}`;
    const errorMsg = (msg) => <p className="mt-0.5 text-[9px] text-red-500">{msg}</p>;

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            
            {/* Steps Indicator */}
            <div className="flex justify-between items-center mb-4 px-2">
                {[1, 2, 3, 4].map((s) => (
                    <div key={s} className={`h-1.5 flex-1 mx-1 rounded-full ${s <= step ? (darkMode ? 'bg-[#5DADE2]' : 'bg-[#1F4E79]') : (darkMode ? 'bg-[#1B4F72]' : 'bg-[#D6EAF8]')}`} />
                ))}
            </div>

            <div className="max-h-[50vh] overflow-y-auto pr-2 custom-scrollbar space-y-3">
                {step === 1 && (
                    <div className="space-y-3 animate-fadeIn">
                        <h3 className={`text-xs font-bold uppercase mb-2 ${darkMode ? 'text-white' : 'text-[#1F4E79]'}`}>1. Credenciales de Acceso</h3>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className={labelBase}>Nombre</label>
                                <input type="text" placeholder="Juan" className={inputBase} {...register("name", { required: "Requerido" })} />
                                {errors.name && errorMsg(errors.name.message)}
                            </div>
                            <div>
                                <label className={labelBase}>Apellido</label>
                                <input type="text" placeholder="Pérez" className={inputBase} {...register("surname", { required: "Requerido" })} />
                                {errors.surname && errorMsg(errors.surname.message)}
                            </div>
                        </div>
                        <div>
                            <label className={labelBase}>Usuario</label>
                            <input type="text" placeholder="juanperez" className={inputBase} {...register("username", { required: "Requerido" })} />
                            {errors.username && errorMsg(errors.username.message)}
                        </div>
                        <div>
                            <label className={labelBase}>Correo Electrónico</label>
                            <input type="email" placeholder="correo@ejemplo.com" className={inputBase} {...register("email", { required: "Requerido", pattern: { value: /^\S+@\S+$/i, message: "Inválido" }})} />
                            {errors.email && errorMsg(errors.email.message)}
                        </div>
                        <div>
                            <label className={labelBase}>Teléfono (8 dígitos)</label>
                            <input type="text" placeholder="12345678" className={inputBase} {...register("phone", { required: "Requerido", minLength: { value: 8, message: "Mínimo 8 dígitos" }})} />
                            {errors.phone && errorMsg(errors.phone.message)}
                        </div>
                        <div>
                            <label className={labelBase}>Contraseña</label>
                            <div className="relative">
                                <input type={showPassword ? "text" : "password"} placeholder="••••••••" className={`${inputBase} pr-10`} {...register("password", { required: "Requerido", minLength: { value: 8, message: "Mínimo 8 caracteres" }})} />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className={`absolute right-3 top-1/2 -translate-y-1/2 transition-colors ${darkMode ? 'text-[#A9CCE3] hover:text-[#5DADE2]' : 'text-[#5D6D7E] hover:text-[#1F4E79]'}`}>
                                    {showPassword ? "Ocultar" : "Mostrar"}
                                </button>
                            </div>
                            {errors.password && errorMsg(errors.password.message)}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div className="space-y-3 animate-fadeIn">
                        <h3 className={`text-xs font-bold uppercase mb-2 ${darkMode ? 'text-white' : 'text-[#1F4E79]'}`}>2. Datos Personales</h3>
                        <div>
                            <label className={labelBase}>DPI (13 dígitos)</label>
                            <input type="text" placeholder="1234567890123" className={inputBase} {...register("dpi", { required: "Requerido", pattern: { value: /^\d{13}$/, message: "Deben ser 13 dígitos" }})} />
                            {errors.dpi && errorMsg(errors.dpi.message)}
                        </div>
                        <div>
                            <label className={labelBase}>NIT</label>
                            <input type="text" placeholder="123456-7" className={inputBase} {...register("nit", { required: "Requerido" })} />
                            {errors.nit && errorMsg(errors.nit.message)}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className={labelBase}>Fecha de Nacimiento</label>
                                <input type="date" className={inputBase} {...register("dateOfBirth", { required: "Requerido" })} />
                                {errors.dateOfBirth && errorMsg(errors.dateOfBirth.message)}
                            </div>
                            <div>
                                <label className={labelBase}>Género</label>
                                <select className={inputBase} {...register("gender")}>
                                    <option value="M">Masculino</option>
                                    <option value="F">Femenino</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div className="space-y-3 animate-fadeIn">
                        <h3 className={`text-xs font-bold uppercase mb-2 ${darkMode ? 'text-white' : 'text-[#1F4E79]'}`}>3. Dirección de Residencia</h3>
                        <div>
                            <label className={labelBase}>Dirección / Calle / Avenida</label>
                            <input type="text" placeholder="4ta Calle 1-23" className={inputBase} {...register("address.street", { required: "Requerido" })} />
                            {errors.address?.street && errorMsg(errors.address.street.message)}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className={labelBase}>Zona</label>
                                <input type="number" min="1" max="25" placeholder="1" className={inputBase} {...register("address.zone", { required: "Requerido" })} />
                                {errors.address?.zone && errorMsg(errors.address.zone.message)}
                            </div>
                            <div>
                                <label className={labelBase}>Departamento</label>
                                <select className={inputBase} {...register("address.department")}>
                                    {DEPARTAMENTOS_GUATEMALA.map(d => <option key={d} value={d}>{d}</option>)}
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className={labelBase}>Municipio</label>
                            <input type="text" placeholder="Ciudad de Guatemala" className={inputBase} {...register("address.municipality", { required: "Requerido" })} />
                            {errors.address?.municipality && errorMsg(errors.address.municipality.message)}
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div className="space-y-3 animate-fadeIn">
                        <h3 className={`text-xs font-bold uppercase mb-2 ${darkMode ? 'text-white' : 'text-[#1F4E79]'}`}>4. Perfil Financiero</h3>
                        <div>
                            <label className={labelBase}>Ocupación / Profesión</label>
                            <input type="text" placeholder="Ingeniero en Sistemas" className={inputBase} {...register("occupation", { required: "Requerido" })} />
                            {errors.occupation && errorMsg(errors.occupation.message)}
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className={labelBase}>Ingreso Mensual (Q)</label>
                                <input type="number" min="0" placeholder="5000" className={inputBase} {...register("monthlyIncome", { required: "Requerido" })} />
                                {errors.monthlyIncome && errorMsg(errors.monthlyIncome.message)}
                            </div>
                            <div>
                                <label className={labelBase}>Fuente de Ingreso</label>
                                <select className={inputBase} {...register("incomeSource")}>
                                    <option value="EMPLEO">Empleo Asalariado</option>
                                    <option value="NEGOCIO_PROPIO">Negocio Propio</option>
                                    <option value="REMESAS">Remesas</option>
                                    <option value="INVERSIONES">Inversiones</option>
                                    <option value="PENSIÓN">Pensión</option>
                                    <option value="OTRO">Otro</option>
                                </select>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {error && (
                <div className={`flex items-start gap-2.5 text-[10px] p-2 rounded-md border ${
                    darkMode ? 'bg-[#EC7063]/10 border-[#EC7063]/30 text-[#EC7063]' : 'bg-[#E74C3C]/8 border-[#E74C3C]/20 text-[#E74C3C]'
                }`}>{error}</div>
            )}

            <div className="pt-2 flex justify-between gap-2">
                {step > 1 ? (
                    <button type="button" onClick={handlePrevStep} disabled={isSubmitting} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${darkMode ? 'border-[#1B4F72] text-[#A9CCE3] hover:bg-[#1B4F72]/50' : 'border-[#D6EAF8] text-[#1F4E79] hover:bg-[#F4F7FB]'}`}>Atrás</button>
                ) : (
                    <button type="button" onClick={onSwitch} disabled={isSubmitting} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all border ${darkMode ? 'border-[#1B4F72] text-[#A9CCE3] hover:bg-[#1B4F72]/50' : 'border-[#D6EAF8] text-[#1F4E79] hover:bg-[#F4F7FB]'}`}>Cancelar</button>
                )}

                {step < 4 ? (
                    <button type="button" onClick={handleNextStep} disabled={isSubmitting} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${darkMode ? 'bg-[#5DADE2] text-[#0B1C2C] hover:bg-[#85C1E9]' : 'bg-[#1F4E79] text-white hover:bg-[#5DADE2]'}`}>Siguiente</button>
                ) : (
                    <button type="submit" disabled={isSubmitting || loading} className={`flex-1 py-2 rounded-lg text-xs font-bold transition-all ${darkMode ? 'bg-[#5DADE2] text-[#0B1C2C] hover:bg-[#85C1E9]' : 'bg-[#1F4E79] text-white hover:bg-[#5DADE2]'} disabled:opacity-50`}>
                        {isSubmitting ? 'Procesando...' : 'Finalizar Registro'}
                    </button>
                )}
            </div>
        </form>
    );
};
