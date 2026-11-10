import CountryItem from "./CountryItem";
import styles from "./CountryList.module.css";
import Spinner from "./Spinner";
import Message from "./Message";
import { useCities } from "../Context/Context";

export default function CountryList() {
  const {cities, isLoading} = useCities();
  if(isLoading) return <Spinner />;
  if(!cities.length) return <Message message="Add your first city by clicking on a city on map."/>;

  const country = cities.reduce((arr, city) => {
    if(!arr.map((el)=>el.country).includes(city.country))
        return[...arr, {country: city.country, emoji: city.emoji}];
    else return arr;
  },[]);
  
  return (
    <ul className={styles.CountryList}>
        {
            country.map(el=><CountryItem country={el}/>)
        }
    </ul>
  )
}
