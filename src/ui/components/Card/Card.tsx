import type { ComponentPropsWithoutRef, ElementType } from 'react';
import styles from './Card.module.css';

type CardProps<T extends ElementType> = {
  as?: T;
} & ComponentPropsWithoutRef<T>;

export const Card = <T extends ElementType = 'div'>({ as, className, ...props }: CardProps<T>) => {
  const Component: ElementType = as ?? 'div';
  return (
    <Component className={className ? `${styles.card} ${className}` : styles.card} {...props} />
  );
};
