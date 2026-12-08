import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { authApi } from "../../api/authApi";
import { districtApi } from "../../api/districtApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import { useAuth } from "../../hooks/useAuth";
import { ROLE_HOME } from "../../utils/roleRoutes";
import type { District } from "../../types/district.types";
import type { LandTenureType } from "../../types/enums";
import "./auth.css";

// Form state is all strings because that's what <input> produces. Numbers and
// nulls are converted once, at submit time, so each input stays simple.
interface FormState {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    idNumber: string;
    dateOfBirth: string;
    districtId: string;
    ward: string;
    address: string;
    latitude: string;
    longitude: string;
    landTenure: LandTenureType;
    farmSizeHectares: string;
}

const INITIAL_FORM: FormState = {
    fullName: "",
    email: "",
    password: "",
    phone: "",
    idNumber: "",
    dateOfBirth: "",
    districtId: "",
    ward: "",
    address: "",
    latitude: "",
    longitude: "",
    landTenure: "Owned",
    farmSizeHectares: "",
};

// Labels for display. The values must match the backend enum names exactly.
const TENURE_OPTIONS: { value: LandTenureType; label: string }[] = [
    { value: "Owned", label: "Owned" },
    { value: "PermissionToOccupy", label: "Permission to Occupy (PTO)" },
    { value: "Leased", label: "Leased" },
];

export default function RegisterFarmerPage() {
    const { login } = useAuth();
    const navigate = useNavigate();

    const [form, setForm] = useState<FormState>(INITIAL_FORM);
    const [districts, setDistricts] = useState<District[]>([]);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        // The cancelled flag prevents a state update after the component has gone.
        // StrictMode mounts effects twice in development, so this matters here.
        let cancelled = false;

        districtApi
            .getAll()
            .then((data) => {
                if (!cancelled) setDistricts(data);
            })
            .catch((err) => {
                if (!cancelled) setError(getErrorMessage(err));
            });

        return () => {
            cancelled = true;
        };
    }, []);

    // One handler for every field: the input's `name` attribute says which
    // property of the form to update. Saves writing 13 separate handlers.
    const handleChange = (
        e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            const auth = await authApi.registerFarmer({
                email: form.email,
                password: form.password,
                fullName: form.fullName,
                phone: form.phone,
                idNumber: form.idNumber,
                dateOfBirth: form.dateOfBirth,
                districtId: Number(form.districtId),
                ward: form.ward,
                address: form.address,
                // Empty optional fields become null. Number("") would be 0, and
                // 0,0 is a real place in the ocean, not "no location".
                latitude: form.latitude === "" ? null : Number(form.latitude),
                longitude: form.longitude === "" ? null : Number(form.longitude),
                landTenure: form.landTenure,
                farmSizeHectares: Number(form.farmSizeHectares),
            });

            // The register endpoint returns a token, so the farmer is logged in
            // immediately and doesn't have to sign in again.
            login(auth);
            navigate(ROLE_HOME[auth.role], { replace: true });
        } catch (err) {
            setError(getErrorMessage(err));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className= "auth-page" >
        <div className="auth-card wide" >
            <h1>Farmer Registration </h1>
                < p className = "auth-subtitle" >
                    Register to apply for agricultural support.Your details will be
          verified by an extension officer.
        </p>

    { error && <div className="auth-error" > { error } </div> }

    <form onSubmit={ handleSubmit }>
        <div className="form-grid" >
            <div className="form-field full" >
                <label htmlFor="fullName" > Full name </label>
                    < input id = "fullName" name = "fullName" required
    value = { form.fullName } onChange = { handleChange } />
        </div>

        < div className = "form-field" >
            <label htmlFor="email" > Email </label>
                < input id = "email" name = "email" type = "email" required
    autoComplete = "email" value = { form.email } onChange = { handleChange } />
        </div>

        < div className = "form-field" >
            <label htmlFor="phone" > Phone </label>
                < input id = "phone" name = "phone" type = "tel" required
    value = { form.phone } onChange = { handleChange } />
        </div>

        < div className = "form-field" >
            <label htmlFor="password" > Password </label>
    {/* minLength matches the backend's [MinLength(8)], so the user
                  gets feedback before a round trip to the server. */}
    <input id="password" name = "password" type = "password" required
    minLength = { 8} autoComplete = "new-password"
    value = { form.password } onChange = { handleChange } />
        </div>

        < div className = "form-field" >
            <label htmlFor="idNumber" > ID number </label>
    {/* SA ID numbers are exactly 13 digits. The backend enforces
                  length 13 via [StringLength]; pattern adds digits-only. */}
    <input id="idNumber" name = "idNumber" required
    inputMode = "numeric" pattern = "\d{13}" maxLength = { 13}
    title = "Enter your 13-digit South African ID number"
    value = { form.idNumber } onChange = { handleChange } />
        </div>

        < div className = "form-field" >
            <label htmlFor="dateOfBirth" > Date of birth </label>
                < input id = "dateOfBirth" name = "dateOfBirth" type = "date" required
    value = { form.dateOfBirth } onChange = { handleChange } />
        </div>

        < div className = "form-field" >
            <label htmlFor="districtId" > District </label>
                < select id = "districtId" name = "districtId" required
    value = { form.districtId } onChange = { handleChange } >
        <option value="" > Select a district </option>
    {
        districts.map((d) => (
            <option key= { d.id } value = { d.id } > { d.name } </option>
        ))
    }
    </select>
        </div>

        < div className = "form-field" >
            <label htmlFor="ward" > Ward </label>
                < input id = "ward" name = "ward" required
    value = { form.ward } onChange = { handleChange } />
        </div>

        < div className = "form-field full" >
            <label htmlFor="address" > Farm address </label>
                < input id = "address" name = "address" required
    value = { form.address } onChange = { handleChange } />
        </div>

        < div className = "form-field" >
            <label htmlFor="landTenure" > Land tenure </label>
                < select id = "landTenure" name = "landTenure"
    value = { form.landTenure } onChange = { handleChange } >
    {
        TENURE_OPTIONS.map((o) => (
            <option key= { o.value } value = { o.value } > { o.label } </option>
        ))
    }
        </select>
        </div>

        < div className = "form-field" >
            <label htmlFor="farmSizeHectares" > Farm size(hectares) </label>
                < input id = "farmSizeHectares" name = "farmSizeHectares" type = "number"
                required min = "0.01" step = "0.01"
    value = { form.farmSizeHectares } onChange = { handleChange } />
        </div>

    {/* Optional: rural signal can be poor, and the officer can capture
                the exact location during the first site visit. */}
    <div className="form-field" >
        <label htmlFor="latitude" > Latitude(optional) </label>
            < input id = "latitude" name = "latitude" type = "number" step = "any"
    min = "-90" max = "90" value = { form.latitude } onChange = { handleChange } />
        </div>

        < div className = "form-field" >
            <label htmlFor="longitude" > Longitude(optional) </label>
                < input id = "longitude" name = "longitude" type = "number" step = "any"
    min = "-180" max = "180" value = { form.longitude } onChange = { handleChange } />
        </div>
        </div>

        < button className = "auth-button" type = "submit" disabled = { submitting } >
        { submitting? "Registering...": "Register" }
            </button>
            </form>

            < p className = "auth-footer" >
                Already registered ? <Link to="/login" > Sign in </Link>
                    </p>
                    </div>
                    </div>
  );
}