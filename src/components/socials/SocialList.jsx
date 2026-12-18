import SocialItem from './SocialItem.jsx';
import { socials } from './socials';
import './style.css';

/**
 * Компонент списка социальных сетей.
 * Отображает список иконок социальных сетей с возможностью кастомизации класса и варианта стиля.
 *
 * @component
 * @param {Object} props - Пропсы компонента.
 * @param {string} [props.className='socials__list'] - Дополнительный CSS-класс для контейнера списка.
 * @param {('white'|'blue')} [props.variant='white'] - Вариант стилизации элементов.
 * @returns {JSX.Element} Неупорядоченный список элементов социальных сетей.
 */
const SocialList = ({ className = 'socials__list', variant = 'white' }) => {
  // role="list" — при list-style: none (main.css) Safari + VoiceOver
  // не объявляет список
  return (
    <ul className={`socials ${className}`} role="list">
      {socials.map((social) => (
        <SocialItem key={social.name} social={social} variant={variant} />
      ))}
    </ul>
  );
};

export default SocialList;
