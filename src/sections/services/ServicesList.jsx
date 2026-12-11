import './style.css';

/**
 * Компонент-обёртка для списка услуг
 * @param {Object} props - Свойства компонента
 * @param {React.ReactNode} props.children - Дочерние элементы (элементы списка)
 * @returns {JSX.Element} Элемент списка услуг
 */
const ServicesList = ({ children }) => {
  // role="list" — list-style: none скрывает список от VoiceOver
  return (
    <ul className="services__list" role="list">
      {children}
    </ul>
  );
};

export default ServicesList;
