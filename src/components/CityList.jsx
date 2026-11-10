import styles from "./CityList.module.css";
import CityItem from "./CityItem";
import Spinner from "./Spinner";
import Message from "./Message";
import { useCities } from "../Context/Context";
export default function CityList() {
  const {cities, isLoading, error} = useCities();
  if (isLoading) return <Spinner />;
  if (error) {
    return  <Message message={error} />;
  }
  if(!cities.length) return <Message message="Add your first city by clicking on a city on map."/>
  return (
    <ul className={styles.cityList}>
      {cities.map((el) => (
        <CityItem el={el} key={el.id} />
      ))}
    </ul>
  );
}
