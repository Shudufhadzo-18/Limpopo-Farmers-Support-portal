import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { authApi } from "../../api/authApi";
import { getErrorMessage } from "../../api/getErrorMessage";
import { useAuth } from "../../hooks/useAuth";
import { ROLE_HOME } from "../../utils/roleRoutes";
import "./auth.css";

export default function LoginPage() {
    const { login, isAuthenticated, role } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    
    const [submitting, setSubmitting] = useState(false);

   
    if (isAuthenticated && role) return <Navigate to={ ROLE_HOME[role] } replace />;

    const handleSubmit = async (e: FormEvent) => {
       
        e.preventDefault();
        setError("");
        setSubmitting(true);

        try {
            const auth = await authApi.login({ email, password });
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
        <div className="auth-card" >
            <h1>Limpopo Farmer Support Portal </h1>
                < p className = "auth-subtitle" > Sign in to continue</p>

    { error && <div className="auth-error" > { error } </div> }

    <form onSubmit={ handleSubmit }>
        <div className="form-field" >
            <label htmlFor="email" > Email </label>
                < input
    id = "email"
    type = "email"
    required
    autoComplete = "email"
    value = { email }
    onChange = {(e) => setEmail(e.target.value)
}
            />
    </div>

    < div className = "form-field" style = {{ marginTop: "0.9rem" }}>
        <label htmlFor="password" > Password </label>
            < input
id = "password"
type = "password"
required
autoComplete = "current-password"
value = { password }
onChange = {(e) => setPassword(e.target.value)}
            />
    </div>

    < button className = "auth-button" type = "submit" disabled = { submitting } >
    { submitting? "Signing in...": "Sign in" }
        </button>
        </form>

        < p className = "auth-footer" >
            New farmer ? <Link to="/register" > Register here </Link>
                </p>
                </div>
                </div>
  );
}