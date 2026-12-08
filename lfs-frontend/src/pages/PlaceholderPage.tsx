import { useAuth } from "../hooks/useAuth";

// Temporary landing page so you can see login worked. You'll replace each
// route's element with the real page as you build them.
export default function PlaceholderPage({ title }: { title: string }) {
    const { user, logout } = useAuth();

    return (
        <div style= {{ padding: "2rem" }
}>
    <h1>{ title } </h1>
    <p>
Logged in as < strong > { user?.fullName } </strong> ({user?.role})
    </p>
    < button onClick = { logout } > Log out </button>
        </div>
  );
}