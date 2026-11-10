import Button from "./Button";
import { useNavigate } from "react-router-dom";

export default function BackButton({backToCities=false}) {
  const navigate = useNavigate();
  return (
    <Button
      className="!text-[#fafad2] relative top-2"
      type="back"
      onClick={(e) => {
        e.preventDefault();
        if(backToCities){
          navigate(-1);
        }
        else{
          navigate("/app/cities")
        }
      }}
    >
      &larr; Back
    </Button>
  );
}
