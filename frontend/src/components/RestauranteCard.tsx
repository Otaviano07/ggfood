import Link from 'next/link';
import styles from './RestauranteCard.module.scss';

interface Restaurante {
  id: number;
  nome: string;
  descricao: string;
}

interface RestauranteCardProps {
  restaurante: Restaurante;
}

const RestauranteCard = ({ restaurante }: RestauranteCardProps) => {
  return (
    <Link href={`/restaurantes/${restaurante.id}`} className={styles.card}>
      <h2>{restaurante.nome}</h2>
      <p>{restaurante.descricao}</p>
    </Link>
  );
};

export default RestauranteCard;
