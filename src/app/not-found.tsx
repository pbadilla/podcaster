import Link from 'next/link';
import { StatusMessage } from '@/ui/components/StatusMessage/StatusMessage';

export default function NotFound() {
  return (
    <StatusMessage title="Page not found.">
      <Link href="/">Back to the podcast list</Link>
    </StatusMessage>
  );
}
