import styles from './AudioPlayer.module.css';

export const AudioPlayer = ({ src, title }: { src: string; title: string }) => {
  return (
    <audio
      className={styles.player}
      controls
      preload="none"
      src={src}
      aria-label={`Play ${title}`}
      data-testid="audio-player"
    >
      Your browser does not support the audio element.
    </audio>
  );
};
