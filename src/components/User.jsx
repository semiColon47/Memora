
import { useNavigate } from "react-router-dom";
import { useAuth } from "../Context/FakeAuthContext";
import { Button } from "./ui/button";
import { LogOut } from "lucide-react";

function User() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleClick() {
    logout();
    navigate("/");
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        className="size-10 overflow-hidden rounded-full ring-2 ring-border"
        title={user.name}
      >
        <img
          src={user.avatar}
          alt={user.name}
          className="size-full object-cover"
        />
      </div>

      <Button
        variant="ghost"
        size="icon"
        title="Logout"
        aria-label="Logout"
        onClick={handleClick}
        className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
      >
        <LogOut className="size-5" />
      </Button>
    </div>
  );
}

export default User;




// import { useNavigate } from "react-router-dom";
// import { useAuth } from "../Context/FakeAuthContext";
// import styles from "./User.module.css";

// function User() {
//   const {user, logout} = useAuth();
//   const navigate = useNavigate();
//   function handleClick() {
//     logout();
//     navigate("/")
//   }
//   return (
//     <div className={styles.user}>
//       <img src={user.avatar} alt={user.name} />
//       <span>Welcome, {user.name}</span>
//       <button onClick={handleClick}>Logout</button>
//     </div>
//   );
// }
// export default User;

